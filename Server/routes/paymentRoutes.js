const express = require('express');
const router = express.Router();
const { paymentService } = require('../services/paymentService');

// ================================
// RATE LIMITER (payment endpoints)
// ================================
const paymentRateLimit = new Map();
const PAYMENT_RATE_LIMIT = 10; // max 10 payment requests per minute per user
const PAYMENT_RATE_WINDOW = 60000; // 1 minute

function checkPaymentRateLimit(userId) {
  const now = Date.now();
  const userLimits = paymentRateLimit.get(userId) || { count: 0, resetAt: now + PAYMENT_RATE_WINDOW };

  if (now > userLimits.resetAt) {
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

// ================================
// INPUT VALIDATORS
// ================================
function isValidPlanId(value) {
  return typeof value === 'string' && /^[a-z_]{1,32}$/.test(value);
}

function isValidInterval(value) {
  return value === 'monthly' || value === 'yearly';
}

function isValidScheduleAt(value) {
  return value === 'now' || value === 'cycle_end';
}

// ================================
// ROUTES
// ================================

/**
 * GET /api/payment/plans
 * Returns all plans with monthly + yearly pricing.
 * Public endpoint — no auth required for viewing plans.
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
 * GET /api/payment/key
 * Returns Razorpay public key for frontend checkout initialization.
 */
router.get('/key', (req, res) => {
  if (!paymentService.isConfigured()) {
    return res.status(503).json({ error: 'Payment gateway not configured' });
  }
  res.json({ key: paymentService.getPublicKey() });
});

/**
 * POST /api/payment/create-subscription
 * Creates a Razorpay Subscription and returns subscription_id for checkout.
 * Body: { planId: 'production' | 'enterprise', interval: 'monthly' | 'yearly' }
 */
router.post('/create-subscription', async (req, res) => {
  const userId = req.user.uid;
  const { planId, interval = 'monthly' } = req.body;

  const rateCheck = checkPaymentRateLimit(userId);
  if (!rateCheck.allowed) {
    return res.status(429).json({ error: 'Too many requests', resetIn: rateCheck.resetIn });
  }

  if (!isValidPlanId(planId)) {
    return res.status(400).json({ error: 'Invalid planId' });
  }
  if (!isValidInterval(interval)) {
    return res.status(400).json({ error: 'interval must be "monthly" or "yearly"' });
  }
  if (!paymentService.isConfigured()) {
    return res.status(503).json({ error: 'Payment gateway not configured' });
  }

  try {
    const result = await paymentService.createSubscription(userId, planId, interval);
    res.json(result);
  } catch (error) {
    console.error('[Payment] Create subscription error:', error.message);
    res.status(400).json({ error: error.message });
  }
});

/**
 * POST /api/payment/verify-subscription
 * Verifies the first payment after Razorpay checkout completes.
 * Body: { razorpay_payment_id, razorpay_subscription_id, razorpay_signature }
 */
router.post('/verify-subscription', async (req, res) => {
  const userId = req.user.uid;
  const { razorpay_payment_id, razorpay_subscription_id, razorpay_signature } = req.body;

  const rateCheck = checkPaymentRateLimit(userId);
  if (!rateCheck.allowed) {
    return res.status(429).json({ error: 'Too many requests', resetIn: rateCheck.resetIn });
  }

  // Validate required fields
  if (!razorpay_payment_id || !razorpay_subscription_id || !razorpay_signature) {
    return res.status(400).json({ error: 'Missing payment verification data' });
  }

  // Format validation
  if (typeof razorpay_payment_id !== 'string' || !razorpay_payment_id.startsWith('pay_') || razorpay_payment_id.length > 64) {
    return res.status(400).json({ error: 'Invalid payment ID format' });
  }
  if (typeof razorpay_subscription_id !== 'string' || !razorpay_subscription_id.startsWith('sub_') || razorpay_subscription_id.length > 64) {
    return res.status(400).json({ error: 'Invalid subscription ID format' });
  }
  if (typeof razorpay_signature !== 'string' || !/^[a-f0-9]{64}$/i.test(razorpay_signature)) {
    return res.status(400).json({ error: 'Invalid signature format' });
  }

  try {
    const result = await paymentService.verifySubscriptionPayment(
      userId,
      razorpay_payment_id,
      razorpay_subscription_id,
      razorpay_signature
    );
    console.log(`[Payment] ✅ Subscription verified for user ${userId}`);
    res.json(result);
  } catch (error) {
    console.error('[Payment] Verification error:', error.message);
    res.status(400).json({ error: error.message });
  }
});

/**
 * POST /api/payment/cancel
 * Cancel the user's active subscription.
 * Body: { cancelAtCycleEnd: boolean } — true = keep access until period ends (recommended)
 */
router.post('/cancel', async (req, res) => {
  const userId = req.user.uid;
  const { cancelAtCycleEnd = true } = req.body;

  const rateCheck = checkPaymentRateLimit(userId);
  if (!rateCheck.allowed) {
    return res.status(429).json({ error: 'Too many requests', resetIn: rateCheck.resetIn });
  }

  if (typeof cancelAtCycleEnd !== 'boolean') {
    return res.status(400).json({ error: 'cancelAtCycleEnd must be a boolean' });
  }

  try {
    const result = await paymentService.cancelSubscription(userId, cancelAtCycleEnd);
    console.log(`[Payment] ✅ Subscription cancelled for user ${userId} (atCycleEnd: ${cancelAtCycleEnd})`);
    res.json(result);
  } catch (error) {
    console.error('[Payment] Cancel error:', error.message);
    res.status(400).json({ error: error.message });
  }
});

/**
 * POST /api/payment/change-plan
 * Upgrade or downgrade the user's subscription plan.
 * Body: { planId, interval, scheduleAt: 'now' | 'cycle_end' }
 */
router.post('/change-plan', async (req, res) => {
  const userId = req.user.uid;
  const { planId, interval = 'monthly', scheduleAt = 'cycle_end' } = req.body;

  const rateCheck = checkPaymentRateLimit(userId);
  if (!rateCheck.allowed) {
    return res.status(429).json({ error: 'Too many requests', resetIn: rateCheck.resetIn });
  }

  if (!isValidPlanId(planId)) {
    return res.status(400).json({ error: 'Invalid planId' });
  }
  if (!isValidInterval(interval)) {
    return res.status(400).json({ error: 'interval must be "monthly" or "yearly"' });
  }
  if (!isValidScheduleAt(scheduleAt)) {
    return res.status(400).json({ error: 'scheduleAt must be "now" or "cycle_end"' });
  }

  try {
    const result = await paymentService.changeSubscriptionPlan(userId, planId, interval, scheduleAt);
    console.log(`[Payment] ✅ Plan change for user ${userId}: → ${planId} (${scheduleAt})`);
    res.json(result);
  } catch (error) {
    console.error('[Payment] Plan change error:', error.message);
    res.status(400).json({ error: error.message });
  }
});

/**
 * GET /api/payment/subscription
 * Returns current subscription status for the authenticated user.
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
 * GET /api/payment/history
 * Returns payment/billing history for the authenticated user.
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
 * GET /api/payment/usage
 * Returns current usage limits for the authenticated user.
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
 * POST /api/payment/activate-free
 * Activates the free Prototype plan for a new user (no payment).
 */
router.post('/activate-free', async (req, res) => {
  const userId = req.user.uid;

  const rateCheck = checkPaymentRateLimit(userId);
  if (!rateCheck.allowed) {
    return res.status(429).json({ error: 'Too many requests', resetIn: rateCheck.resetIn });
  }

  try {
    const existing = await paymentService.getSubscriptionStatus(userId);
    if (existing.hasSubscription && existing.plan !== 'prototype') {
      return res.status(409).json({ error: 'A paid subscription is already active', plan: existing.plan });
    }

    const result = await paymentService.activateFreePlan(userId);
    console.log(`[Payment] ✅ Free plan activated for user ${userId}`);
    res.json(result);
  } catch (error) {
    console.error('[Payment] Free plan activation error:', error.message);
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;
