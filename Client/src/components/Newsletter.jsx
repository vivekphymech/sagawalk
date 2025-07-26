import React, { useState } from "react";
import { ArrowRight } from "lucide-react";

const Newsletter = () => {
  const [email, setEmail] = useState("");

  

  return (
    <section className="py-20 relative bg-gradient-to-br from-gray-900 via-gray-800 to-black" id="get-access">
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-orange-500/20 rounded-full blur-3xl"></div>
      <div className="section-container relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-gray-800/50 border border-gray-700/50 backdrop-blur-sm mb-6">
            <div className="w-2 h-2 bg-orange-500 rounded-full mr-3 animate-pulse"></div>
            <span className="text-gray-300 text-sm">Beta is now available!</span>
          </div>
          
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-light text-gray-200 mb-6">
            Ready to build your <br />
            <span className="text-orange-500 italic">mobile empire</span>?
          </h2>
          
          <p className="text-xl text-gray-400 mb-12 max-w-2xl mx-auto">
            Join thousands of creators who are already building stunning mobile websites with SagaWalk's AI technology.
          </p>
          
          <form  className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto mb-8">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="flex-1 px-6 py-4 rounded-full bg-gray-800/50 border border-gray-700/50 text-gray-200 placeholder-gray-500 focus:outline-none focus:border-orange-500/50 backdrop-blur-sm"
              required
            />
            <button
              type="submit"
              className="flex items-center justify-center group bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-medium px-8 py-4 rounded-full transition-all duration-300 transform hover:scale-105"
            >
              Get Started
              <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
          </form>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button className="flex items-center justify-center group bg-gray-800/50 hover:bg-gray-700/50 text-gray-300 hover:text-white font-medium px-8 py-4 rounded-full border border-gray-600/50 hover:border-gray-500/50 transition-all duration-300">
              <span className="mr-2">❤️</span>
              Support Us
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Newsletter;
