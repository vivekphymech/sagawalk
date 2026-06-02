"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Sparkles, Terminal, Loader2 } from "lucide-react";
import { checkSessionState } from "@/services/sessionService";

const Hero = () => {
  const containerRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);
  const router = useRouter();

  // Session-aware routing state
  const [sessionChecked, setSessionChecked] = useState(false);
  const [smartRoute, setSmartRoute] = useState('/login'); // fail-closed default
  const [isNavigating, setIsNavigating] = useState(false);

  // Check session state on mount for smart routing
  useEffect(() => {
    let cancelled = false;

    const checkSession = async () => {
      try {
        const session = await checkSessionState();
        if (cancelled) return;

        if (session.authenticated && session.hasSubscription) {
          setSmartRoute('/appbuilder');
        } else if (session.authenticated) {
          setSmartRoute('/pricing');
        } else {
          setSmartRoute('/login');
        }
      } catch (err) {
        // Fail-closed: default to /login
        console.error('[Hero] Session check error:', err);
      } finally {
        if (!cancelled) setSessionChecked(true);
      }
    };

    checkSession();
    return () => { cancelled = true; };
  }, []);

  const handlechange = () => {
    setIsNavigating(true);
    router.push(smartRoute);
  };

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return (
    <section
      className="min-h-screen flex items-center justify-center relative te-grid-bg overflow-hidden pt-20"
      id="hero"
    >
      {/* TE Background Elements */}
      <div className="absolute top-20 left-10 w-32 h-32 border-l-2 border-t-2 border-black opacity-20 hidden lg:block"></div>
      <div className="absolute bottom-20 right-10 w-32 h-32 border-r-2 border-b-2 border-black opacity-20 hidden lg:block"></div>

      {/* Decorative Plus Signs */}
      <div className="absolute top-1/4 right-[15%] text-4xl font-black text-black/10 select-none">+</div>
      <div className="absolute bottom-1/3 left-[10%] text-4xl font-black text-black/10 select-none">+</div>

      <div className="container px-4 sm:px-6 lg:px-8 relative z-10" ref={containerRef}>
        <div className="text-center max-w-5xl mx-auto">


          {/* Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold leading-tight mb-8 text-black tracking-tighter">
            <span className="block mb-2">BUILD MOBILE APPS</span>
            <span className="block">THAT <span className="bg-[#FF6B35] text-white px-2 italic">DON'T</span></span>
            <span className="block text-[#FF6B35] underline decoration-4 decoration-black underline-offset-4">LOOK SHIT.</span>
          </h1>

          {/* Subheading */}
          <p
            className="text-lg sm:text-xl text-black/70 mb-12 max-w-2xl mx-auto leading-relaxed font-mono border-l-4 border-[#00D9FF] pl-6 text-left md:text-center md:border-l-0 md:pl-0"
          >
            Stop wrestling with complex frameworks. Describe your dream app, and watch our AI execute it with pixel-perfect precision.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row justify-center items-center gap-6">
            <button
              onClick={handlechange}
              disabled={isNavigating}
              className="flex items-center justify-center bg-black text-white hover:bg-[#333] border-2 border-black font-bold uppercase tracking-wider px-8 py-4 shadow-[6px_6px_0_0_#FF6B35] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[3px_3px_0_0_#FF6B35] transition-all w-full sm:w-auto text-sm sm:text-base group disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isNavigating ? (
                <>
                  <Loader2 className="mr-3 w-5 h-5 animate-spin" strokeWidth={2.5} />
                  Loading...
                </>
              ) : (
                <>
                  Start Building
                  <ArrowRight className="ml-3 w-5 h-5 group-hover:translate-x-1 transition-transform" strokeWidth={2.5} />
                </>
              )}
            </button>

            <button className="flex items-center justify-center bg-white text-black hover:bg-[#FAF8F3] border-2 border-black font-bold uppercase tracking-wider px-8 py-4 shadow-[6px_6px_0_0_#000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[3px_3px_0_0_#000] transition-all w-full sm:w-auto text-sm sm:text-base">
              <Terminal className="mr-3 w-5 h-5" strokeWidth={2.5} />
              View Demo
            </button>
          </div>


        </div>
      </div>
    </section>
  );
};

export default Hero;
