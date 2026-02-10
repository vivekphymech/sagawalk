"use client";

import React, { useState } from "react";
import { ArrowRight, Mail } from "lucide-react";

const Newsletter = () => {
  const [email, setEmail] = useState("");

  return (
    <section className="py-24 relative bg-black text-white border-t-2 border-black" id="get-access">
      {/* Decorative lines */}
      <div className="absolute top-10 left-0 w-full h-[1px] bg-white/10"></div>
      <div className="absolute bottom-10 left-0 w-full h-[1px] bg-white/10"></div>

      <div className="section-container relative z-10 container mx-auto px-4 max-w-4xl">
        <div className="text-center">
          <div className="w-16 h-16 bg-[#FF6B35] border-2 border-white mx-auto mb-8 flex items-center justify-center shadow-[4px_4px_0_0_#fff]">
            <Mail className="w-8 h-8 text-white" strokeWidth={2} />
          </div>

          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 uppercase tracking-tighter">
            Ready to <span className="text-[#FF6B35]">Build?</span>
          </h2>

          <p className="text-xl text-white/70 mb-12 max-w-2xl mx-auto font-mono">
            Join the beta program and start generating production-ready apps today.
          </p>

          <form className="flex flex-col sm:flex-row gap-0 max-w-lg mx-auto mb-12 relative group">
            {/* Hard shadow for the group */}
            <div className="absolute inset-0 bg-transparent sm:shadow-[8px_8px_0_0_#FF6B35] pointer-events-none transform translate-x-2 translate-y-2 hidden sm:block"></div>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ENTER EMAIL ADDRESS..."
              className="flex-1 px-6 py-4 bg-white text-black font-mono placeholder-black/40 focus:outline-none border-2 border-black border-r-2 sm:border-r-0 rounded-none z-10 uppercase text-sm"
              required
            />
            <button
              type="submit"
              className="px-8 py-4 bg-[#00D9FF] text-black font-bold uppercase tracking-wider hover:bg-[#33E1FF] transition-colors border-2 border-black z-10 flex items-center justify-center group-hover:bg-[#FFD700]"
            >
              Initialize
              <ArrowRight className="ml-2 w-4 h-4" />
            </button>
          </form>


        </div>
      </div>
    </section>
  );
};

export default Newsletter;
