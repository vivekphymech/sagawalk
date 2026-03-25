import React from "react";
import { Check, Star } from "lucide-react";
import Link from "next/link";

const PricingCard = ({
  title,
  price,
  period,
  description,
  features,
  isPopular = false,
  buttonText = "Get Started",
  accentColor = "#000",
  href = "/pricing"
}) => {
  return (
    <div className={`relative p-8 bg-white border-2 border-black transition-all duration-300 hover:translate-y-[-4px] hover:shadow-[8px_8px_0_0_#000] flex flex-col h-full ${isPopular ? 'shadow-[8px_8px_0_0_#000]' : 'shadow-[4px_4px_0_0_#000]'
      }`}>
      {isPopular && (
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 w-full text-center">
          <span className="bg-[#FF6B35] border-2 border-black text-white px-4 py-1 text-xs font-bold uppercase tracking-widest shadow-[2px_2px_0_0_#000]">
            Recommended
          </span>
        </div>
      )}

      <div className="text-center mb-8 pt-4">
        <h3 className="text-lg font-bold text-black uppercase tracking-widest mb-4 border-b-2 border-black pb-2 inline-block">{title}</h3>
        <div className="mb-4 flex items-center justify-center">
          <span className="text-4xl font-bold text-black tracking-tighter">{price}</span>
          {period && <span className="text-black/50 ml-2 font-mono text-xs">{period}</span>}
        </div>
        <p className="text-black/60 text-sm font-mono min-h-[40px]">{description}</p>
      </div>

      <ul className="space-y-4 mb-8 flex-grow">
        {features.map((feature, index) => (
          <li key={index} className="flex items-start">
            <div className="mr-3 mt-0.5 flex-shrink-0 w-4 h-4 bg-black flex items-center justify-center text-white">
              <Check className="w-3 h-3" strokeWidth={3} />
            </div>
            <span className="text-black text-sm font-mono">{feature}</span>
          </li>
        ))}
      </ul>

      <Link
        href={href}
        className={`w-full py-4 border-2 border-black font-bold uppercase tracking-widest text-sm transition-all duration-200 mt-auto text-center block ${isPopular
          ? 'bg-[#00D9FF] text-black hover:bg-[#33E1FF] hover:shadow-[4px_4px_0_0_#000] hover:translate-x-[-2px] hover:translate-y-[-2px]'
          : 'bg-white text-black hover:bg-gray-100 hover:shadow-[4px_4px_0_0_#000] hover:translate-x-[-2px] hover:translate-y-[-2px]'
          }`}
      >
        {buttonText}
      </Link>
    </div>
  );
};

const PricingSection = () => {
  return (
    <section className="py-24 relative bg-[#FAF8F3] border-t-2 border-black" id="pricing">
      {/* Decorative Grid */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTAgNDBMNDAgMEgwVjQwWiIgZmlsbD0iIzAwMCIgZmlsbC1vcGFjaXR5PSIwLjA1Ii8+PC9zdmc+')] opacity-50"></div>

      <div className="section-container relative z-10 container mx-auto px-4 lg:px-8 max-w-7xl">
        <div className="text-center mb-20">
          <div className="inline-flex items-center px-3 py-1 bg-black text-white mb-6">
            <span className="text-xs font-bold uppercase tracking-widest">Pricing Modules</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-black tracking-tighter uppercase">
            Select Your <span className="text-[#00D9FF]">Loadout</span>
          </h2>
          <p className="text-lg text-black/60 max-w-2xl mx-auto font-mono mb-8">
            Transparent pricing. No hidden fees. Cancel anytime.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto items-stretch">
          <PricingCard
            title="Prototype"
            price="Free"
            period=""
            description="Essential tools for hobbyists"
            features={[
              "1 AI-generated app",
              "1 prompt (no follow-ups)",
              "Basic preview",
              "Community forums"
            ]}
            buttonText="Initialize"
            href="/login"
          />

          <PricingCard
            title="Production"
            price="₹2,499"
            period="/MO"
            description="Power user toolset"
            features={[
              "Unlimited generation",
              "Full code export (React/Expo)",
              "Priority processing queue",
              "Custom component library",
              "1080p Preview"
            ]}
            isPopular={true}
            buttonText="Upgrade Now"
            accentColor="#00D9FF"
            href="/pricing"
          />

          <PricingCard
            title="Enterprise"
            price="₹8,499"
            period="/MO"
            description="Maximum scale operations"
            features={[
              "Everything in Production",
              "White-label solutions",
              "Dedicated support lane",
              "API Access",
              "Custom model fine-tuning"
            ]}
            buttonText="Get Enterprise"
            href="/pricing"
          />
        </div>

        <div className="text-center mt-12">
          <Link
            href="/pricing"
            className="inline-flex items-center text-black font-bold uppercase tracking-wider hover:text-[#FF6B35] border-b-2 border-black hover:border-[#FF6B35] transition-colors pb-1 text-sm group"
          >
            Compare full specifications
            <span className="ml-2 transform group-hover:translate-x-1 transition-transform">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
