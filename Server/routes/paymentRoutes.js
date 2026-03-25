const express = require('express');
const router = express.Router();
const { paymentService } = require('../services/paymentService');

// Rate limiter for payment endpoints (stricter than general API)
const paymentRateLimit = new Map();
const PAYMENT_RATE_LIMIT = 10; // max 10 payment requests per minute
const PAYMENT_RATE_WINDOW = 60000; // 1 minute

function checkPaymentRateLimit(userId) {
  const now = Date.now();
  const userLimits = paymentRateLimit.get(userId) || { count: 0, resetAt: now + PAYMENT_RATE_WINDOW };

  if (now > userLimits.resetAt) {
    // Reset window
    userLimits.count = 1;
    userLimits.resetAt = now + PAYMENT_RATE_WINDOW;
  } else {
    userLimits.count++;
  }

  paymentRateLimit.set(userId, userLimits);

  if (userLimits.count > PAYMENT_RATE_LIMIT) {
    return { allowed: false, resetIn: Math.ceil((userLimits.resetAt - now) / 1000) };
  }
  return { allowed: true };
}

/**
 * GET /api/payment/plans - Get available plans
 * Public endpoint (no auth required for viewing plans)
 */
router.get('/plans', (req, res) => {
  try {
    const plans = paymentService.getPlans();
    res.json({ plans });
  } catch (error) {
    console.error('[Payment] Error getting plans:', error);
    res.status(500).json({ error: 'Failed to fetch plans' });
  }
});

/**
 * GET /api/payment/key - Get Razorpay public key
 * This is needed by the frontend to initialize checkout
 */
router.get('/key', (req, res) => {
  if (!paymentService.isConfigured()) {
    return res.status(503).json({ error: 'Payment gateway not configured' });
  }
  res.json({ key: paymentService.getPublicKey() });
});

/**
 * POST /api/payment/create-order - Create a Razorpay order
 * Requires authentication. Amount is controlled server-side.
 */
router.post('/create-order', async (req, res) => {
  const userId = req.user.uid;
  const { planId } = req.body;

  // Rate limit
  const rateCheck = checkPaymentRateLimit(userId);
  if (!rateCheck.allowed) {
    return res.status(429).json({ error: 'Too many requests', resetIn: rateCheck.resetIn });
  }

  // Validate planId
  if (!planId || typeof planId !== 'string') {
    return res.status(400).json({ error: 'planId is required' });
  }

  // Check if payment is configured
  if (!paymentService.isConfigured()) {
    return res.status(503).json({ error: 'Payment gateway not configured' });
  }

  try {
    const order = await paymentService.createOrder(userId, planId);
    res.json(order);
  } catch (error) {
    console.error('[Payment] Create order error:', error.message);
    res.status(400).json({ error: error.message });
  }
});

/**
 * POST /api/payment/verify - Verify payment and activate subscription
 * This is the CRITICAL security endpoint.
 */
router.post('/verify', async (req, res) => {
  const userId = req.user.uid;
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  // Validate required fields
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ error: 'Missing payment verification data' });
  }

  // Basic format validation
  if (typeof razorpay_order_id !== 'string' || !razorpay_order_id.startsWith('order_')) {
    return res.status(400).json({ error: 'Invalid order ID format' });
  }

  if (typeof razorpay_payment_id !== 'string' || !razorpay_payment_id.startsWith('pay_')) {
    return res.status(400).json({ error: 'Invalid payment ID format' });
  }

  try {
    const result = await paymentService.processVerifiedPayment(
      userId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    );

    console.log(`[Payment] ✅ Payment verified for user ${userId}:`, result);
    res.json(result);
  } catch (error) {
    console.error('[Payment] Verification error:', error.message);
    res.status(400).json({ error: error.message });
  }
});

/**
 * GET /api/payment/subscription - Get current subscription status
 */
router.get('/subscription', async (req, res) => {
  const userId = req.user.uid;

  try {
    const status = await paymentService.getSubscriptionStatus(userId);
    res.json(status);
  } catch (error) {
    console.error('[Payment] Subscription status error:', error.message);
    res.status(500).json({ error: 'Failed to check subscription status' });
  }
});

/**
 * GET /api/payment/history - Get payment history
 */
router.get('/history', async (req, res) => {
  const userId = req.user.uid;

  try {
    const history = await paymentService.getPaymentHistory(userId);
    res.json({ history });
  } catch (error) {
    console.error('[Payment] History error:', error.message);
    res.status(500).json({ error: 'Failed to fetch payment history' });
  }
});

/**
 * GET /api/payment/usage - Get current usage limits
 */
router.get('/usage', async (req, res) => {
  const userId = req.user.uid;

  try {
    const usage = await paymentService.getUsage(userId);
    res.json(usage);
  } catch (error) {
    console.error('[Payment] Usage error:', error.message);
    res.status(500).json({ error: 'Failed to check usage' });
  }
});

/**
 * POST /api/payment/activate-free - Activate the free Prototype plan
 * Sets subscription status without payment.
 */
router.post('/activate-free', async (req, res) => {
  const userId = req.user.uid;

  try {
    const admin = require('firebase-admin');
    const db = admin.firestore();

    await db.collection('users').doc(userId).update({
      subscription: {
        planId: 'prototype',
        planName: 'Prototype',
        status: 'active',
        amount: 0,
        currency: 'INR',
        startedAt: admin.firestore.FieldValue.serverTimestamp(),
        // Free plan doesn't expire
        expiresAt: admin.firestore.Timestamp.fromDate(new Date('2099-12-31')),
      },
      usage: {
        totalMessages: 0,
        totalApps: 0,
      },
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    console.log(`[Payment] ✅ Free plan activated for user ${userId}`);
    res.json({ success: true, planId: 'prototype', planName: 'Prototype' });
  } catch (error) {
    console.error('[Payment] Free plan activation error:', error.message);
    res.status(500).json({ error: 'Failed to activate free plan' });
  }
});

module.exports = router;
