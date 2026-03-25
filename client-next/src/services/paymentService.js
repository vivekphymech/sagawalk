import axios from 'axios';
import { auth } from '@/firebase/firebaseconfig';

/**
 * Client-side payment service for Razorpay integration.
 * 
 * SECURITY NOTES:
 * - Order amounts are NEVER sent from the client — only planId
 * - Payment verification happens server-side via HMAC SHA256
 * - All authenticated requests include Firebase ID token
 */

// Cache the Razorpay key to avoid repeated requests
let cachedKeyId = null;

/**
 * Load the Razorpay checkout.js script dynamically
 */
function loadRazorpayScript() {
  return new Promise((resolve, reject) => {
    if (typeof window !== 'undefined' && window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => reject(new Error('Failed to load Razorpay checkout script'));
    document.body.appendChild(script);
  });
}

/**
 * Get the auth token for the current user
 */
async function getAuthToken() {
  const user = auth?.currentUser;
  if (!user) throw new Error('Not authenticated');
  return user.getIdToken();
}

/**
 * Get the Razorpay public key from the server
 */
async function getRazorpayKey() {
  if (cachedKeyId) return cachedKeyId;
  
  try {
    const res = await axios.get('/api/payment/key');
    cachedKeyId = res.data.key;
    return cachedKeyId;
  } catch (error) {
    console.error('Failed to get Razorpay key:', error);
    throw new Error('Payment gateway not available');
  }
}

export const clientPaymentService = {
  /**
   * Get available plans from server
   */
  async getPlans() {
    try {
      const res = await axios.get('/api/payment/plans');
      return res.data.plans;
    } catch (error) {
      console.error('Failed to get plans:', error);
      throw new Error('Failed to load pricing plans');
    }
  },

  /**
   * Get current subscription status
   */
  async getSubscriptionStatus() {
    try {
      const token = await getAuthToken();
      const res = await axios.get('/api/payment/subscription', {
        headers: { Authorization: `Bearer ${token}` }
      });
      return res.data;
    } catch (error) {
      console.error('Failed to get subscription:', error);
      return { hasSubscription: false, plan: 'prototype' };
    }
  },

  /**
   * Initiate payment flow for a plan
   * 
   * Flow:
   * 1. Create order on server (amount controlled server-side)
   * 2. Load Razorpay checkout script
   * 3. Open Razorpay payment modal
   * 4. On success, verify payment on server
   * 5. Return result
   */
  async initiatePayment(planId, userInfo = {}) {
    // Step 1: Load Razorpay script
    await loadRazorpayScript();
    
    const token = await getAuthToken();

    // Step 2: Create order on server (amount is server-controlled)
    const orderRes = await axios.post('/api/payment/create-order', 
      { planId },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    const { orderId, amount, currency, planName, keyId } = orderRes.data;

    // Step 3: Open Razorpay checkout
    return new Promise((resolve, reject) => {
      const options = {
        key: keyId,
        amount: amount,
        currency: currency,
        name: 'SagaWalk',
        description: `${planName} Plan Subscription`,
        order_id: orderId,
        prefill: {
          name: userInfo.displayName || '',
          email: userInfo.email || '',
        },
        theme: {
          color: '#FF6B35', // SagaWalk brand color
          backdrop_color: 'rgba(0,0,0,0.85)',
        },
        modal: {
          ondismiss: () => {
            resolve({ success: false, cancelled: true });
          },
          confirm_close: true,
          escape: false,
        },
        handler: async function (response) {
          // Step 4: Verify payment on server
          try {
            const freshToken = await getAuthToken();
            const verifyRes = await axios.post('/api/payment/verify',
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              },
              { headers: { Authorization: `Bearer ${freshToken}` } }
            );

            resolve({
              success: true,
              ...verifyRes.data,
            });
          } catch (verifyError) {
            console.error('Payment verification failed:', verifyError);
            reject(new Error('Payment verification failed. Please contact support.'));
          }
        },
      };

      try {
        const razorpay = new window.Razorpay(options);
        
        razorpay.on('payment.failed', function (response) {
          console.error('Payment failed:', response.error);
          resolve({
            success: false,
            error: response.error.description || 'Payment failed',
            code: response.error.code,
          });
        });

        razorpay.open();
      } catch (error) {
        reject(new Error('Failed to open payment window'));
      }
    });
  },

  /**
   * Get payment history
   */
  async getPaymentHistory() {
    try {
      const token = await getAuthToken();
      const res = await axios.get('/api/payment/history', {
        headers: { Authorization: `Bearer ${token}` }
      });
      return res.data.history;
    } catch (error) {
      console.error('Failed to get payment history:', error);
      return [];
    }
  },

  /**
   * Get current usage limits & remaining
   */
  async getUsage() {
    try {
      const token = await getAuthToken();
      const res = await axios.get('/api/payment/usage', {
        headers: { Authorization: `Bearer ${token}` }
      });
      return res.data;
    } catch (error) {
      console.error('Failed to get usage:', error);
      return { totalMessages: 0, totalApps: 0, limitReached: false };
    }
  },
};

export default clientPaymentService;
