"use client";

export const dynamic = 'force-dynamic';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/firebase/firebaseconfig';
import { clientPaymentService } from '@/services/paymentService';
import { clearSessionCache } from '@/services/sessionService';
import { Check, ArrowLeft, Shield, Zap, Crown, Sparkles, Loader2 } from 'lucide-react';
import SagaWalkLogo from '@/components/SagaWalkLogo';

const PLAN_ICONS = {
  prototype: <Zap size={28} strokeWidth={2.5} />,
  production: <Crown size={28} strokeWidth={2.5} />,
  enterprise: <Sparkles size={28} strokeWidth={2.5} />,
};

const PLAN_COLORS = {
  prototype: { bg: '#FAF8F3', accent: '#000', shadow: 'rgba(0,0,0,0.1)' },
  production: { bg: '#00D9FF', accent: '#000', shadow: '#000' },
  enterprise: { bg: '#FF6B35', accent: '#fff', shadow: '#000' },
};

export default function PricingPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#FAF8F3] flex items-center justify-center">
        <div className="border-4 border-black bg-white p-8 shadow-[8px_8px_0_0_#000]">
          <div className="flex items-center space-x-4">
            <div className="w-8 h-8 border-4 border-[#FF6B35] border-t-transparent animate-spin" />
            <span className="font-mono text-sm font-bold uppercase tracking-widest">Loading...</span>
          </div>
        </div>
      </div>
    }>
      <PricingPageInner />
    </Suspense>
  );
}

function PricingPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const forceShowPricing = searchParams.get('force') === 'true';
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [plans, setPlans] = useState([]);
  const [currentPlan, setCurrentPlan] = useState('prototype');
  const [paymentLoading, setPaymentLoading] = useState(null);
  const [paymentSuccess, setPaymentSuccess] = useState(null);
  const [paymentError, setPaymentError] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [autoRedirecting, setAutoRedirecting] = useState(false);

  // Auth check
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUser(user);
        setLoading(false);
      } else {
        router.push('/login');
      }
    });
    return () => unsubscribe();
  }, [router]);

  // Load plans and subscription — auto-redirect if already subscribed
  useEffect(() => {
    if (!user) return;
    
    const loadData = async () => {
      try {
        const [plansData, subData] = await Promise.all([
          clientPaymentService.getPlans(),
          clientPaymentService.getSubscriptionStatus(),
        ]);
        setPlans(plansData);
        setCurrentPlan(subData.plan || 'prototype');
        setSubscription(subData);

        // Auto-redirect: if user already has an active PAID subscription,
        // skip the pricing page and go straight to the app builder.
        // Free (prototype) users should always see pricing so they can upgrade.
        // ?force=true bypasses this (for plan upgrades / downgrades).
        const isPaidPlan = subData.hasSubscription && subData.plan && subData.plan !== 'prototype';
        if (isPaidPlan && !forceShowPricing) {
          console.log('✅ Active paid subscription found, auto-redirecting to appbuilder');
          setAutoRedirecting(true);
          router.push('/appbuilder');
          return;
        }
      } catch (err) {
        console.error('Failed to load data:', err);
      }
    };
    loadData();
  }, [user, forceShowPricing, router]);

  const handlePayment = async (planId) => {
    // If user already has an active subscription on this plan,
    // navigate them to the app builder instead of doing nothing.
    // This is secure: /appbuilder enforces its own auth + subscription check server-side.
    if (subscription?.hasSubscription && currentPlan === planId) {
      router.push('/appbuilder');
      return;
    }

    // Free plan: Activate directly via server and redirect
    if (planId === 'prototype') {
      setPaymentLoading(planId);
      try {
        // For free plan, we set a basic subscription on the user doc
        const token = await user.getIdToken();
        const res = await fetch('/api/payment/activate-free', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        });
        
        if (res.ok) {
          clearSessionCache(); // Fresh data for future session checks
          setPaymentSuccess('Prototype');
          setCurrentPlan('prototype');
          setSubscription({ hasSubscription: true, plan: 'prototype', planName: 'Prototype', status: 'active' });
          setTimeout(() => router.push('/appbuilder'), 1500);
        } else {
          const data = await res.json();
          setPaymentError(data.error || 'Failed to activate free plan');
        }
      } catch (err) {
        console.error('Free plan activation error:', err);
        setPaymentError('Failed to activate free plan. Please try again.');
      } finally {
        setPaymentLoading(null);
      }
      return;
    }

    setPaymentLoading(planId);
    setPaymentError(null);
    setPaymentSuccess(null);

    try {
      const result = await clientPaymentService.initiatePayment(planId, {
        displayName: user?.displayName,
        email: user?.email,
      });

      if (result.success) {
        clearSessionCache(); // Fresh data for future session checks
        setPaymentSuccess(result.planName || planId);
        setCurrentPlan(planId);
        setSubscription({
          hasSubscription: true,
          plan: planId,
          planName: result.planName,
          expiresAt: result.expiresAt,
          status: 'active',
        });

        // Redirect to app builder after 2 seconds
        setTimeout(() => {
          router.push('/appbuilder');
        }, 2500);
      } else if (result.cancelled) {
        // User closed the modal, do nothing
      } else if (result.error) {
        setPaymentError(result.error);
      }
    } catch (err) {
      setPaymentError(err.message || 'Payment failed. Please try again.');
    } finally {
      setPaymentLoading(null);
    }
  };

  if (loading || autoRedirecting) {
    return (
      <div className="min-h-screen bg-[#FAF8F3] flex items-center justify-center">
        <div className="border-4 border-black bg-white p-8 shadow-[8px_8px_0_0_#000]">
          <div className="flex items-center space-x-4">
            <div className="w-8 h-8 border-4 border-[#FF6B35] border-t-transparent animate-spin" />
            <span className="font-mono text-sm font-bold uppercase tracking-widest">
              {autoRedirecting ? 'Redirecting to App Builder...' : 'Loading...'}
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F3] relative overflow-hidden">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Mono:wght@300;400;500&display=swap');
        
        .pricing-page, .pricing-page * {
          font-family: 'DM Mono', 'Space Mono', monospace !important;
        }

        .plan-card {
          transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .plan-card:hover {
          transform: translateY(-6px);
        }

        .plan-card-popular {
          transform: scale(1.03);
        }

        .plan-card-popular:hover {
          transform: scale(1.03) translateY(-6px);
        }

        .pay-button {
          position: relative;
          overflow: hidden;
          transition: all 0.2s ease;
        }

        .pay-button::after {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent);
          transition: left 0.5s ease;
        }

        .pay-button:hover::after {
          left: 100%;
        }

        @keyframes successPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(0, 217, 255, 0.4); }
          50% { box-shadow: 0 0 0 15px rgba(0, 217, 255, 0); }
        }

        .success-pulse {
          animation: successPulse 1.5s ease infinite;
        }
      `}</style>

      {/* Grid Background */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(to right, black 1px, transparent 1px),
            linear-gradient(to bottom, black 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px'
        }}
      />

      {/* Decorative Elements */}
      <div className="absolute top-10 left-10 w-20 h-20 border-4 border-[#FF6B35] opacity-10" />
      <div className="absolute bottom-10 right-10 w-32 h-32 border-4 border-[#00D9FF] opacity-10" />
      <div className="absolute top-1/3 right-[10%] text-6xl font-black text-black/[0.03] select-none">+</div>
      <div className="absolute bottom-1/4 left-[5%] text-6xl font-black text-black/[0.03] select-none">+</div>

      <div className="relative z-10 pricing-page">
        {/* Header */}
        <header className="border-b-3 border-black bg-[#FAF8F3]/95 backdrop-blur-sm">
          <div className="container mx-auto px-4 lg:px-8 max-w-7xl flex items-center justify-between h-[60px]">
            <button
              onClick={() => router.back()}
              className="flex items-center space-x-2 px-3 py-2 border-2 border-black bg-white hover:bg-black hover:text-white transition-all text-sm font-bold uppercase tracking-wider shadow-[2px_2px_0_0_#000] hover:shadow-none hover:translate-x-[1px] hover:translate-y-[1px]"
            >
              <ArrowLeft size={16} strokeWidth={3} />
              <span>Back</span>
            </button>

            <SagaWalkLogo className="w-8 h-8" />

            <div className="flex items-center space-x-2">
              <Shield size={16} strokeWidth={2.5} className="text-[#00D9FF]" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-black/50">Secured by Razorpay</span>
            </div>
          </div>
        </header>

        {/* Success Banner */}
        {paymentSuccess && (
          <div className="bg-[#00D9FF] border-b-3 border-black py-4">
            <div className="container mx-auto px-4 max-w-7xl flex items-center justify-center space-x-3">
              <div className="w-6 h-6 bg-white border-2 border-black flex items-center justify-center success-pulse">
                <Check size={14} strokeWidth={3} />
              </div>
              <span className="text-sm font-bold uppercase tracking-wider">
                {paymentSuccess} plan activated! Redirecting to app builder...
              </span>
            </div>
          </div>
        )}

        {/* Error Banner */}
        {paymentError && (
          <div className="bg-[#FF6B35] border-b-3 border-black py-4">
            <div className="container mx-auto px-4 max-w-7xl flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-wider text-white">{paymentError}</span>
              <button
                onClick={() => setPaymentError(null)}
                className="text-white hover:opacity-70 font-bold"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className="container mx-auto px-4 lg:px-8 max-w-7xl py-16 lg:py-24">
          {/* Title Section */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center px-4 py-2 bg-black text-white mb-6 shadow-[3px_3px_0_0_#FF6B35]">
              <span className="text-xs font-bold uppercase tracking-[0.2em]">Choose Your Plan</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-black tracking-tighter uppercase">
              Unlock <span className="text-[#FF6B35]">Full Power</span>
            </h1>
            <p className="text-base text-black/60 max-w-2xl mx-auto font-mono leading-relaxed">
              Select a plan to start building unlimited apps with SagaWalk AI.
              <br className="hidden md:block" />
              All plans include a 30-day subscription period.
            </p>
          </div>

          {/* Current Plan Indicator */}
          {subscription?.hasSubscription && (
            <div className="text-center mb-10">
              <div className="inline-flex items-center space-x-3 px-6 py-3 bg-white border-2 border-black shadow-[4px_4px_0_0_#00D9FF]">
                <div className="w-3 h-3 bg-[#00D9FF] rounded-none" />
                <span className="text-xs font-bold uppercase tracking-widest">
                  Current: {subscription.planName} Plan
                </span>
                {subscription.expiresAt && (
                  <span className="text-[10px] text-black/40">
                    (expires {new Date(subscription.expiresAt).toLocaleDateString()})
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 max-w-6xl mx-auto items-stretch">
            {plans.map((plan) => {
              const isPopular = plan.id === 'production';
              const isCurrentPlan = currentPlan === plan.id;
              const isFree = plan.priceINR === 0;
              const colors = PLAN_COLORS[plan.id] || PLAN_COLORS.prototype;

              return (
                <div
                  key={plan.id}
                  className={`plan-card relative flex flex-col bg-white border-3 border-black ${
                    isPopular
                      ? 'plan-card-popular shadow-[8px_8px_0_0_#000]'
                      : 'shadow-[4px_4px_0_0_rgba(0,0,0,0.15)]'
                  }`}
                >
                  {/* Popular Badge */}
                  {isPopular && (
                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
                      <span className="bg-[#FF6B35] border-2 border-black text-white px-5 py-1 text-[10px] font-bold uppercase tracking-[0.2em] shadow-[2px_2px_0_0_#000]">
                        Recommended
                      </span>
                    </div>
                  )}

                  {/* Colored Top Bar */}
                  <div className="h-2" style={{ backgroundColor: colors.bg === '#FAF8F3' ? '#000' : colors.bg }} />

                  <div className="p-8 flex flex-col flex-grow">
                    {/* Plan Header */}
                    <div className="text-center mb-8 pt-2">
                      <div className="inline-flex items-center justify-center w-14 h-14 border-2 border-black mb-4"
                        style={{ backgroundColor: colors.bg === '#FAF8F3' ? '#E0DDD5' : colors.bg }}
                      >
                        <span style={{ color: colors.accent }}>
                          {PLAN_ICONS[plan.id]}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-black uppercase tracking-[0.2em] mb-4">
                        {plan.name}
                      </h3>
                      <div className="flex items-baseline justify-center">
                        <span className="text-4xl font-bold text-black tracking-tighter">
                          {plan.priceDisplay}
                        </span>
                        {!isFree && (
                          <span className="text-black/40 ml-2 font-mono text-xs">/MO</span>
                        )}
                      </div>
                    </div>

                    {/* Features */}
                    <ul className="space-y-3 mb-8 flex-grow">
                      {plan.features.map((feature, index) => (
                        <li key={index} className="flex items-start">
                          <div className="mr-3 mt-0.5 flex-shrink-0 w-4 h-4 bg-black flex items-center justify-center text-white">
                            <Check className="w-3 h-3" strokeWidth={3} />
                          </div>
                          <span className="text-black text-sm font-mono leading-relaxed">{feature}</span>
                        </li>
                      ))}
                    </ul>

                    {/* CTA Button */}
                    <button
                      onClick={() => handlePayment(plan.id)}
                      disabled={paymentLoading !== null}
                      className={`pay-button w-full py-4 border-2 border-black font-bold uppercase tracking-[0.15em] text-sm mt-auto ${
                        isCurrentPlan
                          ? 'bg-black text-white hover:bg-[#333] hover:shadow-[4px_4px_0_0_#FF6B35] hover:translate-x-[-2px] hover:translate-y-[-2px]'
                          : isFree
                          ? 'bg-white text-black hover:bg-[#FAF8F3] hover:shadow-[4px_4px_0_0_#000] hover:translate-x-[-2px] hover:translate-y-[-2px]'
                          : isPopular
                          ? 'bg-[#00D9FF] text-black hover:bg-[#33E1FF] hover:shadow-[4px_4px_0_0_#000] hover:translate-x-[-2px] hover:translate-y-[-2px]'
                          : 'bg-[#FF6B35] text-white hover:bg-[#FF8F5C] hover:shadow-[4px_4px_0_0_#000] hover:translate-x-[-2px] hover:translate-y-[-2px]'
                      }`}
                    >
                      {paymentLoading === plan.id ? (
                        <span className="flex items-center justify-center space-x-2">
                          <Loader2 size={16} className="animate-spin" />
                          <span>Processing...</span>
                        </span>
                      ) : isCurrentPlan ? (
                        'Go to App Builder →'
                      ) : isFree ? (
                        'Start Free →'
                      ) : (
                        `Subscribe — ${plan.priceDisplay}`
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Security Footer */}
          <div className="mt-16 text-center">
            <div className="inline-flex flex-col items-center space-y-4">
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-2 text-black/40">
                  <Shield size={14} strokeWidth={2.5} />
                  <span className="text-[10px] font-bold uppercase tracking-widest">256-bit SSL</span>
                </div>
                <div className="w-px h-4 bg-black/10" />
                <div className="flex items-center space-x-2 text-black/40">
                  <Shield size={14} strokeWidth={2.5} />
                  <span className="text-[10px] font-bold uppercase tracking-widest">PCI DSS Compliant</span>
                </div>
                <div className="w-px h-4 bg-black/10" />
                <div className="flex items-center space-x-2 text-black/40">
                  <Shield size={14} strokeWidth={2.5} />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Razorpay Secured</span>
                </div>
              </div>
              <p className="text-[10px] text-black/30 font-mono max-w-md">
                Your payment information is encrypted and processed securely by Razorpay.
                SagaWalk never stores your card details.
              </p>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
