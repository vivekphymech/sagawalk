import React, { useState } from 'react';
import { ChevronDown, Github, Twitter, MessageCircle, ExternalLink, Smartphone, Zap, Brain, Code, Users, FileText, HelpCircle, AlertCircle, Clock } from 'lucide-react';

const SagawalkWebsite = () => {
  const [dropdownOpen, setDropdownOpen] = useState(null);

  const toggleDropdown = (dropdown) => {
    setDropdownOpen(dropdownOpen === dropdown ? null : dropdown);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center">
            <Smartphone className="w-4 h-4 text-white" />
          </div>
          <span className="text-xl font-semibold">Sagawalk</span>
        </div>

        <nav className="hidden md:flex items-center space-x-8">
          <div className="relative">
            <button 
              onClick={() => toggleDropdown('getting-started')}
              className="flex items-center space-x-1 text-gray-300 hover:text-white transition-colors"
            >
              <span>Getting Started</span>
              <ChevronDown className="w-4 h-4" />
            </button>
            {dropdownOpen === 'getting-started' && (
              <div className="absolute top-full left-0 mt-2 w-48 bg-gray-800 rounded-lg shadow-lg py-2">
                <a href="#" className="block px-4 py-2 text-gray-300 hover:text-white hover:bg-gray-700">Quick Start</a>
                <a href="#" className="block px-4 py-2 text-gray-300 hover:text-white hover:bg-gray-700">Tutorials</a>
                <a href="#" className="block px-4 py-2 text-gray-300 hover:text-white hover:bg-gray-700">Examples</a>
              </div>
            )}
          </div>

          <div className="relative">
            <button 
              onClick={() => toggleDropdown('resources')}
              className="flex items-center space-x-1 text-gray-300 hover:text-white transition-colors"
            >
              <span>Resources</span>
              <ChevronDown className="w-4 h-4" />
            </button>
            {dropdownOpen === 'resources' && (
              <div className="absolute top-full left-0 mt-2 w-48 bg-gray-800 rounded-lg shadow-lg py-2">
                <a href="#" className="block px-4 py-2 text-gray-300 hover:text-white hover:bg-gray-700">Documentation</a>
                <a href="#" className="block px-4 py-2 text-gray-300 hover:text-white hover:bg-gray-700">Templates</a>
                <a href="#" className="block px-4 py-2 text-gray-300 hover:text-white hover:bg-gray-700">Community</a>
              </div>
            )}
          </div>

          <a href="#" className="text-gray-300 hover:text-white transition-colors">Pricing</a>
        </nav>

        <div className="flex items-center space-x-4">
          <button className="p-2 rounded-lg hover:bg-gray-800 transition-colors">
            <div className="w-5 h-5 border-2 border-gray-400 rounded-full"></div>
          </button>
          <button className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
            <span>Get Started</span>
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Hero Section */}
      <main className="flex-1 flex items-center justify-center px-6 py-20">
        <div className="text-center max-w-4xl">
          <h1 className="text-6xl md:text-7xl lg:text-8xl font-light mb-8 leading-tight">
            welcome to
            <br />
            <span className="text-orange-500 italic">AI-powered</span> development
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-300 mb-4 max-w-2xl mx-auto">
            Create stunning mobile apps with just AI prompts.
          </p>
          <p className="text-lg text-gray-400 mb-12 max-w-2xl mx-auto">
            No coding required. Just describe your app, and watch it come to life.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
            <button className="bg-gray-700 hover:bg-gray-600 px-8 py-4 rounded-lg flex items-center space-x-2 transition-colors text-lg">
              <span>Start Building</span>
              <ExternalLink className="w-5 h-5" />
            </button>
            <button className="bg-gray-800 hover:bg-gray-700 px-8 py-4 rounded-lg flex items-center space-x-2 transition-colors text-lg">
              <span>Watch Demo</span>
              <span className="text-red-500">❤️</span>
            </button>
          </div>
        </div>
      </main>

      {/* Features Section */}
      <section className="px-6 py-20 bg-gray-800">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-light text-center mb-16">
            Why Choose <span className="text-orange-500">Sagawalk</span>?
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-8 bg-gray-900 rounded-lg">
              <Brain className="w-12 h-12 text-orange-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-4">AI-First Approach</h3>
              <p className="text-gray-400">Describe your app in natural language and watch our AI transform your ideas into reality.</p>
            </div>
            
            <div className="text-center p-8 bg-gray-900 rounded-lg">
              <Zap className="w-12 h-12 text-orange-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-4">Lightning Fast</h3>
              <p className="text-gray-400">Build complete mobile apps in minutes, not months. Deploy instantly to app stores.</p>
            </div>
            
            <div className="text-center p-8 bg-gray-900 rounded-lg">
              <Code className="w-12 h-12 text-orange-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-4">No Code Required</h3>
              <p className="text-gray-400">Perfect for entrepreneurs, designers, and anyone with great app ideas but no coding skills.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-200 text-gray-800 px-6 py-16">
        <div className="max-w-6xl mx-auto">
          <div className="mb-12">
            <h2 className="text-4xl font-light mb-4">Sagawalk</h2>
            <p className="text-lg text-gray-600 max-w-md">
              AI-powered mobile app creation platform. Transform your ideas into reality with just natural language prompts.
            </p>
            <button className="bg-gray-800 hover:bg-gray-700 text-white px-6 py-3 rounded-lg flex items-center space-x-2 mt-6 transition-colors">
              <span>Start Building</span>
              <ExternalLink className="w-4 h-4" />
            </button>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <h3 className="font-semibold mb-4">Follow Us</h3>
              <div className="flex space-x-4">
                <Github className="w-5 h-5 text-gray-600 hover:text-gray-800 cursor-pointer" />
                <Twitter className="w-5 h-5 text-gray-600 hover:text-gray-800 cursor-pointer" />
                <MessageCircle className="w-5 h-5 text-gray-600 hover:text-gray-800 cursor-pointer" />
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Get Started</h3>
              <ul className="space-y-2 text-gray-600">
                <li><a href="#" className="hover:text-gray-800">Documentation</a></li>
                <li><a href="#" className="hover:text-gray-800">Templates</a></li>
                <li><a href="#" className="hover:text-gray-800">Tutorials</a></li>
                <li><a href="#" className="hover:text-gray-800">AI Prompts</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Get Help</h3>
              <ul className="space-y-2 text-gray-600">
                <li><a href="#" className="hover:text-gray-800">Discord</a></li>
                <li><a href="#" className="hover:text-gray-800">Support Center</a></li>
                <li><a href="#" className="hover:text-gray-800">Report an Issue</a></li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">About Us</h3>
              <ul className="space-y-2 text-gray-600">
                <li><a href="#" className="hover:text-gray-800">Team</a></li>
                <li><a href="#" className="hover:text-gray-800">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-gray-800">Terms of Service</a></li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-gray-300">
            <p className="text-center text-gray-600">
              Made with <span className="text-red-500">❤️</span> by the{' '}
              <a href="#" className="text-orange-500 hover:text-orange-600">Sagawalk Team</a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default SagawalkWebsite;