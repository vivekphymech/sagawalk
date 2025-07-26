import React from "react";
import { Check } from "lucide-react";
import { Link } from "react-router-dom";

const PricingCard = ({ 
  title, 
  price, 
  period, 
  description, 
  features, 
  isPopular = false,
  buttonText = "Get Started"
}) => {
  return (
    <div className={`relative p-8 rounded-2xl border transition-all duration-300 hover:transform hover:scale-105 ${
      isPopular 
        ? 'bg-gradient-to-br from-orange-500/10 to-red-500/10 border-orange-500/30 shadow-elegant-hover' 
        : 'bg-gray-800/30 border-gray-700/50 hover:border-orange-500/30'
    }`}>
      {isPopular && (
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
          <span className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-4 py-1 rounded-full text-sm font-medium">
            Most Popular
          </span>
        </div>
      )}
      
      <div className="text-center mb-8">
        <h3 className="text-2xl font-semibold text-gray-200 mb-2">{title}</h3>
        <div className="mb-4">
          <span className="text-4xl font-bold text-gray-200">{price}</span>
          <span className="text-gray-400 ml-2">{period}</span>
        </div>
        <p className="text-gray-400">{description}</p>
      </div>
      
      <ul className="space-y-4 mb-8">
        {features.map((feature, index) => (
          <li key={index} className="flex items-start">
            <Check className="w-5 h-5 text-orange-500 mr-3 mt-0.5 flex-shrink-0" />
            <span className="text-gray-300">{feature}</span>
          </li>
        ))}
      </ul>
      
      <button className={`w-full py-3 px-6 rounded-full font-medium transition-all duration-300 ${
        isPopular
          ? 'bg-white text-gray-900 hover:bg-gray-100'
          : 'bg-transparent border border-gray-500/50 text-gray-200 hover:border-orange-500/50 hover:text-orange-500'
      }`}>
        {buttonText}
      </button>
    </div>
  );
};

const PricingSection = () => {
  return (
    <section className="py-20 relative bg-gray-900" id="pricing">
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-orange-500/20 rounded-full blur-3xl"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-red-500/15 rounded-full blur-3xl"></div>
      
      <div className="section-container relative z-10">
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-gray-800/50 border border-gray-700/50 backdrop-blur-sm mb-4">
            <span className="text-orange-500 text-sm font-medium">Pricing</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-light mb-6 text-gray-200">
            Choose Your <span className="text-orange-500 italic">Plan</span>
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto mb-8">
            Start building for free, upgrade when you need more power
          </p>
          <Link 
            to="/pricing" 
            className="inline-flex items-center text-orange-500 hover:text-orange-400 transition-colors"
          >
            View detailed pricing →
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <PricingCard
            title="Starter"
            price="Free"
            period=""
            description="Perfect for testing and small projects"
            features={[
              "3 AI-generated websites",
              "Basic mobile optimization",
              "Community support"
            ]}
            buttonText="Start Free"
          />
          
          <PricingCard
            title="Pro"
            price="$29"
            period="/month"
            description="For professionals and growing businesses"
            features={[
              "Unlimited AI websites",
              "Advanced mobile optimization",
              "Priority support",
              "Premium templates"
            ]}
            isPopular={true}
          />
          
          <PricingCard
            title="Enterprise"
            price="$99"
            period="/month"
            description="For teams and large organizations"
            features={[
              "Everything in Pro",
              "White-label solution",
              "Dedicated support",
              "Custom integrations"
            ]}
            buttonText="Contact Sales"
          />
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
