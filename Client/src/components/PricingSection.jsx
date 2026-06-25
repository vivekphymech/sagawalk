import React, { useState } from "react";
import { Check, Star, Zap, Package, Crown, ArrowRight, CheckCircle } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useSubscription } from "../context/SubscriptionContext";

// ================================
// PRICING CARD
// ================================
const PricingCard = ({
  plan,
  interval,
  isPopular = false,
  currentPlan,
  onSubscribe,
  isLoading,
  isLoggedIn,
}) => {
  const isFree = plan.id === "prototype";
  const isCurrentPlan = plan.id === currentPlan;
  const price = isFree
    ? "Free"
    : interval === "yearly"
    ? plan.displayPrice?.yearly
    : plan.displayPrice?.monthly;

  const planIcons = { prototype: Package, production: Zap, enterprise: Crown };
  const Icon = planIcons[plan.id] || Package;

  const accentColors = {
    prototype: { main: "#9ca3af", bg: "#f9fafb", text: "#6b7280" },
    production: { main: "#00D9FF", bg: "#e0faff", text: "#0369a1" },
    enterprise: { main: "#FF6B35", bg: "#fff0e8", text: "#c2410c" },
  };
  const accent = accentColors[plan.id] || accentColors.prototype;

  const handleClick = () => {
    if (isFree) return; // Free plan has no checkout
    if (!isLoggedIn) {
      window.location.href = "/login";
      return;
    }
    onSubscribe(plan.id, interval);
  };

  const buttonLabel = isCurrentPlan
    ? "Current Plan"
    : isFree
    ? "Get Started"
    : isLoggedIn
    ? isLoading
      ? "Opening..."
      : "Subscribe"
    : "Sign in to subscribe";

  return (
    <div
      className={`relative flex flex-col h-full rounded-2xl transition-all duration-300 overflow-hidden ${
        isPopular
          ? "shadow-2xl scale-105 z-10"
          : "shadow-lg hover:shadow-xl hover:-translate-y-1"
      }`}
      style={{
        background: "white",
        border: isCurrentPlan
          ? `2px solid ${accent.main}`
          : isPopular
          ? `2px solid ${accent.main}`
          : "2px solid #e5e7eb",
        boxShadow: isPopular
          ? `0 20px 60px ${accent.main}30, 0 0 0 4px ${accent.main}15`
          : undefined,
      }}
    >
      {/* Popular badge */}
      {isPopular && (
        <div
          className="text-center py-2 text-xs font-black uppercase tracking-widest"
          style={{ background: accent.main, color: plan.id === "production" ? "black" : "white" }}
        >
          ★ Most Popular
        </div>
      )}

      {/* Current plan badge */}
      {isCurrentPlan && !isPopular && (
        <div
          className="text-center py-2 text-xs font-black uppercase tracking-widest"
          style={{ background: accent.main, color: "white" }}
        >
          ✓ Your Plan
        </div>
      )}

      <div className="p-8 flex flex-col h-full">
        {/* Icon + Name */}
        <div className="flex items-center gap-3 mb-6">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center"
            style={{ background: accent.bg }}
          >
            <Icon className="w-5 h-5" style={{ color: accent.main }} />
          </div>
          <div>
            <h3 className="text-lg font-black text-black uppercase tracking-wider">
              {plan.name}
            </h3>
          </div>
        </div>

        {/* Price */}
        <div className="mb-6">
          <div className="flex items-end gap-2">
            <span className="text-5xl font-black text-black tracking-tighter">
              {isFree ? "Free" : price?.split("/")[0]}
            </span>
            {!isFree && (
              <span className="text-sm text-gray-400 font-mono mb-2">
                /{interval === "yearly" ? "yr" : "mo"}
              </span>
            )}
          </div>
          {!isFree && interval === "yearly" && (
            <span className="inline-block mt-1 text-xs font-bold px-2 py-0.5 rounded-full bg-green-100 text-green-600">
              Save 20% vs monthly
            </span>
          )}
        </div>

        {/* Features */}
        <ul className="space-y-3 mb-8 flex-grow">
          {plan.features?.map((feature, index) => (
            <li key={index} className="flex items-start gap-3">
              <div
                className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{ background: `${accent.main}20` }}
              >
                <Check className="w-3 h-3" style={{ color: accent.main }} strokeWidth={3} />
              </div>
              <span className="text-sm text-gray-600 font-medium">{feature}</span>
            </li>
          ))}
        </ul>

        {/* CTA Button */}
        <button
          onClick={handleClick}
          disabled={isCurrentPlan || isLoading}
          className="w-full py-4 rounded-xl font-black text-sm uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          style={
            isCurrentPlan
              ? { background: "#f3f4f6", color: "#9ca3af", cursor: "default" }
              : isPopular
              ? {
                  background: accent.main,
                  color: plan.id === "production" ? "black" : "white",
                  boxShadow: `0 4px 20px ${accent.main}50`,
                }
              : {
                  background: "black",
                  color: "white",
                }
          }
        >
          {buttonLabel}
          {!isCurrentPlan && !isFree && <ArrowRight className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
};

// ================================
// PRICING SECTION
// ================================
const PricingSection = () => {
  const [interval, setInterval] = useState("monthly");
  const { plans, startSubscription, isCheckoutLoading, currentPlan, isActive, user } =
    useSubscription();
  const navigate = useNavigate();

  const handleSubscribe = async (planId, billingInterval) => {
    try {
      await startSubscription(planId, billingInterval);
      navigate("/billing");
    } catch (err) {
      if (err.message !== "Payment cancelled") {
        console.error("[Pricing] Subscription error:", err.message);
      }
    }
  };

  // Fallback plans (shown before API loads)
  const displayPlans =
    plans.length > 0
      ? plans
      : [
          {
            id: "prototype",
            name: "Prototype",
            displayPrice: { monthly: "Free", yearly: "Free" },
            features: ["1 AI-generated app", "1 prompt (no follow-ups)", "Basic preview", "Community forums"],
          },
          {
            id: "production",
            name: "Production",
            displayPrice: { monthly: "₹1,000/mo", yearly: "₹9,600/yr" },
            features: ["Unlimited generation", "Full code export (React/Expo)", "Priority processing", "Custom component library", "1080p Preview"],
          },
          {
            id: "enterprise",
            name: "Enterprise",
            displayPrice: { monthly: "₹8,499/mo", yearly: "₹81,590/yr" },
            features: ["Everything in Production", "White-label solutions", "Dedicated support lane", "API Access", "Custom model fine-tuning"],
          },
        ];

  return (
    <section className="py-28 relative bg-[#FAF8F3] border-t-2 border-black" id="pricing">
      {/* Background decoration */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 50%, #00D9FF15 0%, transparent 50%), radial-gradient(circle at 80% 50%, #FF6B3515 0%, transparent 50%)",
        }}
      />

      <div className="relative z-10 container mx-auto px-4 lg:px-8 max-w-7xl">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-3 py-1.5 bg-black text-white rounded-full mb-6">
            <span className="text-xs font-bold uppercase tracking-widest">Pricing</span>
          </div>
          <h2 className="text-4xl md:text-6xl font-black mb-4 text-black tracking-tighter uppercase">
            Select Your <span className="text-[#00D9FF]">Loadout</span>
          </h2>
          <p className="text-lg text-black/50 max-w-xl mx-auto font-mono mb-10">
            Transparent pricing. Cancel anytime. No hidden fees.
          </p>

          {/* Monthly / Yearly Toggle */}
          <div className="inline-flex items-center bg-white border-2 border-black rounded-2xl p-1.5 shadow-lg">
            <button
              onClick={() => setInterval("monthly")}
              className="px-6 py-2.5 rounded-xl text-sm font-black uppercase tracking-wider transition-all duration-200"
              style={
                interval === "monthly"
                  ? { background: "black", color: "white" }
                  : { background: "transparent", color: "#9ca3af" }
              }
            >
              Monthly
            </button>
            <button
              onClick={() => setInterval("yearly")}
              className="px-6 py-2.5 rounded-xl text-sm font-black uppercase tracking-wider transition-all duration-200 flex items-center gap-2"
              style={
                interval === "yearly"
                  ? { background: "black", color: "white" }
                  : { background: "transparent", color: "#9ca3af" }
              }
            >
              Yearly
              <span
                className="text-[10px] font-black px-1.5 py-0.5 rounded-full"
                style={{
                  background: interval === "yearly" ? "#22c55e" : "#dcfce7",
                  color: interval === "yearly" ? "white" : "#16a34a",
                }}
              >
                –20%
              </span>
            </button>
          </div>
        </div>

        {/* Plan Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto items-start">
          {displayPlans.map((plan) => (
            <PricingCard
              key={plan.id}
              plan={plan}
              interval={interval}
              isPopular={plan.id === "production"}
              currentPlan={currentPlan}
              onSubscribe={handleSubscribe}
              isLoading={isCheckoutLoading}
              isLoggedIn={!!user}
            />
          ))}
        </div>

        {/* Guarantee row */}
        <div className="flex flex-wrap justify-center gap-6 mt-16">
          {[
            { icon: CheckCircle, text: "Cancel anytime, no questions asked" },
            { icon: Star, text: "Auto-renews monthly or yearly" },
            { icon: Zap, text: "Instant access on subscription" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.text} className="flex items-center gap-2 text-sm text-black/50 font-mono">
                <Icon className="w-4 h-4 text-[#00D9FF]" />
                {item.text}
              </div>
            );
          })}
        </div>

        {/* Already subscribed banner */}
        {isActive && currentPlan !== "prototype" && (
          <div className="mt-10 text-center">
            <Link
              to="/billing"
              className="inline-flex items-center gap-2 text-sm font-bold text-black border-b-2 border-black hover:text-[#00D9FF] hover:border-[#00D9FF] transition-colors pb-0.5"
            >
              Manage your subscription
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};

export default PricingSection;
