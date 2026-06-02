import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/firebase/firebaseconfig';
import { clientPaymentService } from '@/services/paymentService';

/**
 * Centralized session checking utility for persistent login.
 * 
 * SECURITY NOTES:
 * - Uses Firebase Auth's existing session persistence (indexedDB)
 * - No custom tokens or cookies — relies entirely on Firebase SDK
 * - Fail-closed: any error or timeout returns unauthenticated state
 * - Subscription cache is short-lived (30s) — server-side middleware 
 *   is always the final authority
 */

// Brief subscription cache to avoid repeated Firestore reads
// when navigating between pages quickly (e.g., landing → login → pricing)
let subscriptionCache = null;
let subscriptionCacheTimestamp = 0;
const SUBSCRIPTION_CACHE_TTL = 30_000; // 30 seconds

/**
 * Clear the subscription cache. Call this after a user signs in
 * or completes a payment to ensure fresh data on next check.
 */
export function clearSessionCache() {
  subscriptionCache = null;
  subscriptionCacheTimestamp = 0;
}

/**
 * Check if the user has an active subscription.
 * Uses a short-lived cache to avoid repeated Firestore reads.
 * 
 * @returns {Promise<{hasSubscription: boolean, plan: string}>}
 */
async function checkSubscriptionCached() {
  const now = Date.now();

  // Return cached result if still fresh
  if (subscriptionCache && (now - subscriptionCacheTimestamp) < SUBSCRIPTION_CACHE_TTL) {
    return subscriptionCache;
  }

  try {
    const status = await clientPaymentService.getSubscriptionStatus();
    subscriptionCache = status;
    subscriptionCacheTimestamp = Date.now();
    return status;
  } catch (err) {
    console.error('[SessionService] Subscription check failed:', err);
    // Fail-closed: assume no subscription
    return { hasSubscription: false, plan: 'prototype' };
  }
}

/**
 * Get the current session state: auth + subscription.
 * Wraps Firebase onAuthStateChanged into a one-shot promise with timeout.
 * 
 * FAIL-CLOSED DESIGN:
 * - If Firebase takes too long (>5s), returns unauthenticated
 * - If subscription check fails, returns no subscription
 * - If auth is null, returns unauthenticated immediately
 * 
 * @param {number} timeoutMs - Maximum time to wait for auth state (default 5000ms)
 * @returns {Promise<{
 *   authenticated: boolean,
 *   hasSubscription: boolean,
 *   user: import('firebase/auth').User | null,
 *   plan: string
 * }>}
 */
export async function checkSessionState(timeoutMs = 5000) {
  // Guard: auth may be null during SSR
  if (!auth) {
    return { authenticated: false, hasSubscription: false, user: null, plan: 'prototype' };
  }

  try {
    // Wait for Firebase to resolve the cached auth state
    const user = await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        unsubscribe();
        // Fail-closed: timeout means we can't confirm auth
        resolve(null);
      }, timeoutMs);

      const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
        clearTimeout(timeout);
        unsubscribe();
        resolve(firebaseUser);
      }, (error) => {
        clearTimeout(timeout);
        unsubscribe();
        reject(error);
      });
    });

    if (!user) {
      return { authenticated: false, hasSubscription: false, user: null, plan: 'prototype' };
    }

    // User is authenticated — check subscription
    const subscriptionStatus = await checkSubscriptionCached();

    return {
      authenticated: true,
      hasSubscription: subscriptionStatus.hasSubscription === true,
      user,
      plan: subscriptionStatus.plan || 'prototype',
    };
  } catch (err) {
    console.error('[SessionService] Session check failed:', err);
    // Fail-closed
    return { authenticated: false, hasSubscription: false, user: null, plan: 'prototype' };
  }
}

/**
 * Determine the best route for a returning user.
 * 
 * @returns {Promise<'/appbuilder' | '/pricing' | '/login'>}
 */
export async function getSmartRoute() {
  const session = await checkSessionState();

  if (!session.authenticated) {
    return '/login';
  }

  if (session.hasSubscription) {
    return '/appbuilder';
  }

  return '/pricing';
}
