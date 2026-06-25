import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CreditCard, Calendar, CheckCircle, XCircle, AlertTriangle,
  Clock, ArrowUpCircle, ArrowDownCircle, RefreshCw, Zap,
  Shield, TrendingUp, ChevronRight, X, Crown, Package,
  Receipt, ExternalLink, AlertCircle
} from 'lucide-react';
import { useSubscription } from '../context/SubscriptionContext';
import { Link } from 'react-router-dom';

// ================================
// STATUS BADGE
// ================================
const StatusBadge = ({ status, cancelAtCycleEnd }) => {
  const configs = {
    active: cancelAtCycleEnd
      ? { label: 'Cancelling', color: '#FF6B35', bg: '#FFF0E8', icon: Clock }
      : { label: 'Active', color: '#22c55e', bg: '#f0fdf4', icon: CheckCircle },
    authenticated: { label: 'Activating', color: '#00D9FF', bg: '#e0faff', icon: RefreshCw },
    cancelled: { label: 'Cancelled', color: '#9ca3af', bg: '#f3f4f6', icon: XCircle },
    past_due: { label: 'Past Due', color: '#ef4444', bg: '#fef2f2', icon: AlertTriangle },
    paused: { label: 'Paused', color: '#f59e0b', bg: '#fffbeb', icon: Clock },
    created: { label: 'Pending', color: '#6366f1', bg: '#eef2ff', icon: Clock },
    expired: { label: 'Expired', color: '#9ca3af', bg: '#f3f4f6', icon: XCircle },
  };

  const key = cancelAtCycleEnd && status === 'active' ? 'active' : (status || 'expired');
  const cfg = configs[key] || configs.expired;
  const Icon = cfg.icon;

  return (
    <span
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider"
      style={{ color: cfg.color, backgroundColor: cfg.bg, border: `1.5px solid ${cfg.color}40` }}
    >
      <Icon className="w-3.5 h-3.5" />
      {cfg.label}
    </span>
  );
};

// ================================
// CONFIRM MODAL
// ================================
const ConfirmModal = ({ isOpen, title, description, confirmText, cancelText, onConfirm, onCancel, danger = false }) => (
  <AnimatePresence>
    {isOpen && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 border border-black/10"
        >
          <div className="flex items-start justify-between mb-6">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center"
              style={{ background: danger ? '#fef2f2' : '#f0fdf4' }}
            >
              {danger
                ? <AlertCircle className="w-6 h-6 text-red-500" />
                : <CheckCircle className="w-6 h-6 text-green-500" />
              }
            </div>
            <button onClick={onCancel} className="text-gray-400 hover:text-gray-600 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          <h3 className="text-xl font-bold text-black mb-3">{title}</h3>
          <p className="text-gray-500 text-sm leading-relaxed mb-8">{description}</p>
          <div className="flex gap-3">
            <button
              onClick={onCancel}
              className="flex-1 py-3 px-4 rounded-xl border-2 border-black/10 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
            >
              {cancelText || 'Cancel'}
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 py-3 px-4 rounded-xl text-sm font-bold text-white transition-all hover:opacity-90 active:scale-95"
              style={{ background: danger ? '#ef4444' : '#00D9FF', color: danger ? 'white' : 'black' }}
            >
              {confirmText || 'Confirm'}
            </button>
          </div>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

// ================================
// PLAN CARD (for switching plans)
// ================================
const PlanSwitchCard = ({ plan, currentPlan, currentInterval, interval, onSelect, isLoading }) => {
  const isCurrentPlan = plan.id === currentPlan;
  const isFree = plan.id === 'prototype';
  const price = interval === 'yearly' ? plan.displayPrice?.yearly : plan.displayPrice?.monthly;
  const planIcons = { prototype: Package, production: Zap, enterprise: Crown };
  const Icon = planIcons[plan.id] || Package;
  const accentColors = { prototype: '#9ca3af', production: '#00D9FF', enterprise: '#FF6B35' };
  const accent = accentColors[plan.id] || '#000';

  return (
    <motion.div
      whileHover={{ y: -2 }}
      className="relative rounded-2xl p-6 border-2 transition-all cursor-pointer"
      style={{
        borderColor: isCurrentPlan ? accent : '#e5e7eb',
        background: isCurrentPlan ? `${accent}08` : 'white',
        boxShadow: isCurrentPlan ? `0 0 0 4px ${accent}20` : 'none',
      }}
    >
      {isCurrentPlan && (
        <div
          className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-white"
          style={{ background: accent }}
        >
          Current Plan
        </div>
      )}

      <div className="flex items-start gap-4 mb-4">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${accent}15` }}>
          <Icon className="w-5 h-5" style={{ color: accent }} />
        </div>
        <div>
          <h3 className="font-bold text-black">{plan.name}</h3>
          <p className="text-lg font-black text-black">{isFree ? 'Free' : price}</p>
        </div>
      </div>

      <ul className="space-y-2 mb-6">
        {plan.features?.slice(0, 3).map((f, i) => (
          <li key={i} className="flex items-center gap-2 text-xs text-gray-600">
            <CheckCircle className="w-3.5 h-3.5 flex-shrink-0" style={{ color: accent }} />
            {f}
          </li>
        ))}
      </ul>

      {!isCurrentPlan && !isFree && (
        <button
          onClick={() => onSelect(plan.id, interval)}
          disabled={isLoading}
          className="w-full py-2.5 rounded-xl text-sm font-bold transition-all hover:opacity-90 active:scale-95 disabled:opacity-50"
          style={{ background: accent, color: plan.id === 'production' ? 'black' : 'white' }}
        >
          {isLoading ? 'Switching...' : 'Switch to this plan'}
        </button>
      )}
    </motion.div>
  );
};

// ================================
// PAYMENT HISTORY ROW
// ================================
const HistoryRow = ({ item }) => {
  const statusConfig = {
    success: { color: '#22c55e', label: 'Paid' },
    failed: { color: '#ef4444', label: 'Failed' },
    refunded: { color: '#9ca3af', label: 'Refunded' },
  };
  const cfg = statusConfig[item.status] || statusConfig.success;

  const formatAmount = (amount, currency) => {
    if (!amount) return '—';
    const inUnits = amount / 100;
    return currency === 'INR'
      ? `₹${inUnits.toLocaleString('en-IN')}`
      : `$${inUnits.toFixed(2)}`;
  };

  return (
    <tr className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
      <td className="py-4 px-4">
        <div className="text-sm font-medium text-black">{item.planName || '—'}</div>
        <div className="text-xs text-gray-400">{item.subscriptionId || item.paymentId}</div>
      </td>
      <td className="py-4 px-4 text-sm text-gray-600">
        {item.timestamp ? new Date(item.timestamp).toLocaleDateString('en-IN', {
          day: 'numeric', month: 'short', year: 'numeric'
        }) : '—'}
      </td>
      <td className="py-4 px-4 text-sm font-bold text-black">
        {formatAmount(item.amount, item.currency)}
      </td>
      <td className="py-4 px-4">
        <span
          className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold"
          style={{ color: cfg.color, background: `${cfg.color}15` }}
        >
          {cfg.label}
        </span>
      </td>
    </tr>
  );
};

// ================================
// MAIN BILLING PAGE
// ================================
export default function Billing() {
  const {
    subscription, plans, paymentHistory, isLoading, isCheckoutLoading,
    error, isPaid, isCancelling, isCancelled, currentPlan,
    loadSubscription, loadPaymentHistory, startSubscription,
    cancelSubscription, changePlan, clearError,
  } = useSubscription();

  const [interval, setInterval] = useState('monthly');
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showChangePlanModal, setShowChangePlanModal] = useState(null); // { planId, interval }
  const [actionLoading, setActionLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);
  const [activeSection, setActiveSection] = useState('overview');

  useEffect(() => {
    loadSubscription();
    loadPaymentHistory();
  }, []);

  const showSuccess = (msg) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 4000);
  };

  const handleCancel = async () => {
    setShowCancelModal(false);
    setActionLoading(true);
    try {
      await cancelSubscription(true); // cancel at cycle end
      showSuccess("Subscription cancelled. You'll keep access until the end of your billing period.");
    } catch (err) {
      // error shown via context
    } finally {
      setActionLoading(false);
    }
  };

  const handleChangePlan = async () => {
    if (!showChangePlanModal) return;
    setShowChangePlanModal(null);
    setActionLoading(true);
    try {
      const { planId, interval: newInterval } = showChangePlanModal;
      await changePlan(planId, newInterval, 'cycle_end');
      showSuccess(`Plan will switch to ${planId} at the end of your current billing period.`);
    } catch (err) {
      // error shown via context
    } finally {
      setActionLoading(false);
    }
  };

  const handleSubscribe = async (planId, newInterval) => {
    try {
      await startSubscription(planId, newInterval);
      showSuccess(`🎉 Welcome to ${planId}! Your subscription is now active.`);
    } catch (err) {
      if (err.message !== 'Payment cancelled') {
        // error shown via context
      }
    }
  };

  const formatDate = (isoString) => {
    if (!isoString) return 'N/A';
    return new Date(isoString).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'long', year: 'numeric',
    });
  };

  const accentColors = { prototype: '#9ca3af', production: '#00D9FF', enterprise: '#FF6B35' };
  const planAccent = accentColors[currentPlan] || '#000';

  return (
    <div className="min-h-screen bg-[#F8F7F2]" style={{ fontFamily: "'DM Mono', monospace" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Inter:wght@400;500;600;700;800;900&display=swap');
        * { font-family: 'Inter', sans-serif; }
        .mono { font-family: 'DM Mono', monospace !important; }
      `}</style>

      {/* Success Banner */}
      <AnimatePresence>
        {successMessage && (
          <motion.div
            initial={{ y: -60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -60, opacity: 0 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl text-sm font-semibold"
            style={{ background: '#111', color: '#fff', maxWidth: '90vw' }}
          >
            <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
            {successMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error Banner */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ y: -60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -60, opacity: 0 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl text-sm font-semibold"
            style={{ background: '#ef4444', color: '#fff', maxWidth: '90vw' }}
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {error}
            <button onClick={clearError}><X className="w-4 h-4 ml-2" /></button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="border-b border-black/8 bg-white/80 backdrop-blur-xl sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="text-gray-400 hover:text-black transition-colors text-sm">← Home</Link>
            <span className="text-gray-300">/</span>
            <h1 className="text-base font-bold text-black">Billing & Subscription</h1>
          </div>
          <button
            onClick={() => { loadSubscription(); loadPaymentHistory(); }}
            disabled={isLoading}
            className="flex items-center gap-2 text-xs text-gray-500 hover:text-black transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-10 space-y-8">

        {/* ── CURRENT PLAN OVERVIEW ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-black/8 overflow-hidden shadow-sm bg-white"
        >
          {/* Gradient header */}
          <div
            className="px-8 py-8 relative overflow-hidden"
            style={{
              background: `linear-gradient(135deg, ${planAccent}18 0%, ${planAccent}05 100%)`,
              borderBottom: `1px solid ${planAccent}20`,
            }}
          >
            <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-10 blur-3xl"
              style={{ background: planAccent, transform: 'translate(50%, -50%)' }} />

            <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <StatusBadge status={subscription?.status} cancelAtCycleEnd={subscription?.cancelAtCycleEnd} />
                  {subscription?.interval && (
                    <span className="mono text-xs text-gray-400 bg-gray-100 px-2.5 py-1 rounded-full uppercase tracking-wider">
                      {subscription.interval}
                    </span>
                  )}
                </div>
                <h2 className="text-3xl font-black text-black mt-1">
                  {subscription?.planName || 'Prototype'}
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  {isPaid
                    ? `Renews ${formatDate(subscription?.currentPeriodEnd)}`
                    : currentPlan === 'prototype'
                    ? 'Free plan — upgrade to unlock unlimited builds'
                    : ''}
                </p>
                {isCancelling && (
                  <p className="text-sm text-orange-500 font-medium mt-1">
                    ⚠️ Access until {formatDate(subscription?.currentPeriodEnd)}
                  </p>
                )}
                {isCancelled && subscription?.currentPeriodEnd && (
                  <p className="text-sm text-gray-500 mt-1">
                    Access until {formatDate(subscription?.currentPeriodEnd)}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-3">
                {isPaid && !isCancelling && !isCancelled && (
                  <button
                    onClick={() => setShowCancelModal(true)}
                    disabled={actionLoading}
                    className="px-5 py-2.5 rounded-xl text-sm font-semibold border-2 border-red-200 text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
                  >
                    Cancel subscription
                  </button>
                )}
                {(isCancelling || isCancelled) && (
                  <div className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-gray-100 text-gray-500">
                    Subscription ending
                  </div>
                )}
                {!isPaid && (
                  <Link to="/#pricing">
                    <button className="px-6 py-2.5 rounded-xl text-sm font-bold text-black transition-all hover:opacity-90 active:scale-95" style={{ background: '#00D9FF' }}>
                      Upgrade now
                    </button>
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-black/5">
            {[
              {
                label: 'Plan',
                value: subscription?.planName || 'Prototype',
                icon: Shield,
                color: planAccent,
              },
              {
                label: 'Billing',
                value: subscription?.interval
                  ? subscription.interval.charAt(0).toUpperCase() + subscription.interval.slice(1)
                  : 'Free',
                icon: Calendar,
                color: '#6366f1',
              },
              {
                label: 'Next Renewal',
                value: subscription?.currentPeriodEnd
                  ? formatDate(subscription.currentPeriodEnd)
                  : 'N/A',
                icon: TrendingUp,
                color: '#22c55e',
              },
              {
                label: 'Status',
                value: subscription?.status
                  ? subscription.status.charAt(0).toUpperCase() + subscription.status.slice(1)
                  : 'None',
                icon: CheckCircle,
                color: '#00D9FF',
              },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="px-6 py-5 flex items-center gap-4">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${stat.color}15` }}>
                    <Icon className="w-4.5 h-4.5" style={{ color: stat.color }} />
                  </div>
                  <div>
                    <div className="text-xs text-gray-400 uppercase tracking-wider mono mb-0.5">{stat.label}</div>
                    <div className="text-sm font-bold text-black">{stat.value}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Past-due alert */}
          {subscription?.status === 'past_due' && (
            <div className="mx-6 mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-bold text-red-700">Payment Failed</div>
                <div className="text-sm text-red-600 mt-0.5">
                  Your last payment could not be processed. Razorpay will automatically retry.
                  Please update your payment method in the Razorpay portal.
                </div>
              </div>
            </div>
          )}
        </motion.div>

        {/* ── CHANGE PLAN ── */}
        {isPaid && !isCancelled && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-3xl border border-black/8 bg-white p-8 shadow-sm"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-black text-black">Change Plan</h2>
                <p className="text-sm text-gray-400 mt-0.5">Changes take effect at your next billing date.</p>
              </div>
              {/* Monthly / Yearly toggle */}
              <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
                {['monthly', 'yearly'].map((i) => (
                  <button
                    key={i}
                    onClick={() => setInterval(i)}
                    className="px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all"
                    style={{
                      background: interval === i ? 'black' : 'transparent',
                      color: interval === i ? 'white' : '#6b7280',
                    }}
                  >
                    {i}
                    {i === 'yearly' && (
                      <span className="ml-1.5 text-green-400 text-[10px]">–20%</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {plans.map((plan) => (
                <PlanSwitchCard
                  key={plan.id}
                  plan={plan}
                  currentPlan={currentPlan}
                  currentInterval={subscription?.interval}
                  interval={interval}
                  onSelect={(planId, newInterval) => setShowChangePlanModal({ planId, interval: newInterval })}
                  isLoading={actionLoading}
                />
              ))}
            </div>

            {subscription?.pendingPlanChange && (
              <div className="mt-4 p-4 rounded-2xl bg-blue-50 border border-blue-200 flex items-center gap-3">
                <Clock className="w-4 h-4 text-blue-500" />
                <p className="text-sm text-blue-700">
                  <strong>Pending change:</strong> Switching to {subscription.pendingPlanChange.planName} ({subscription.pendingPlanChange.interval}) at the end of your current billing period.
                </p>
              </div>
            )}
          </motion.div>
        )}

        {/* ── UPGRADE (if on free plan) ── */}
        {!isPaid && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="rounded-3xl border border-black/8 bg-white p-8 shadow-sm"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-black text-black">Choose a Plan</h2>
                <p className="text-sm text-gray-400 mt-0.5">Unlock unlimited AI-generated apps and exports.</p>
              </div>
              <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
                {['monthly', 'yearly'].map((i) => (
                  <button
                    key={i}
                    onClick={() => setInterval(i)}
                    className="px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all"
                    style={{
                      background: interval === i ? 'black' : 'transparent',
                      color: interval === i ? 'white' : '#6b7280',
                    }}
                  >
                    {i}
                    {i === 'yearly' && (
                      <span className="ml-1.5 text-green-400 text-[10px]">–20%</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {plans.map((plan) => (
                <PlanSwitchCard
                  key={plan.id}
                  plan={plan}
                  currentPlan={currentPlan}
                  currentInterval={subscription?.interval}
                  interval={interval}
                  onSelect={handleSubscribe}
                  isLoading={isCheckoutLoading}
                />
              ))}
            </div>
          </motion.div>
        )}

        {/* ── PAYMENT HISTORY ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-3xl border border-black/8 bg-white overflow-hidden shadow-sm"
        >
          <div className="px-8 py-6 border-b border-black/5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-black">Payment History</h2>
              <p className="text-sm text-gray-400 mt-0.5">Your billing history and receipts</p>
            </div>
            <Receipt className="w-5 h-5 text-gray-300" />
          </div>

          {paymentHistory.length === 0 ? (
            <div className="py-16 text-center">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
                <CreditCard className="w-7 h-7 text-gray-300" />
              </div>
              <p className="text-sm font-semibold text-gray-400">No payments yet</p>
              <p className="text-xs text-gray-300 mt-1">Your billing history will appear here</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50">
                    <th className="py-3 px-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Plan</th>
                    <th className="py-3 px-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Date</th>
                    <th className="py-3 px-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Amount</th>
                    <th className="py-3 px-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {paymentHistory.map((item) => (
                    <HistoryRow key={item.id} item={item} />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>

        {/* ── SECURITY NOTE ── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex items-start gap-4 p-6 rounded-2xl bg-black text-white"
        >
          <Shield className="w-5 h-5 flex-shrink-0 mt-0.5 text-[#00D9FF]" />
          <div>
            <div className="text-sm font-bold mb-1">Secured by Razorpay</div>
            <div className="text-xs text-gray-400 leading-relaxed">
              All payments are processed securely by Razorpay. We never store your card details.
              Your subscription is managed server-side and verified via cryptographic signatures.
            </div>
          </div>
        </motion.div>

      </div>

      {/* Modals */}
      <ConfirmModal
        isOpen={showCancelModal}
        title="Cancel subscription?"
        description={`You'll keep access to all features until ${formatDate(subscription?.currentPeriodEnd)}. After that, you'll be moved to the free plan automatically.`}
        confirmText="Yes, cancel subscription"
        cancelText="Keep subscription"
        onConfirm={handleCancel}
        onCancel={() => setShowCancelModal(false)}
        danger
      />

      <ConfirmModal
        isOpen={!!showChangePlanModal}
        title="Switch plan?"
        description={`Your plan will change to ${showChangePlanModal?.planId} (${showChangePlanModal?.interval}) at the end of your current billing period. You won't be charged anything extra today.`}
        confirmText="Confirm plan switch"
        cancelText="Keep current plan"
        onConfirm={handleChangePlan}
        onCancel={() => setShowChangePlanModal(null)}
      />
    </div>
  );
}
