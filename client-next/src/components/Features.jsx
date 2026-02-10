"use client";

import React, { useEffect, useRef } from "react";
import { Zap, Layout, Smartphone, Lock, Activity, Layers } from "lucide-react";

const FeatureCard = ({ icon: Icon, title, description, index, color }) => {
  const cardRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("animate-fade-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => {
      if (cardRef.current) {
        observer.unobserve(cardRef.current);
      }
    };
  }, []);

  return (
    <div
      ref={cardRef}
      className="relative p-8 bg-white border-2 border-black opacity-0 transition-all duration-300 hover:translate-y-[-4px] hover:shadow-[8px_8px_0_0_#000] group shadow-[4px_4px_0_0_#000]"
      style={{ animationDelay: `${0.1 * index}s`, borderRadius: 0 }}
    >
      {/* Accent Line */}
      <div className="absolute top-0 left-0 right-0 h-1" style={{ backgroundColor: color }}></div>

      {/* Icon */}
      <div
        className="w-12 h-12 border-2 border-black flex items-center justify-center mb-6"
        style={{ backgroundColor: color }}
      >
        <Icon className="w-6 h-6 text-black" strokeWidth={2.5} />
      </div>

      <h3 className="text-xl font-bold text-black uppercase tracking-wider mb-4">{title}</h3>
      <p className="text-black/70 text-sm leading-relaxed font-mono">{description}</p>

      {/* Decorative corner */}
      <div className="absolute bottom-2 right-2 w-3 h-3 border-r-2 border-b-2 border-black opacity-20"></div>
    </div>
  );
};

const Features = () => {
  const sectionRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const elements = entry.target.querySelectorAll(".fade-in-element");
            elements.forEach((el, index) => {
              setTimeout(() => {
                el.classList.add("animate-fade-in");
              }, index * 100);
            });
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      if (sectionRef.current) {
        observer.unobserve(sectionRef.current);
      }
    };
  }, []);

  const featuresList = [
    {
      icon: Zap,
      title: "Smart AI Builder",
      description: "Transform your ideas into pixel-perfect mobile websites using advanced AI that understands your vision and brand identity.",
      color: "#FF6B35"
    },
    {
      icon: Smartphone,
      title: "Mobile-First Design",
      description: "Every website is optimized for mobile devices from the ground up, ensuring perfect performance and user experience across all screen sizes.",
      color: "#00D9FF"
    },
    {
      icon: Activity,
      title: "Lightning Fast",
      description: "Deploy your mobile website in minutes with our optimized build process and global CDN for maximum performance worldwide.",
      color: "#FFD700"
    },
    {
      icon: Layout,
      title: "Pro Templates",
      description: "Access hundreds of professionally designed templates, all optimized for mobile and ready to customize with our AI-powered editor.",
      color: "#00D9FF"
    },
    {
      icon: Lock,
      title: "Secure & Reliable",
      description: "Enterprise-grade security with 99.9% uptime guarantee, SSL certificates, and automated backups to keep your website safe.",
      color: "#FF6B35"
    },
    {
      icon: Layers,
      title: "Deep Analytics",
      description: "Track your mobile website's performance with detailed analytics, user insights, and conversion optimization tools.",
      color: "#FFD700"
    }
  ];

  return (
    <section className="py-24 relative bg-[#FAF8F3] border-t-2 border-black" id="features" ref={sectionRef}>
      <div className="te-dot-matrix absolute inset-0 pointer-events-none"></div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 max-w-7xl">
        <div className="text-center mb-20">
          <div className="inline-flex items-center px-3 py-1 bg-black text-white mb-6 opacity-0 fade-in-element">
            <span className="text-xs font-bold uppercase tracking-widest">System Capabilities</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-6 opacity-0 fade-in-element text-black tracking-tighter uppercase">
            Powerful <span className="text-[#FF6B35]">Specs</span>
          </h2>
          <p className="text-lg text-black/60 max-w-2xl mx-auto opacity-0 fade-in-element font-mono">
            Engineered for precision, speed, and reliability.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuresList.map((feature, index) => (
            <FeatureCard
              key={index}
              {...feature}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
