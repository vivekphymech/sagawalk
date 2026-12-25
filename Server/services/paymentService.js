const Razorpay = require('razorpay');
const crypto = require('crypto');
const admin = require('firebase-admin');

// Get Firestore instance
const getDB = () => admin.firestore();

// ================================
// PLAN DEFINITIONS (Single source of truth)
// Amount is in paise (INR). Server always controls pricing.
// ================================
const PLANS = {
  prototype: {
    id: 'prototype',
    name: 'Prototype',
    displayPrice: { monthly: 'Free', yearly: 'Free' },
    priceINR: { monthly: 0, yearly: 0 },
    razorpayPlanId: { monthly: null, yearly: null }, // Free plan — no Razorpay plan needed
    limits: { maxApps: 1, maxMessages: 1 },
    features: [
      '1 AI-generated app',
      '1 prompt (no follow-ups)',
      'Basic preview',
      'Community forums',
    ],
  },
  production: {
    id: 'production',
    name: 'Production',
    displayPrice: { monthly: '₹1,000/mo', yearly: '₹9,600/yr' },
    priceINR: { monthly: 100000, yearly: 960000 }, // monthly=₹1000, yearly=₹9600 (20% off)
    razorpayPlanId: { monthly: null, yearly: null }, // Populated by ensurePlansExist()
    limits: { maxApps: -1, maxMessages: -1 },
    features: [
      'Unlimited generation',
      'Full code export (React/Expo)',
      'Priority processing queue',
      'Custom component library',
      '1080p Preview',
    ],
  },
  enterprise: {
    id: 'enterprise',
    name: 'Enterprise',
    displayPrice: { monthly: '₹8,499/mo', yearly: '₹81,590/yr' },
    priceINR: { monthly: 849900, yearly: 8159040 }, // yearly = 20% off
    razorpayPlanId: { monthly: null, yearly: null }, // Populated by ensurePlansExist()
    limits: { maxApps: -1, maxMessages: -1 },
    features: [
      'Everything in Production',
      'White-label solutions',
      'Dedicated support lane',
      'API Access',
      'Custom model fine-tuning',
    ],
  },
};

// ================================
// RAZORPAY INSTANCE
// ================================
let razorpayInstance = null;

function getRazorpay() {
  if (!razorpayInstance) {
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      throw new Error(
        'Razorpay API keys not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env'
      );
    }
    razorpayInstance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
  return razorpayInstance;
}

// Timing-safe hex comparison
function safeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  if (a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
  } catch {
    return false;
  }
}

// ================================
// PLAN MANAGEMENT — Razorpay Plans
// ================================

// Temporary payment bypass flag (set DISABLE_PAYMENTS=true in Server/.env)
function isPaymentsDisabled() {
  return process.env.DISABLE_PAYMENTS === 'true';
}

/**
 * Ensures Razorpay Plans exist for all paid plans (monthly + yearly).
 * Stores plan IDs in Firestore so they persist across restarts.
 * Called once on server startup.
 */
async function ensurePlansExist() {
  if (isPaymentsDisabled()) {
    console.log('[Payment] Payments temporarily disabled (DISABLE_PAYMENTS=true) — skipping plan setup');
    return;
  }

  if (!paymentService.isConfigured()) {
    console.log('[Payment] Razorpay not configured — skipping plan setup');
    return;
  }

  const db = getDB();
  const razorpay = getRazorpay();
  const plansDoc = await db.collection('system').doc('razorpay_plans').get();
  const storedPlans = plansDoc.exists ? plansDoc.data() : {};

  const updates = {};

  for (const [planId, plan] of Object.entries(PLANS)) {
    if (planId === 'prototype') continue; // Free plan — no Razorpay plan needed

    for (const interval of ['monthly', 'yearly']) {
      const key = `${planId}_${interval}`;
      if (storedPlans[key]) {
        // Already exists — load into memory
        PLANS[planId].razorpayPlanId[interval] = storedPlans[key];
        console.log(`[Payment] Loaded Razorpay plan: ${key} = ${storedPlans[key]}`);
        continue;
      }

      // Create the plan in Razorpay
      try {
        const rzpPlan = await razorpay.plans.create({
          period: interval === 'monthly' ? 'monthly' : 'yearly',
          interval: 1,
          item: {
            name: `${plan.name} (${interval})`,
            amount: plan.priceINR[interval],
            currency: 'INR',
            description: `${plan.name} subscription — billed ${interval}`,
          },
          notes: {
            planId,
            interval,
          },
        });

        PLANS[planId].razorpayPlanId[interval] = rzpPlan.id;
        updates[key] = rzpPlan.id;
        console.log(`[Payment] ✅ Created Razorpay plan: ${key} = ${rzpPlan.id}`);
      } catch (err) {
        console.error(`[Payment] ❌ Failed to create Razorpay plan ${key}:`, err.message);
      }
    }
  }

  if (Object.keys(updates).length > 0) {
    await db.collection('system').doc('razorpay_plans').set(updates, { merge: true });
  }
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
   * Get available plans (safe for frontend — no secret IDs)
   */
  getPlans() {
    return Object.values(PLANS).map((plan) => ({
      id: plan.id,
      name: plan.name,
      displayPrice: plan.displayPrice,
      priceINR: plan.priceINR,
      features: plan.features,
      isFree: plan.id === 'prototype',
    }));
  },

  // ================================
  // SUBSCRIPTION CREATION
  // ================================

  /**
   * Create a Razorpay Subscription for a user.
   * Returns subscription_id for client-side Razorpay checkout.
   * Amount and plan are controlled server-side.
   */
  async createSubscription(userId, planId, interval = 'monthly') {
    const plan = PLANS[planId];
    if (!plan) throw new Error(`Invalid plan: ${planId}`);
    if (plan.id === 'prototype') throw new Error('Cannot create a subscription for the free plan');
    if (!['monthly', 'yearly'].includes(interval)) throw new Error('Invalid interval');

    // Ensure Razorpay plan IDs are loaded
    if (!plan.razorpayPlanId[interval]) {
      await ensurePlansExist();
    }

    const rzpPlanId = plan.razorpayPlanId[interval];
    if (!rzpPlanId) {
      throw new Error(`Razorpay plan not configured for ${planId} ${interval}`);
    }

    const razorpay = getRazorpay();
    const db = getDB();

    // Check if user already has an active subscription — prevent double-subscription
    const userDoc = await db.collection('users').doc(userId).get();
    if (userDoc.exists) {
      const existing = userDoc.data().subscription;
      if (
        existing?.razorpaySubscriptionId &&
        ['active', 'created', 'authenticated'].includes(existing?.status)
      ) {
        // If it's the same plan, return existing subscription ID
        if (existing.planId === planId && existing.interval === interval) {
          console.log(`[Payment] Returning existing subscription for user ${userId}`);
          return {
            subscriptionId: existing.razorpaySubscriptionId,
            planName: plan.name,
            amount: plan.priceINR[interval],
            currency: 'INR',
            keyId: this.getPublicKey(),
          };
        }
      }
    }

    try {
      const subscription = await razorpay.subscriptions.create({
        plan_id: rzpPlanId,
        customer_notify: 1, // Razorpay sends email receipts
        quantity: 1,
        total_count: interval === 'yearly' ? 12 : 120, // Up to 10 years of monthly / 12 yearly cycles
        notes: {
          userId,
          planId,
          interval,
        },
      });

      console.log(`[Payment] Subscription created: ${subscription.id} for user ${userId}`);

      // Store pending subscription in Firestore
      await db.collection('users').doc(userId).set(
        {
          subscription: {
            planId,
            planName: plan.name,
            interval,
            status: 'created',
            razorpaySubscriptionId: subscription.id,
            razorpayPlanId: rzpPlanId,
            amount: plan.priceINR[interval],
            currency: 'INR',
            cancelAtCycleEnd: false,
            startedAt: admin.firestore.FieldValue.serverTimestamp(),
            currentPeriodEnd: null,
          },
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        },
        { merge: true }
      );

      return {
        subscriptionId: subscription.id,
        planName: plan.name,
        amount: plan.priceINR[interval],
        currency: 'INR',
        keyId: this.getPublicKey(),
      };
    } catch (error) {
      console.error('[Payment] Subscription creation failed:', error);
      throw new Error('Failed to create subscription: ' + error.message);
    }
  },

  /**
   * Verify the first payment signature after a user completes checkout.
   * Called once after the Razorpay checkout modal closes successfully.
   */
  async verifySubscriptionPayment(userId, razorpayPaymentId, razorpaySubscriptionId, razorpaySignature) {
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) throw new Error('Razorpay secret not configured');

    // Verify HMAC-SHA256 signature
    const generatedSignature = crypto
      .createHmac('sha256', secret)
      .update(`${razorpayPaymentId}|${razorpaySubscriptionId}`)
      .digest('hex');

    if (!safeEqualHex(generatedSignature, razorpaySignature)) {
      console.error(`[Payment] Invalid signature for subscription ${razorpaySubscriptionId}`);
      throw new Error('Payment verification failed: invalid signature');
    }

    const db = getDB();
    const userDoc = await db.collection('users').doc(userId).get();
    if (!userDoc.exists) throw new Error('User not found');

    const userData = userDoc.data();
    const sub = userData.subscription;

    if (!sub || sub.razorpaySubscriptionId !== razorpaySubscriptionId) {
      throw new Error('Subscription mismatch — this payment does not belong to your account');
    }

    // Mark as authenticated (webhook will set it to 'active' on first charge)
    await db.collection('users').doc(userId).update({
      'subscription.status': 'authenticated',
      'subscription.firstPaymentId': razorpayPaymentId,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    console.log(`[Payment] ✅ Subscription payment verified for user ${userId}, sub: ${razorpaySubscriptionId}`);

    return {
      success: true,
      planId: sub.planId,
      planName: sub.planName,
      subscriptionId: razorpaySubscriptionId,
    };
  },

  // ================================
  // SUBSCRIPTION MANAGEMENT
  // ================================

  /**
   * Cancel a subscription.
   * If cancelAtCycleEnd=true: user keeps access until currentPeriodEnd, then it cancels.
   * If cancelAtCycleEnd=false: cancels immediately (Razorpay default).
   */
  async cancelSubscription(userId, cancelAtCycleEnd = true) {
    const db = getDB();
    const userDoc = await db.collection('users').doc(userId).get();
    if (!userDoc.exists) throw new Error('User not found');

    const sub = userDoc.data().subscription;
    if (!sub?.razorpaySubscriptionId) throw new Error('No active subscription found');
    if (['cancelled', 'expired', 'completed'].includes(sub.status)) {
      throw new Error('Subscription is already cancelled or expired');
    }

    const razorpay = getRazorpay();

    try {
      // cancel_at_cycle_end=true means "cancel at end of current billing period"
      await razorpay.subscriptions.cancel(sub.razorpaySubscriptionId, cancelAtCycleEnd);

      // Update Firestore immediately (webhook will confirm)
      await db.collection('users').doc(userId).update({
        'subscription.cancelAtCycleEnd': cancelAtCycleEnd,
        'subscription.cancelledAt': admin.firestore.FieldValue.serverTimestamp(),
        // Only set status to 'cancelled' if immediate; otherwise keep 'active' until webhook fires
        ...(cancelAtCycleEnd ? {} : { 'subscription.status': 'cancelled' }),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      console.log(
        `[Payment] ✅ Subscription ${sub.razorpaySubscriptionId} cancelled (atCycleEnd: ${cancelAtCycleEnd}) for user ${userId}`
      );

      return {
        success: true,
        cancelAtCycleEnd,
        currentPeriodEnd: sub.currentPeriodEnd,
      };
    } catch (err) {
      console.error('[Payment] Cancel subscription error:', err.message);
      throw new Error('Failed to cancel subscription: ' + err.message);
    }
  },

  /**
   * Change a subscription plan (upgrade or downgrade).
   * scheduleAt: 'now' (immediate) | 'cycle_end' (at next renewal)
   */
  async changeSubscriptionPlan(userId, newPlanId, newInterval = 'monthly', scheduleAt = 'cycle_end') {
    const newPlan = PLANS[newPlanId];
    if (!newPlan || newPlanId === 'prototype') throw new Error('Invalid target plan');
    if (!['monthly', 'yearly'].includes(newInterval)) throw new Error('Invalid interval');
    if (!['now', 'cycle_end'].includes(scheduleAt)) throw new Error('Invalid scheduleAt value');

    // Ensure plan IDs are loaded
    if (!newPlan.razorpayPlanId[newInterval]) await ensurePlansExist();

    const newRzpPlanId = newPlan.razorpayPlanId[newInterval];
    if (!newRzpPlanId) throw new Error(`Razorpay plan not configured for ${newPlanId} ${newInterval}`);

    const db = getDB();
    const userDoc = await db.collection('users').doc(userId).get();
    if (!userDoc.exists) throw new Error('User not found');

    const sub = userDoc.data().subscription;
    if (!sub?.razorpaySubscriptionId) throw new Error('No active subscription found');
    if (!['active', 'authenticated'].includes(sub.status)) {
      throw new Error('Cannot change plan — subscription is not active');
    }

    const razorpay = getRazorpay();

    try {
      await razorpay.subscriptions.update(sub.razorpaySubscriptionId, {
        plan_id: newRzpPlanId,
        quantity: 1,
        schedule_change_at: scheduleAt,
      });

      // Store the pending plan change (webhook confirms when it takes effect)
      await db.collection('users').doc(userId).update({
        'subscription.pendingPlanChange': {
          planId: newPlanId,
          planName: newPlan.name,
          interval: newInterval,
          scheduleAt,
          requestedAt: admin.firestore.FieldValue.serverTimestamp(),
        },
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      console.log(
        `[Payment] ✅ Plan change scheduled for user ${userId}: ${sub.planId} → ${newPlanId} (${scheduleAt})`
      );

      return {
        success: true,
        from: { planId: sub.planId, interval: sub.interval },
        to: { planId: newPlanId, interval: newInterval },
        scheduleAt,
      };
    } catch (err) {
      console.error('[Payment] Plan change error:', err.message);
      throw new Error('Failed to change plan: ' + err.message);
    }
  },

  // ================================
  // WEBHOOK PROCESSING
  // ================================

  /**
   * Verify Razorpay webhook signature.
   * rawBody must be the raw Buffer/string before JSON parsing.
   */
  verifyWebhookSignature(rawBody, signature) {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret) {
      console.error('[Webhook] RAZORPAY_WEBHOOK_SECRET not set!');
      return false;
    }

    const generatedSignature = crypto
      .createHmac('sha256', secret)
      .update(rawBody)
      .digest('hex');

    return safeEqualHex(generatedSignature, signature);
  },

  /**
   * Process a verified Razorpay webhook event.
   * This is the canonical state machine for subscription lifecycle.
   * All state changes flow through here — never trust the client.
   */
  async processWebhookEvent(rawBody, signature) {
    // Step 1: Verify signature
    if (!this.verifyWebhookSignature(rawBody, signature)) {
      throw new Error('Invalid webhook signature');
    }

    const event = JSON.parse(rawBody);
    const eventId = event.id;
    const eventType = event.event;

    console.log(`[Webhook] Received event: ${eventType} (id: ${eventId})`);

    const db = getDB();

    // Step 2: Idempotency check — prevent duplicate processing
    const eventRef = db.collection('webhook_events').doc(eventId);
    const eventDoc = await eventRef.get();
    if (eventDoc.exists) {
      console.log(`[Webhook] Event ${eventId} already processed — skipping`);
      return { alreadyProcessed: true };
    }

    // Step 3: Mark event as in-flight (prevent race conditions)
    await eventRef.set({
      eventId,
      eventType,
      processedAt: admin.firestore.FieldValue.serverTimestamp(),
      status: 'processing',
    });

    try {
      const payload = event.payload;

      switch (eventType) {
        case 'subscription.activated':
        case 'subscription.authenticated':
          await this._handleSubscriptionActivated(db, payload, eventType);
          break;

        case 'subscription.charged':
          await this._handleSubscriptionCharged(db, payload);
          break;

        case 'subscription.cancelled':
          await this._handleSubscriptionCancelled(db, payload);
          break;

        case 'subscription.completed':
          await this._handleSubscriptionCompleted(db, payload);
          break;

        case 'subscription.halted':
          await this._handleSubscriptionHalted(db, payload);
          break;

        case 'subscription.paused':
          await this._handleSubscriptionPaused(db, payload);
          break;

        case 'subscription.resumed':
          await this._handleSubscriptionResumed(db, payload);
          break;

        case 'subscription.updated':
          await this._handleSubscriptionUpdated(db, payload);
          break;

        case 'payment.failed':
          await this._handlePaymentFailed(db, payload);
          break;

        default:
          console.log(`[Webhook] Unhandled event type: ${eventType}`);
      }

      // Mark event as successfully processed
      await eventRef.update({ status: 'done' });

      return { processed: true, eventType };
    } catch (err) {
      console.error(`[Webhook] Error processing event ${eventId}:`, err.message);
      await eventRef.update({ status: 'error', error: err.message });
      throw err;
    }
  },

  // ================================
  // WEBHOOK EVENT HANDLERS
  // ================================

  async _findUserBySubscriptionId(db, subscriptionId) {
    const snapshot = await db
      .collection('users')
      .where('subscription.razorpaySubscriptionId', '==', subscriptionId)
      .limit(1)
      .get();
    if (snapshot.empty) return null;
    const doc = snapshot.docs[0];
    return { userId: doc.id, data: doc.data() };
  },

  async _handleSubscriptionActivated(db, payload, eventType) {
    const sub = payload?.subscription?.entity;
    if (!sub) return;

    const result = await this._findUserBySubscriptionId(db, sub.id);
    if (!result) {
      console.warn(`[Webhook] No user found for subscription ${sub.id}`);
      return;
    }

    const { userId, data } = result;
    const currentPeriodEnd = sub.current_end
      ? admin.firestore.Timestamp.fromMillis(sub.current_end * 1000)
      : null;
    const currentPeriodStart = sub.current_start
      ? admin.firestore.Timestamp.fromMillis(sub.current_start * 1000)
      : null;

    await db.collection('users').doc(userId).update({
      'subscription.status': 'active',
      'subscription.currentPeriodStart': currentPeriodStart,
      'subscription.currentPeriodEnd': currentPeriodEnd,
      'subscription.razorpayCustomerId': sub.customer_id || null,
      'subscription.cancelAtCycleEnd': false,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // Reset usage counters on activation (new subscription)
    if (data.usage?.totalMessages > 0 || eventType === 'subscription.activated') {
      await db.collection('users').doc(userId).update({
        'usage.totalMessages': 0,
        'usage.totalApps': 0,
      });
    }

    console.log(`[Webhook] ✅ Subscription activated for user ${userId}`);
  },

  async _handleSubscriptionCharged(db, payload) {
    const sub = payload?.subscription?.entity;
    const payment = payload?.payment?.entity;
    if (!sub) return;

    const result = await this._findUserBySubscriptionId(db, sub.id);
    if (!result) {
      console.warn(`[Webhook] No user found for subscription ${sub.id}`);
      return;
    }

    const { userId, data } = result;

    const currentPeriodEnd = sub.current_end
      ? admin.firestore.Timestamp.fromMillis(sub.current_end * 1000)
      : null;
    const currentPeriodStart = sub.current_start
      ? admin.firestore.Timestamp.fromMillis(sub.current_start * 1000)
      : null;

    // Update subscription period and ensure status is active
    await db.collection('users').doc(userId).update({
      'subscription.status': 'active',
      'subscription.currentPeriodStart': currentPeriodStart,
      'subscription.currentPeriodEnd': currentPeriodEnd,
      'subscription.cancelAtCycleEnd': sub.cancel_at_cycle_end || false,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // Log to payment history
    if (payment) {
      const plan = Object.values(PLANS).find(
        (p) => p.razorpayPlanId?.monthly === sub.plan_id || p.razorpayPlanId?.yearly === sub.plan_id
      );

      const historyId = `${sub.id}_${payment.id}`;
      await db
        .collection('payment_history')
        .doc(historyId)
        .set(
          {
            userId,
            subscriptionId: sub.id,
            paymentId: payment.id,
            planId: data.subscription?.planId || 'unknown',
            planName: data.subscription?.planName || 'Unknown',
            amount: payment.amount,
            currency: payment.currency || 'INR',
            status: 'success',
            billingPeriod: {
              start: currentPeriodStart,
              end: currentPeriodEnd,
            },
            timestamp: admin.firestore.FieldValue.serverTimestamp(),
          },
          { merge: false }
        );
    }

    console.log(`[Webhook] ✅ Subscription charged & renewed for user ${userId}`);
  },

  async _handleSubscriptionCancelled(db, payload) {
    const sub = payload?.subscription?.entity;
    if (!sub) return;

    const result = await this._findUserBySubscriptionId(db, sub.id);
    if (!result) return;

    const { userId, data } = result;
    const currentPeriodEnd = data.subscription?.currentPeriodEnd;

    await db.collection('users').doc(userId).update({
      'subscription.status': 'cancelled',
      'subscription.cancelledAt': admin.firestore.FieldValue.serverTimestamp(),
      // Keep currentPeriodEnd so UI can show "access until [date]"
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    console.log(`[Webhook] ✅ Subscription cancelled for user ${userId} (access until period end)`);
  },

  async _handleSubscriptionCompleted(db, payload) {
    const sub = payload?.subscription?.entity;
    if (!sub) return;

    const result = await this._findUserBySubscriptionId(db, sub.id);
    if (!result) return;

    const { userId } = result;
    await db.collection('users').doc(userId).update({
      'subscription.status': 'expired',
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    console.log(`[Webhook] ✅ Subscription completed/expired for user ${userId}`);
  },

  async _handleSubscriptionHalted(db, payload) {
    // Halted = Razorpay has tried to charge multiple times and failed
    const sub = payload?.subscription?.entity;
    if (!sub) return;

    const result = await this._findUserBySubscriptionId(db, sub.id);
    if (!result) return;

    const { userId } = result;
    await db.collection('users').doc(userId).update({
      'subscription.status': 'past_due',
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    console.log(`[Webhook] ⚠️ Subscription halted (past_due) for user ${userId}`);
  },

  async _handleSubscriptionPaused(db, payload) {
    const sub = payload?.subscription?.entity;
    if (!sub) return;

    const result = await this._findUserBySubscriptionId(db, sub.id);
    if (!result) return;

    const { userId } = result;
    await db.collection('users').doc(userId).update({
      'subscription.status': 'paused',
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    console.log(`[Webhook] ✅ Subscription paused for user ${userId}`);
  },

  async _handleSubscriptionResumed(db, payload) {
    const sub = payload?.subscription?.entity;
    if (!sub) return;

    const result = await this._findUserBySubscriptionId(db, sub.id);
    if (!result) return;

    const { userId } = result;
    await db.collection('users').doc(userId).update({
      'subscription.status': 'active',
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    console.log(`[Webhook] ✅ Subscription resumed for user ${userId}`);
  },

  async _handleSubscriptionUpdated(db, payload) {
    // Plan change took effect
    const sub = payload?.subscription?.entity;
    if (!sub) return;

    const result = await this._findUserBySubscriptionId(db, sub.id);
    if (!result) return;

    const { userId, data } = result;
    const pending = data.subscription?.pendingPlanChange;
    if (!pending) return;

    // Confirm pending plan change
    await db.collection('users').doc(userId).update({
      'subscription.planId': pending.planId,
      'subscription.planName': pending.planName,
      'subscription.interval': pending.interval,
      'subscription.pendingPlanChange': admin.firestore.FieldValue.delete(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    console.log(`[Webhook] ✅ Plan change confirmed for user ${userId}: → ${pending.planId}`);
  },

  async _handlePaymentFailed(db, payload) {
    const payment = payload?.payment?.entity;
    const sub = payload?.subscription?.entity;
    if (!payment) return;

    if (sub) {
      const result = await this._findUserBySubscriptionId(db, sub.id);
      if (result) {
        const { userId } = result;

        // Log failed payment
        await db.collection('payment_history').add({
          userId,
          subscriptionId: sub.id,
          paymentId: payment.id,
          amount: payment.amount,
          currency: payment.currency || 'INR',
          status: 'failed',
          failureReason: payment.error_description || 'Unknown',
          timestamp: admin.firestore.FieldValue.serverTimestamp(),
        });

        console.log(`[Webhook] ⚠️ Payment failed for user ${userId}: ${payment.error_description}`);
      }
    }
  },

  // ================================
  // SUBSCRIPTION STATUS & USAGE
  // ================================

  /**
   * Get user's current subscription status.
   * Used by requireActiveSubscription middleware and frontend.
   */
  async getSubscriptionStatus(userId) {
    if (isPaymentsDisabled()) {
      return {
        hasSubscription: true,
        plan: 'production',
        planName: 'Production',
        interval: 'monthly',
        status: 'active',
        currentPeriodEnd: null,
        cancelAtCycleEnd: false,
        pendingPlanChange: null,
        razorpaySubscriptionId: null,
        paymentsDisabled: true,
      };
    }

    const db = getDB();
    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      return { hasSubscription: false, plan: 'prototype' };
    }

    const userData = userDoc.data();
    const subscription = userData.subscription;

    if (!subscription) {
      return { hasSubscription: false, plan: 'prototype' };
    }

    const status = subscription.status;

    // Active statuses — user has access
    const hasAccess = ['active', 'authenticated'].includes(status);

    // Cancelled but still in period — user keeps access until period end
    const isCancelledButActive =
      status === 'cancelled' &&
      subscription.cancelAtCycleEnd === true &&
      subscription.currentPeriodEnd?.toDate?.() > new Date();

    // Check if access via period end even for 'cancelled' status
    const periodEnd = subscription.currentPeriodEnd?.toDate?.();
    const periodEndValid = periodEnd && periodEnd > new Date();

    const effectiveAccess = hasAccess || (status === 'cancelled' && periodEndValid) || (status === 'past_due' && periodEndValid);

    return {
      hasSubscription: effectiveAccess,
      plan: subscription.planId || 'prototype',
      planName: subscription.planName || null,
      interval: subscription.interval || null,
      status,
      currentPeriodEnd: periodEnd ? periodEnd.toISOString() : null,
      cancelAtCycleEnd: subscription.cancelAtCycleEnd || false,
      pendingPlanChange: subscription.pendingPlanChange || null,
      razorpaySubscriptionId: subscription.razorpaySubscriptionId || null,
    };
  },

  /**
   * Check if user has remaining usage within their plan limits.
   */
  async checkUsageLimits(userId) {
    if (isPaymentsDisabled()) {
      return { allowed: true, reason: null, usage: { plan: 'production', unlimited: true } };
    }

    const db = getDB();
    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      return { allowed: false, reason: 'User not found. Please select a plan first.', usage: null };
    }

    const userData = userDoc.data();
    const subscription = userData.subscription;
    const status = subscription?.status;
    const hasAccess =
      ['active', 'authenticated'].includes(status) ||
      (status === 'cancelled' && subscription?.currentPeriodEnd?.toDate?.() > new Date()) ||
      (status === 'past_due' && subscription?.currentPeriodEnd?.toDate?.() > new Date());

    if (!hasAccess) {
      return { allowed: false, reason: 'No active subscription. Please select a plan.', usage: null };
    }

    const plan = PLANS[subscription.planId];
    if (!plan) {
      return { allowed: false, reason: 'Invalid plan. Please contact support.', usage: null };
    }

    // Unlimited plans
    if (plan.limits.maxMessages === -1) {
      return { allowed: true, reason: null, usage: { plan: subscription.planId, unlimited: true } };
    }

    const usage = userData.usage || { totalMessages: 0, totalApps: 0 };

    if (usage.totalMessages >= plan.limits.maxMessages) {
      return {
        allowed: false,
        reason: `You've used your free app build. Upgrade to a paid plan for unlimited access.`,
        usage: {
          plan: subscription.planId,
          totalMessages: usage.totalMessages,
          maxMessages: plan.limits.maxMessages,
          limitReached: true,
        },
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
      },
    };
  },

  /**
   * Increment usage counters after a successful prompt
   */
  async incrementUsage(userId, isNewApp = false) {
    if (isPaymentsDisabled()) {
      return;
    }

    const db = getDB();
    const updateData = {
      'usage.totalMessages': admin.firestore.FieldValue.increment(1),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };
    if (isNewApp) {
      updateData['usage.totalApps'] = admin.firestore.FieldValue.increment(1);
    }
    await db.collection('users').doc(userId).update(updateData);
  },

  /**
   * Get usage info for a user (for client display)
   */
  async getUsage(userId) {
    if (isPaymentsDisabled()) {
      return {
        totalMessages: 0,
        totalApps: 0,
        maxMessages: -1,
        maxApps: -1,
        planId: 'production',
        limitReached: false,
      };
    }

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
      limitReached:
        plan &&
        plan.limits.maxMessages !== -1 &&
        (usage.totalMessages || 0) >= plan.limits.maxMessages,
    };
  },

  /**
   * Get payment history for a user
   */
  async getPaymentHistory(userId) {
    const db = getDB();
    const snapshot = await db
      .collection('payment_history')
      .where('userId', '==', userId)
      .orderBy('timestamp', 'desc')
      .limit(20)
      .get();

    const history = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      history.push({
        id: doc.id,
        ...data,
        timestamp: data.timestamp?.toDate?.()?.toISOString() || null,
        billingPeriod: data.billingPeriod
          ? {
              start: data.billingPeriod.start?.toDate?.()?.toISOString() || null,
              end: data.billingPeriod.end?.toDate?.()?.toISOString() || null,
            }
          : null,
      });
    });
    return history;
  },

  /**
   * Activate the free plan for new users (no payment required).
   */
  async activateFreePlan(userId) {
    const db = getDB();
    const userRef = db.collection('users').doc(userId);
    const plan = PLANS.prototype;

    await db.runTransaction(async (transaction) => {
      const userDoc = await transaction.get(userRef);
      const userData = userDoc.exists ? userDoc.data() : {};
      const currentSubscription = userData.subscription;

      if (
        currentSubscription?.status === 'active' &&
        currentSubscription.planId !== 'prototype'
      ) {
        throw new Error('A paid subscription is already active');
      }

      const existingUsage = userData.usage || {};
      transaction.set(
        userRef,
        {
          subscription: {
            planId: 'prototype',
            planName: plan.name,
            interval: null,
            status: 'active',
            razorpaySubscriptionId: null,
            amount: 0,
            currency: 'INR',
            cancelAtCycleEnd: false,
            startedAt: currentSubscription?.startedAt || admin.firestore.FieldValue.serverTimestamp(),
            currentPeriodEnd: admin.firestore.Timestamp.fromDate(new Date('2099-12-31')),
          },
          usage: {
            totalMessages: existingUsage.totalMessages || 0,
            totalApps: existingUsage.totalApps || 0,
          },
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        },
        { merge: true }
      );
    });

    return { success: true, planId: 'prototype', planName: plan.name };
  },
};

module.exports = { paymentService, PLANS, ensurePlansExist };
