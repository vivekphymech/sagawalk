import React, { useEffect, useRef } from "react";

const FeatureCard = ({ icon, title, description, index, gradient, illustration }) => {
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
      className={`relative p-8 rounded-3xl bg-gray-800/40 border border-gray-700/30 backdrop-blur-sm opacity-0 transition-all duration-500 hover:bg-gray-800/60 hover:border-orange-500/20 hover:translate-y-[-8px] overflow-hidden group`}
      style={{ animationDelay: `${0.1 * index}s` }}
    >
      {/* Background gradient */}
      <div className={`absolute inset-0 ${gradient} opacity-10 group-hover:opacity-20 transition-opacity duration-500`}></div>
      
      {/* Illustration container */}
      <div className="relative mb-6 h-32 flex items-center justify-center">
        {illustration}
      </div>
      
      <div className="relative z-10">
        <div className="flex items-center mb-4">
          <div className="rounded-full bg-gradient-to-br from-orange-500 to-red-500 w-12 h-12 flex items-center justify-center text-white mr-4">
            {icon}
          </div>
          <h3 className="text-xl font-semibold text-gray-200">{title}</h3>
        </div>
        <p className="text-gray-400 leading-relaxed">{description}</p>
      </div>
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
  
  return (
    <section className="py-20 relative bg-gray-900" id="features" ref={sectionRef}>
      <div className="absolute top-0 left-1/4 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl"></div>
      <div className="section-container relative z-10">
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-gray-800/50 border border-gray-700/50 backdrop-blur-sm mb-4 opacity-0 fade-in-element">
            <span className="text-orange-500 text-sm font-medium">Features</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-light mb-4 opacity-0 fade-in-element text-gray-200">
            Powerful AI-Driven <br className="hidden sm:block" />
            <span className="text-orange-500 italic">Development</span>
          </h2>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto opacity-0 fade-in-element">
            Experience the future of web development with our intelligent tools
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
          <FeatureCard
            icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><path d="M12 2a10 10 0 1 0 10 10 4 4 0 1 1-4-4"></path><path d="M12 8a4 4 0 1 0 4 4"></path><circle cx="12" cy="12" r="1"></circle></svg>}
            title="Smart AI Builder"
            description="Transform your ideas into pixel-perfect mobile websites using advanced AI that understands your vision and brand identity."
            gradient="bg-gradient-to-br from-purple-500 to-pink-500"
            illustration={
              <div className="relative w-24 h-24 mx-auto">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/30 to-pink-500/30 rounded-2xl transform rotate-12 animate-pulse-slow"></div>
                <div className="absolute inset-2 bg-gradient-to-br from-purple-600/50 to-pink-600/50 rounded-xl transform -rotate-6"></div>
                <div className="absolute inset-4 bg-white/90 rounded-lg flex items-center justify-center">
                  <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse"></div>
                </div>
              </div>
            }
            index={0}
          />
          
          <FeatureCard
            icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><rect width="7" height="13" x="3" y="3" rx="1"></rect><path d="m22 2-1 2-8.5 8.5a.5.5 0 0 0 0 .707l.5.5a.5.5 0 0 0 .707 0L22 5l-1-3Z"></path><path d="M13.5 10.5 17 7"></path></svg>}
            title="Mobile-First Design"
            description="Every website is optimized for mobile devices from the ground up, ensuring perfect performance and user experience across all screen sizes."
            gradient="bg-gradient-to-br from-blue-500 to-cyan-500"
            illustration={
              <div className="relative w-20 h-28 mx-auto">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/40 to-cyan-500/40 rounded-2xl transform rotate-3"></div>
                <div className="absolute inset-1 bg-gray-900 rounded-xl border border-blue-500/30">
                  <div className="absolute top-2 left-1/2 transform -translate-x-1/2 w-8 h-1 bg-blue-500/50 rounded-full"></div>
                  <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 w-6 h-6 border-2 border-blue-500/50 rounded-full"></div>
                </div>
              </div>
            }
            index={1}
          />
          
          <FeatureCard
            icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z"></path></svg>}
            title="Lightning Fast"
            description="Deploy your mobile website in minutes with our optimized build process and global CDN for maximum performance worldwide."
            gradient="bg-gradient-to-br from-yellow-500 to-orange-500"
            illustration={
              <div className="relative w-24 h-24 mx-auto">
                <div className="absolute top-4 left-4 w-4 h-8 bg-gradient-to-b from-yellow-400 to-orange-500 transform skew-x-12 animate-pulse"></div>
                <div className="absolute top-2 left-8 w-3 h-10 bg-gradient-to-b from-yellow-300 to-orange-400 transform skew-x-12 animation-delay-200"></div>
                <div className="absolute top-6 left-12 w-2 h-6 bg-gradient-to-b from-yellow-500 to-red-500 transform skew-x-12 animation-delay-400"></div>
              </div>
            }
            index={2}
          />
          
          <FeatureCard
            icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><path d="M16 6H3v11a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1h-2"></path><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"></path></svg>}
            title="Professional Templates"
            description="Access hundreds of professionally designed templates, all optimized for mobile and ready to customize with our AI-powered editor."
            gradient="bg-gradient-to-br from-green-500 to-emerald-500"
            illustration={
              <div className="relative w-24 h-20 mx-auto">
                <div className="absolute inset-0 bg-gradient-to-br from-green-500/30 to-emerald-500/30 rounded-lg transform -rotate-3"></div>
                <div className="absolute inset-1 bg-gradient-to-br from-green-600/40 to-emerald-600/40 rounded-md transform rotate-2"></div>
                <div className="absolute inset-2 bg-gradient-to-br from-green-700/50 to-emerald-700/50 rounded transform -rotate-1"></div>
                <div className="absolute inset-3 bg-white/90 rounded flex items-center justify-center">
                  <div className="grid grid-cols-2 gap-1">
                    <div className="w-2 h-1 bg-green-500 rounded"></div>
                    <div className="w-2 h-1 bg-emerald-500 rounded"></div>
                    <div className="w-2 h-1 bg-green-600 rounded"></div>
                    <div className="w-2 h-1 bg-emerald-600 rounded"></div>
                  </div>
                </div>
              </div>
            }
            index={3}
          />
          
          <FeatureCard
            icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"></path></svg>}
            title="Secure & Reliable"
            description="Enterprise-grade security with 99.9% uptime guarantee, SSL certificates, and automated backups to keep your website safe."
            gradient="bg-gradient-to-br from-indigo-500 to-purple-500"
            illustration={
              <div className="relative w-20 h-24 mx-auto">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/30 to-purple-500/30 rounded-t-full transform scale-110"></div>
                <div className="absolute inset-2 bg-gradient-to-br from-indigo-600/50 to-purple-600/50 rounded-t-full"></div>
                <div className="absolute top-8 left-1/2 transform -translate-x-1/2 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center">
                  <div className="w-3 h-3 bg-indigo-500 rounded-full animate-pulse"></div>
                </div>
              </div>
            }
            index={4}
          />
          
          <FeatureCard
            icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path></svg>}
            title="Advanced Analytics"
            description="Track your mobile website's performance with detailed analytics, user insights, and conversion optimization tools."
            gradient="bg-gradient-to-br from-pink-500 to-rose-500"
            illustration={
              <div className="relative w-24 h-20 mx-auto">
                <div className="absolute bottom-0 left-2 w-3 h-8 bg-gradient-to-t from-pink-500 to-pink-300 rounded-t"></div>
                <div className="absolute bottom-0 left-6 w-3 h-12 bg-gradient-to-t from-rose-500 to-rose-300 rounded-t"></div>
                <div className="absolute bottom-0 left-10 w-3 h-6 bg-gradient-to-t from-pink-600 to-pink-400 rounded-t"></div>
                <div className="absolute bottom-0 left-14 w-3 h-10 bg-gradient-to-t from-rose-600 to-rose-400 rounded-t"></div>
                <div className="absolute bottom-0 left-18 w-3 h-4 bg-gradient-to-t from-pink-700 to-pink-500 rounded-t"></div>
              </div>
            }
            index={5}
          />
        </div>
      </div>
    </section>
  );
};

export default Features;
