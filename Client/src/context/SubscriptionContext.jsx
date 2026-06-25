import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { auth } from '../firebase/firebaseconfig';

const API_BASE = 'http://localhost:5000';

const SubscriptionContext = createContext(null);

export const useSubscription = () => {
  const ctx = useContext(SubscriptionContext);
  if (!ctx) throw new Error('useSubscription must be used within SubscriptionProvider');
  return ctx;
};

/**
 * Loads the Razorpay checkout script dynamically.
 * Returns a promise that resolves when Razorpay is ready.
 */
function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export const SubscriptionProvider = ({ children }) => {
  const [subscription, setSubscription] = useState(null);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [plans, setPlans] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckoutLoading, setIsCheckoutLoading] = useState(false);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);

  // Track auth state
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((u) => {
      setUser(u);
      if (u) {
        loadSubscription(u);
        loadPlans();
      } else {
        setSubscription(null);
        setPaymentHistory([]);
      }
    });
    return unsubscribe;
  }, []);

  // ================================
  // HELPERS
  // ================================

  async function getAuthHeaders(currentUser) {
    const u = currentUser || user;
    if (!u) throw new Error('Not authenticated');
    const token = await u.getIdToken();
    return { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
  }

  // ================================
  // DATA LOADERS
  // ================================

  const loadPlans = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/payment/plans`);
      const data = await res.json();
      if (data.plans) setPlans(data.plans);
    } catch (err) {
      console.error('[Subscription] Failed to load plans:', err.message);
    }
  }, []);

  const loadSubscription = useCallback(async (currentUser) => {
    const u = currentUser || user;
    if (!u) return;
    setIsLoading(true);
    setError(null);
    try {
      const headers = await getAuthHeaders(u);
      const res = await fetch(`${API_BASE}/api/payment/subscription`, { headers });
      const data = await res.json();
      setSubscription(data);
    } catch (err) {
      console.error('[Subscription] Failed to load subscription:', err.message);
      setError('Failed to load subscription status');
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  const loadPaymentHistory = useCallback(async () => {
    if (!user) return;
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/api/payment/history`, { headers });
      const data = await res.json();
      if (data.history) setPaymentHistory(data.history);
    } catch (err) {
      console.error('[Subscription] Failed to load history:', err.message);
    }
  }, [user]);

  // ================================
  // SUBSCRIPTION ACTIONS
  // ================================

  /**
   * Opens the Razorpay checkout for a subscription.
   * Returns a promise that resolves on success, rejects on failure/cancel.
   */
  const startSubscription = useCallback(async (planId, interval = 'monthly') => {
    if (!user) throw new Error('You must be logged in to subscribe');
    setIsCheckoutLoading(true);
    setError(null);

    try {
      // Load Razorpay script
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) throw new Error('Failed to load payment gateway. Please check your connection.');

      const headers = await getAuthHeaders();

      // Step 1: Create subscription on backend
      const createRes = await fetch(`${API_BASE}/api/payment/create-subscription`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ planId, interval }),
      });

      const createData = await createRes.json();
      if (!createRes.ok) throw new Error(createData.error || 'Failed to create subscription');

      const { subscriptionId, planName, amount, currency, keyId } = createData;

      // Step 2: Open Razorpay checkout
      return new Promise((resolve, reject) => {
        const options = {
          key: keyId,
          subscription_id: subscriptionId,
          name: 'SagaWalk',
          description: `${planName} — ${interval} subscription`,
          image: '/logo.png', // optional logo
          theme: { color: '#00D9FF' },
          prefill: {
            name: user.displayName || '',
            email: user.email || '',
          },
          handler: async (response) => {
            // Step 3: Verify payment on backend
            try {
              const verifyRes = await fetch(`${API_BASE}/api/payment/verify-subscription`, {
                method: 'POST',
                headers,
                body: JSON.stringify({
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_subscription_id: response.razorpay_subscription_id,
                  razorpay_signature: response.razorpay_signature,
                }),
              });

              const verifyData = await verifyRes.json();
              if (!verifyRes.ok) throw new Error(verifyData.error || 'Payment verification failed');

              // Refresh subscription state
              await loadSubscription();
              resolve(verifyData);
            } catch (verifyErr) {
              reject(verifyErr);
            }
          },
          modal: {
            ondismiss: () => {
              reject(new Error('Payment cancelled'));
            },
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', (response) => {
          reject(new Error(response.error?.description || 'Payment failed'));
        });
        rzp.open();
      });
    } finally {
      setIsCheckoutLoading(false);
    }
  }, [user, loadSubscription]);

  /**
   * Cancel the current subscription.
   * cancelAtCycleEnd=true (default): user keeps access until billing period ends.
   */
  const cancelSubscription = useCallback(async (cancelAtCycleEnd = true) => {
    if (!user) throw new Error('Not authenticated');
    setIsLoading(true);
    setError(null);

    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/api/payment/cancel`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ cancelAtCycleEnd }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to cancel subscription');

      await loadSubscription();
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [user, loadSubscription]);

  /**
   * Change the subscription plan (upgrade or downgrade).
   * scheduleAt: 'cycle_end' (default, takes effect at next renewal) | 'now' (immediate)
   */
  const changePlan = useCallback(async (planId, interval = 'monthly', scheduleAt = 'cycle_end') => {
    if (!user) throw new Error('Not authenticated');
    setIsLoading(true);
    setError(null);

    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/api/payment/change-plan`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ planId, interval, scheduleAt }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to change plan');

      await loadSubscription();
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [user, loadSubscription]);

  /**
   * Activate the free plan for new users.
   */
  const activateFreePlan = useCallback(async () => {
    if (!user) throw new Error('Not authenticated');
    setIsLoading(true);
    setError(null);

    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`${API_BASE}/api/payment/activate-free`, {
        method: 'POST',
        headers,
      });

      const data = await res.json();
      if (!res.ok && res.status !== 409) throw new Error(data.error || 'Failed to activate free plan');

      await loadSubscription();
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [user, loadSubscription]);

  // ================================
  // COMPUTED HELPERS
  // ================================

  const isActive = subscription?.hasSubscription === true;
  const isPaid = isActive && subscription?.plan !== 'prototype';
  const isCancelling = subscription?.cancelAtCycleEnd === true && subscription?.status !== 'cancelled';
  const isCancelled = subscription?.status === 'cancelled';
  const isPastDue = subscription?.status === 'past_due';
  const currentPlan = subscription?.plan || 'prototype';

  const value = {
    // State
    subscription,
    paymentHistory,
    plans,
    isLoading,
    isCheckoutLoading,
    error,
    user,

    // Computed
    isActive,
    isPaid,
    isCancelling,
    isCancelled,
    isPastDue,
    currentPlan,

    // Actions
    loadSubscription,
    loadPaymentHistory,
    loadPlans,
    startSubscription,
    cancelSubscription,
    changePlan,
    activateFreePlan,
    clearError: () => setError(null),
  };

  return (
    <SubscriptionContext.Provider value={value}>
      {children}
    </SubscriptionContext.Provider>
  );
};

export default SubscriptionContext;
