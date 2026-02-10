"use client";

import React, { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import SagaWalkLogo from "./SagaWalkLogo";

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

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled
        ? "bg-[#FAF8F3]/90 backdrop-blur-md border-b-2 border-black py-3"
        : "bg-transparent border-b-2 border-transparent py-4"
        }`}
    >
      <div className="container flex items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#"
          className="flex items-center group decoration-0"
          onClick={(e) => {
            e.preventDefault();
            scrollToTop();
          }}
          aria-label="SagaWalk"
        >
          <SagaWalkLogo className="w-10 h-10" />
        </a>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-1">
          {['Features', 'Templates', 'Pricing', 'Project'].map((item) => (
            <a
              key={item}
              href={item === 'Project' ? '/project' : `#${item.toLowerCase()}`}
              className="px-4 py-2 text-black text-sm uppercase font-bold tracking-wide hover:bg-black hover:text-[#00D9FF] transition-colors border-2 border-transparent hover:border-black rounded-none"
            >
              {item}
            </a>
          ))}
        </nav>



        {/* Mobile menu button */}
        <button
          className="md:hidden text-black p-2 border-2 border-black bg-white focus:outline-none hover:bg-black hover:text-white transition-colors"
          onClick={toggleMenu}
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
        >
          {isMenuOpen ? <X size={24} strokeWidth={2.5} /> : <Menu size={24} strokeWidth={2.5} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      <div className={`fixed inset-0 z-40 bg-[#FAF8F3] flex flex-col pt-24 px-6 md:hidden transition-all duration-300 ease-in-out ${isMenuOpen ? "opacity-100 translate-x-0" : "opacity-0 translate-x-full pointer-events-none"
        }`}>
        <nav className="flex flex-col space-y-4 items-center mt-8">
          {['Features', 'Templates', 'Pricing'].map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase()}`}
              className="text-xl font-bold uppercase tracking-widest py-4 px-6 w-full text-center border-2 border-black bg-white hover:bg-black hover:text-[#00D9FF] shadow-[4px_4px_0_0_#000] active:shadow-none active:translate-x-[2px] active:translate-y-[2px] transition-all"
              onClick={() => {
                setIsMenuOpen(false);
                document.body.style.overflow = '';
              }}
            >
              {item}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
