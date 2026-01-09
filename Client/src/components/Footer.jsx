import React from "react";

const Footer = () => {
  return (
    <footer className="bg-black border-t border-gray-800/50 py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">S</span>
              </div>
              <span className="text-gray-200 font-medium text-lg">SagaWalk</span>
            </div>
            <p className="text-gray-400 max-w-md">
              Build stunning mobile websites with just AI prompts. The future of web development is here.
            </p>
          </div>
          
          <div>
            <h4 className="text-gray-200 font-medium mb-4">Product</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-gray-400 hover:text-orange-500 transition-colors">Features</a></li>
              <li><a href="#" className="text-gray-400 hover:text-orange-500 transition-colors">Templates</a></li>
              <li><a href="#" className="text-gray-400 hover:text-orange-500 transition-colors">Pricing</a></li>
              <li><a href="#" className="text-gray-400 hover:text-orange-500 transition-colors">Documentation</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-gray-200 font-medium mb-4">Support</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-gray-400 hover:text-orange-500 transition-colors">Help Center</a></li>
              <li><a href="#" className="text-gray-400 hover:text-orange-500 transition-colors">Community</a></li>
              <li><a href="#" className="text-gray-400 hover:text-orange-500 transition-colors">Contact</a></li>
              <li><a href="#" className="text-gray-400 hover:text-orange-500 transition-colors">Status</a></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-gray-800/50 pt-8 flex flex-col sm:flex-row justify-between items-center">
          <p className="text-gray-500 text-sm">
            © 2026 SagaWalk. All rights reserved.
          </p>
          <div className="flex space-x-6 mt-4 sm:mt-0">
            <a href="#" className="text-gray-500 hover:text-orange-500 transition-colors text-sm">Privacy</a>
            <a href="#" className="text-gray-500 hover:text-orange-500 transition-colors text-sm">Terms</a>
            <a href="#" className="text-gray-500 hover:text-orange-500 transition-colors text-sm">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
