import React, { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
    document.body.style.overflow = !isMenuOpen ? 'hidden' : '';
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
    
    if (isMenuOpen) {
      setIsMenuOpen(false);
      document.body.style.overflow = '';
    }
  };

  // Simple className concatenation function to replace cn
  const classNames = (...classes) => {
    return classes.filter(Boolean).join(' ');
  };

  return (
    <header
      className={classNames(
        "fixed top-0 left-0 right-0 z-50 py-4 transition-all duration-300",
        isScrolled 
          ? "bg-gray-900/80 backdrop-blur-md border-b border-gray-800/50" 
          : "bg-transparent"
      )}
    >
      <div className="container flex items-center justify-between px-4 sm:px-6 lg:px-8">
        <a 
          href="#" 
          className="flex items-center space-x-2"
          onClick={(e) => {
            e.preventDefault();
            scrollToTop();
          }}
          aria-label="SagaWalk"
        >
          
          <span className="text-gray-200 font-medium text-lg">SagaWalk</span>
        </a>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex space-x-8">
          <a 
            href="#" 
            className="text-gray-300 hover:text-orange-500 transition-colors duration-300"
            onClick={(e) => {
              e.preventDefault();
              scrollToTop();
            }}
          >
            Getting Started
          </a>
          <a href="#features" className="text-gray-300 hover:text-orange-500 transition-colors duration-300">Features</a>
          <a href="#templates" className="text-gray-300 hover:text-orange-500 transition-colors duration-300">Templates</a>
          <a href="#pricing" className="text-gray-300 hover:text-orange-500 transition-colors duration-300">Pricing</a>
          <a href="/project" className="text-gray-300 hover:text-orange-500 transition-colors duration-300">Project</a>
        </nav>

        {/* Theme toggle and Download button */}
        <div className="hidden md:flex items-center space-x-4">
          <button className="w-8 h-8 rounded-full bg-gray-800/50 border border-gray-700/50 flex items-center justify-center text-gray-400 hover:text-gray-200 transition-colors">
            ☀️
          </button>
          <button className="bg-gray-200 hover:bg-white text-gray-900 font-medium px-6 py-2 rounded-full transition-all duration-300 transform hover:scale-105">
            Download →
          </button>
        </div>

        {/* Mobile menu button */}
        <button 
          className="md:hidden text-gray-300 p-3 focus:outline-none" 
          onClick={toggleMenu}
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      <div className={classNames(
        "fixed inset-0 z-40 bg-gray-900 flex flex-col pt-20 px-6 md:hidden transition-all duration-300 ease-in-out",
        isMenuOpen ? "opacity-100 translate-x-0" : "opacity-0 translate-x-full pointer-events-none"
      )}>
        <nav className="flex flex-col space-y-8 items-center mt-8">
          <a 
            href="#" 
            className="text-xl font-medium py-3 px-6 w-full text-center rounded-lg hover:bg-gray-800 text-gray-300" 
            onClick={(e) => {
              e.preventDefault();
              scrollToTop();
              setIsMenuOpen(false);
              document.body.style.overflow = '';
            }}
          >
            Getting Started
          </a>
          <a 
            href="#features" 
            className="text-xl font-medium py-3 px-6 w-full text-center rounded-lg hover:bg-gray-800 text-gray-300" 
            onClick={() => {
              setIsMenuOpen(false);
              document.body.style.overflow = '';
            }}
          >
            Features
          </a>
          <a 
            href="#templates" 
            className="text-xl font-medium py-3 px-6 w-full text-center rounded-lg hover:bg-gray-800 text-gray-300" 
            onClick={() => {
              setIsMenuOpen(false);
              document.body.style.overflow = '';
            }}
          >
            Templates
          </a>
          <a 
            href="#pricing" 
            className="text-xl font-medium py-3 px-6 w-full text-center rounded-lg hover:bg-gray-800 text-gray-300" 
            onClick={() => {
              setIsMenuOpen(false);
              document.body.style.overflow = '';
            }}
          >
            Pricing
          </a>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
