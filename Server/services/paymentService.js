const Razorpay = require('razorpay');
const crypto = require('crypto');
const admin = require('firebase-admin');

// Get Firestore instance
const getDB = () => admin.firestore();

// ================================
// PLAN DEFINITIONS (Single source of truth)
// ================================
const PLANS = {
  prototype: {
    id: 'prototype',
    name: 'Prototype',
    priceINR: 0, // Free
    priceUSD: 0,
    limits: {
      maxApps: 1,         // Can build only 1 app
      maxMessages: 1,     // Only 1 message (no follow-ups)
    },
    features: [
      '1 AI-generated app',
      '1 prompt (no follow-ups)',
      'Basic preview',
      'Community forums'
    ]
  },
  production: {
    id: 'production',
    name: 'Production',
    priceINR: 1000, // ₹2,499 in paise
    priceUSD: 2900,   // $29 in cents (display only)
    limits: {
      maxApps: -1,        // Unlimited
      maxMessages: -1,    // Unlimited
    },
    features: [
      'Unlimited generation',
      'Full code export (React/Expo)',
      'Priority processing queue',
      'Custom component library',
      '1080p Preview'
    ]
  },
  enterprise: {
    id: 'enterprise',
    name: 'Enterprise',
    priceINR: 849900, // ₹8,499 in paise
    priceUSD: 9900,   // $99 in cents (display only)
    limits: {
      maxApps: -1,        // Unlimited
      maxMessages: -1,    // Unlimited
    },
    features: [
      'Everything in Production',
      'White-label solutions',
      'Dedicated support lane',
      'API Access',
      'Custom model fine-tuning'
    ]
  }
};

// ================================
// RAZORPAY INSTANCE
// ================================
let razorpayInstance = null;

function getRazorpay() {
  if (!razorpayInstance) {
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      throw new Error('Razorpay API keys not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env');
    }
    razorpayInstance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
  return razorpayInstance;
}

function safeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') {
    return false;
  }

  if (!/^[a-f0-9]{64}$/i.test(a) || !/^[a-f0-9]{64}$/i.test(b)) {
    return false;
  }

  return crypto.timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
}

function buildPaidSubscription(planId, plan, metadata) {
  const now = new Date();
  const expiresAt = new Date(now);
  expiresAt.setDate(expiresAt.getDate() + 30);

  return {
    subscription: {
      planId,
      planName: plan.name,
      status: 'active',
      ...metadata,
      startedAt: admin.firestore.FieldValue.serverTimestamp(),
      expiresAt: admin.firestore.Timestamp.fromDate(expiresAt),
    },
    expiresAt,
  };
}

// ================================
// PAYMENT SERVICE
// ================================
const paymentService = {
  /**
   * Check if Razorpay is configured
   */
  isConfigured() {
    return !!(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
  },

  /**
   * Get the public Razorpay key (safe for frontend)
   */
  getPublicKey() {
    return process.env.RAZORPAY_KEY_ID;
  },

  /**
   * Create a Razorpay order for a subscription plan
   * Amount is controlled server-side — the client only sends the planId.
   */
  async createOrder(userId, planId) {
    const plan = PLANS[planId];
    if (!plan) {
      throw new Error(`Invalid plan: ${planId}`);
    }

    if (plan.priceINR === 0) {
      throw new Error('Cannot create a payment order for a free plan');
    }

    const razorpay = getRazorpay();

    const options = {
      amount: plan.priceINR, // Amount in paise (server-controlled)
      currency: 'INR',
      receipt: `rcpt_${userId.substring(0, 8)}_${Date.now()}`,
      notes: {
        userId: userId,
        planId: planId,
        planName: plan.name,
      },
    };

    try {
      const order = await razorpay.orders.create(options);
      console.log(`[Payment] Order created: ${order.id} for user ${userId}, plan: ${planId}`);

      // Store the pending order in Firestore for audit trail
      const db = getDB();
      await db.collection('payment_orders').doc(order.id).set({
        orderId: order.id,
        userId: userId,
        planId: planId,
        amount: plan.priceINR,
        currency: 'INR',
        status: 'created',
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      return {
        orderId: order.id,
        amount: plan.priceINR,
        currency: 'INR',
        planName: plan.name,
        keyId: this.getPublicKey(),
      };
    } catch (error) {
      console.error('[Payment] Order creation failed:', error);
      throw new Error('Failed to create payment order');
    }
  },

  /**
   * Verify payment signature using HMAC SHA256
   * This is the critical security step — never trust the client alone.
   */
  verifyPaymentSignature(razorpayOrderId, razorpayPaymentId, razorpaySignature) {
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return false;
    }

    const generatedSignature = crypto
      .createHmac('sha256', secret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    return safeEqualHex(generatedSignature, razorpaySignature);
  },

  async fetchAndValidateRazorpayPayment(razorpayOrderId, razorpayPaymentId, expectedOrder) {
    const razorpay = getRazorpay();
    const payment = await razorpay.payments.fetch(razorpayPaymentId);

    if (!payment) {
      throw new Error('Payment verification failed: payment not found');
    }

    if (payment.order_id !== razorpayOrderId) {
      throw new Error('Payment verification failed: payment order mismatch');
    }

    if (payment.status !== 'captured') {
      throw new Error('Payment verification failed: payment not captured');
    }

    if (Number(payment.amount) !== Number(expectedOrder.amount)) {
      throw new Error('Payment verification failed: amount mismatch');
    }

    if (payment.currency !== expectedOrder.currency) {
      throw new Error('Payment verification failed: currency mismatch');
    }

    return payment;
  },

  /**
   * Process a verified payment — update user subscription in Firestore
   */
  async processVerifiedPayment(userId, razorpayOrderId, razorpayPaymentId, razorpaySignature) {
    // Step 1: Verify signature
    const isValid = this.verifyPaymentSignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
    if (!isValid) {
      console.error(`[Payment] Invalid signature for order ${razorpayOrderId}`);
      throw new Error('Payment verification failed: invalid signature');
    }

    const db = getDB();

    // Step 2: Retrieve the order from Firestore to get plan details
    const orderDoc = await db.collection('payment_orders').doc(razorpayOrderId).get();
    if (!orderDoc.exists) {
      throw new Error('Order not found in our records');
    }

    const orderData = orderDoc.data();

    // Security: Verify the order belongs to the requesting user
    if (orderData.userId !== userId) {
      console.error(`[Payment] User mismatch: order belongs to ${orderData.userId}, request from ${userId}`);
      throw new Error('Payment verification failed: user mismatch');
    }

    // Security: Check if this order has already been processed (idempotency)
    if (orderData.status === 'paid') {
      console.log(`[Payment] Order ${razorpayOrderId} already processed, returning existing subscription`);
      return { success: true, planId: orderData.planId, alreadyProcessed: true };
    }

    const plan = PLANS[orderData.planId];
    if (!plan || plan.priceINR === 0) {
      throw new Error('Payment verification failed: invalid paid plan');
    }

    // Step 3: Confirm Razorpay's canonical payment state before granting access
    await this.fetchAndValidateRazorpayPayment(razorpayOrderId, razorpayPaymentId, orderData);

    // Step 4: Atomically mark the order paid and update the user's subscription
    const orderRef = db.collection('payment_orders').doc(razorpayOrderId);
    const userRef = db.collection('users').doc(userId);
    const historyRef = db.collection('payment_history').doc(`${razorpayOrderId}_${razorpayPaymentId}`);
    const { subscription, expiresAt } = buildPaidSubscription(orderData.planId, plan, {
      paymentId: razorpayPaymentId,
      orderId: razorpayOrderId,
      amount: orderData.amount,
      currency: orderData.currency,
    });

    await db.runTransaction(async (transaction) => {
      const freshOrderDoc = await transaction.get(orderRef);
      if (!freshOrderDoc.exists) {
        throw new Error('Order not found in our records');
      }

      const freshOrderData = freshOrderDoc.data();
      if (freshOrderData.userId !== userId) {
        throw new Error('Payment verification failed: user mismatch');
      }

      if (freshOrderData.status === 'paid') {
        return;
      }

      transaction.update(orderRef, {
        status: 'paid',
        paymentId: razorpayPaymentId,
        signatureVerified: true,
        paidAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      transaction.set(userRef, {
        subscription,
        usage: {
          totalMessages: 0,
          totalApps: 0,
        },
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      }, { merge: true });

      transaction.set(historyRef, {
        userId: userId,
        orderId: razorpayOrderId,
        paymentId: razorpayPaymentId,
        planId: orderData.planId,
        planName: plan.name,
        amount: orderData.amount,
        currency: orderData.currency,
        status: 'success',
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
      }, { merge: false });
    });

    console.log(`[Payment] ✅ Payment verified and subscription activated for user ${userId}, plan: ${orderData.planId}`);

    return {
      success: true,
      planId: orderData.planId,
      planName: plan.name,
      expiresAt: expiresAt.toISOString(),
    };
  },

  /**
   * Activate the free plan without resetting usage or downgrading a paid plan.
   */
  async activateFreePlan(userId) {
    const db = getDB();
    const userRef = db.collection('users').doc(userId);
    const plan = PLANS.prototype;

    await db.runTransaction(async (transaction) => {
      const userDoc = await transaction.get(userRef);
      const userData = userDoc.exists ? userDoc.data() : {};
      const currentSubscription = userData.subscription;

      if (currentSubscription?.status === 'active' && currentSubscription.planId !== 'prototype') {
        throw new Error('A paid subscription is already active');
      }

      const existingUsage = userData.usage || {};
      transaction.set(userRef, {
        subscription: {
          planId: 'prototype',
          planName: plan.name,
          status: 'active',
          amount: 0,
          currency: 'INR',
          startedAt: currentSubscription?.startedAt || admin.firestore.FieldValue.serverTimestamp(),
          expiresAt: admin.firestore.Timestamp.fromDate(new Date('2099-12-31')),
        },
        usage: {
          totalMessages: existingUsage.totalMessages || 0,
          totalApps: existingUsage.totalApps || 0,
        },
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      }, { merge: true });
    });

    return { success: true, planId: 'prototype', planName: plan.name };
  },

  /**
   * Get user's current subscription status
   */
  async getSubscriptionStatus(userId) {
    const db = getDB();
    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      return { hasSubscription: false, plan: 'prototype' };
    }

    const userData = userDoc.data();
    const subscription = userData.subscription;

    if (!subscription || subscription.status !== 'active') {
      return { hasSubscription: false, plan: 'prototype' };
    }

    // Check if subscription has expired
    const expiresAt = subscription.expiresAt?.toDate?.() || new Date(0);
    if (new Date() > expiresAt) {
      // Mark as expired
      await db.collection('users').doc(userId).update({
        'subscription.status': 'expired',
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
      return { hasSubscription: false, plan: 'prototype', expired: true };
    }

    return {
      hasSubscription: true,
      plan: subscription.planId,
      planName: subscription.planName,
      expiresAt: expiresAt.toISOString(),
      status: subscription.status,
    };
  },

  /**
   * Get payment history for a user
   */
  async getPaymentHistory(userId) {
    const db = getDB();
    const snapshot = await db.collection('payment_history')
      .where('userId', '==', userId)
      .orderBy('timestamp', 'desc')
      .limit(20)
      .get();

    const history = [];
    snapshot.forEach(doc => {
      history.push({ id: doc.id, ...doc.data() });
    });
    return history;
  },

  /**
   * Get plan details (safe for frontend)
   */
  getPlans() {
    return Object.values(PLANS).map(plan => ({
      id: plan.id,
      name: plan.name,
      priceINR: plan.priceINR,
      priceDisplay: plan.priceINR === 0 
        ? 'Free' 
        : `₹${(plan.priceINR / 100).toLocaleString('en-IN')}`,
      features: plan.features,
    }));
  },

  /**
   * Check if user has remaining usage within their plan limits
   * Returns { allowed, reason, usage }
   */
  async checkUsageLimits(userId) {
    const db = getDB();
    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      return { allowed: false, reason: 'User not found. Please select a plan first.', usage: null };
    }

    const userData = userDoc.data();
    const subscription = userData.subscription;

    if (!subscription || subscription.status !== 'active') {
      return { allowed: false, reason: 'No active subscription. Please select a plan.', usage: null };
    }

    const plan = PLANS[subscription.planId];
    if (!plan) {
      return { allowed: false, reason: 'Invalid plan. Please contact support.', usage: null };
    }

    // Unlimited plans (-1) always allowed
    if (plan.limits.maxMessages === -1) {
      return { allowed: true, reason: null, usage: { plan: subscription.planId, unlimited: true } };
    }

    // Get current usage
    const usage = userData.usage || { totalMessages: 0, totalApps: 0 };

    // Check message limit
    if (usage.totalMessages >= plan.limits.maxMessages) {
      return {
        allowed: false,
        reason: `You've used your free app build. Upgrade to a paid plan for unlimited access.`,
        usage: {
          plan: subscription.planId,
          totalMessages: usage.totalMessages,
          maxMessages: plan.limits.maxMessages,
          totalApps: usage.totalApps,
          maxApps: plan.limits.maxApps,
          limitReached: true,
        }
      };
    }

    return {
      allowed: true,
      reason: null,
      usage: {
        plan: subscription.planId,
        totalMessages: usage.totalMessages,
        maxMessages: plan.limits.maxMessages,
        totalApps: usage.totalApps,
        maxApps: plan.limits.maxApps,
        remaining: plan.limits.maxMessages - usage.totalMessages,
      }
    };
  },

  /**
   * Increment usage counters after a successful prompt
   */
  async incrementUsage(userId, isNewApp = false) {
    const db = getDB();
    const updateData = {
      'usage.totalMessages': admin.firestore.FieldValue.increment(1),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    if (isNewApp) {
      updateData['usage.totalApps'] = admin.firestore.FieldValue.increment(1);
    }

    await db.collection('users').doc(userId).update(updateData);
    console.log(`[Usage] Incremented usage for user ${userId} (newApp: ${isNewApp})`);
  },

  /**
   * Get usage info for a user (for client display)
   */
  async getUsage(userId) {
    const db = getDB();
    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      return { totalMessages: 0, totalApps: 0 };
    }

    const userData = userDoc.data();
    const subscription = userData.subscription;
    const plan = subscription ? PLANS[subscription.planId] : PLANS.prototype;
    const usage = userData.usage || { totalMessages: 0, totalApps: 0 };

    return {
      totalMessages: usage.totalMessages || 0,
      totalApps: usage.totalApps || 0,
      maxMessages: plan ? plan.limits.maxMessages : 1,
      maxApps: plan ? plan.limits.maxApps : 1,
      planId: subscription?.planId || 'none',
      limitReached: plan && plan.limits.maxMessages !== -1 && (usage.totalMessages || 0) >= plan.limits.maxMessages,
    };
  },
};

module.exports = { paymentService, PLANS };
