import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";


import { ArrowRight } from "lucide-react";

const Hero = () => {
  const containerRef = useRef(null);
  const [isMobile, setIsMobile] = useState(false);
  const navigate = useNavigate();

  const handlechange = () => {
    navigate('/Login')

  }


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
      className="min-h-screen flex items-center justify-center relative bg-gradient-to-br from-gray-900 via-gray-800 to-black overflow-hidden" 
      id="hero"
    >
      {/* Enhanced background gradient effects with reduced intensity */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-orange-500/25 rounded-full blur-3xl"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-red-500/20 rounded-full blur-3xl"></div>
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-orange-400/15 rounded-full blur-3xl"></div>
      
      <div className="container px-4 sm:px-6 lg:px-8 relative z-10" ref={containerRef}>
        <div className="text-center max-w-5xl mx-auto">
          <div 
            className="inline-flex items-center px-4 py-2 rounded-full bg-gray-800/50 border border-gray-700/50 backdrop-blur-sm mb-8 " 
            
          >
            <div className="w-2 h-2 bg-orange-500 rounded-full mr-3 "></div>
            <span className="text-gray-300 text-sm">AI-Powered Mobile Development</span>
          </div>
          
          <h1 
            className="text-4xl sm:text-6xl lg:text-7xl xl:text-6xl font-light leading-tight mb-8 " 
            
          >
            <span className="text-gray-200">Build Mobile Apps</span><br />
            <span className="text-gray-200">that </span>
            <span className="text-orange-500 font-medium italic">don't</span>
            <span className="text-orange-500 font-medium italic"> Look Shit</span>
          </h1>
          
          <p 
            style={{ animationDelay: "0.5s" }} 
            className="text-lg sm:text-xl lg:text-1xl text-gray-400 mb-12 max-w-3xl mx-auto leading-relaxed "
          >
            Build stunning mobile websites with just AI prompts.
          </p>
          
          <div 
            className="flex justify-center items-center" 
            style={{ animationDelay: "0.7s" }}
          >
            <button onClick={handlechange}
              className="flex items-center justify-center group bg-white hover:bg-gray-100 text-gray-900 hover:text-black font-medium px-8 py-4 rounded-full transition-all duration-300 transform hover:scale-105"
            >
              Start Building
              <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
