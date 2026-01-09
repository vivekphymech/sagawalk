import React from "react";
import SagaWalkLogo from "./SagaWalkLogo";

const Footer = () => {
  return (
    <footer className="bg-white border-t-2 border-black py-16 te-grid-bg relative">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-20">
          {/* Brand Column - Wider */}
          <div className="md:col-span-5 flex flex-col items-start text-left">
            <div className="mb-8 block">
              <SagaWalkLogo className="w-10 h-10" textSize="text-2xl" />
            </div>
            <p className="text-black/70 font-mono text-sm leading-relaxed mb-8 max-w-sm pl-1">
              AI-driven mobile development platform.
              <br />
              Generated 20,482 lines of code today.
            </p>

          </div>

          {/* Spacing Column */}
          <div className="hidden md:block md:col-span-2"></div>

          {/* Links Columns */}
          <div className="md:col-span-2">
            <h4 className="text-black font-bold uppercase tracking-widest text-sm mb-6 border-b-2 border-black pb-2 inline-block">Product</h4>
            <ul className="space-y-4 font-mono text-sm">
              <li><a href="#" className="text-black/60 hover:text-black hover:underline decoration-2 underline-offset-4 decoration-[#FF6B35] transition-all">Features</a></li>
              <li><a href="#" className="text-black/60 hover:text-black hover:underline decoration-2 underline-offset-4 decoration-[#FF6B35] transition-all">Templates</a></li>
              <li><a href="#" className="text-black/60 hover:text-black hover:underline decoration-2 underline-offset-4 decoration-[#FF6B35] transition-all">Pricing</a></li>
              <li><a href="#" className="text-black/60 hover:text-black hover:underline decoration-2 underline-offset-4 decoration-[#FF6B35] transition-all">Changelog</a></li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-black font-bold uppercase tracking-widest text-sm mb-6 border-b-2 border-black pb-2 inline-block">System</h4>
            <ul className="space-y-4 font-mono text-sm">
              <li><a href="#" className="text-black/60 hover:text-black hover:underline decoration-2 underline-offset-4 decoration-[#00D9FF] transition-all">Documentation</a></li>
              <li><a href="#" className="text-black/60 hover:text-black hover:underline decoration-2 underline-offset-4 decoration-[#00D9FF] transition-all">API Status</a></li>
              <li><a href="#" className="text-black/60 hover:text-black hover:underline decoration-2 underline-offset-4 decoration-[#00D9FF] transition-all">Security</a></li>
              <li><a href="#" className="text-black/60 hover:text-black hover:underline decoration-2 underline-offset-4 decoration-[#00D9FF] transition-all">Legal</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t-2 border-black pt-8 flex flex-col sm:flex-row justify-between items-center font-mono text-xs text-black/40 uppercase tracking-wider">
          <p>
            © 2026 SagaWalk INC.
          </p>
          <div className="flex space-x-6 mt-4 sm:mt-0">
            <a href="#" className="hover:text-black transition-colors">Privacy Protocol</a>
            <span className="text-black/20">|</span>
            <a href="#" className="hover:text-black transition-colors">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
