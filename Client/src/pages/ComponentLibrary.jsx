import React, { useState, useCallback } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers, Grid, Square, Lock, Check, Sparkles, ShoppingCart, ArrowLeft } from 'lucide-react';
import ComponentShowcase from '../components/ComponentShowcase';
import CartSidebar from '../components/CartSidebar';
import { projectService } from '../services/projectService';

const categories = {
  buttons: { title: 'Buttons', icon: <Square size={16} strokeWidth={2.5} /> },
  cards: { title: 'Cards', icon: <Layers size={16} strokeWidth={2.5} /> },
  tabbar: { title: 'Tab Bars', icon: <Grid size={16} strokeWidth={2.5} /> },
  auth: { title: 'Auth', icon: <Lock size={16} strokeWidth={2.5} /> },
};

const categoryKeys = Object.keys(categories);

// Toast notification component - TE Style
const Toast = ({ message, componentName, isVisible, onHide }) => (
  <AnimatePresence>
    {isVisible && (
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.9 }}
        transition={{ type: "spring", stiffness: 400, damping: 25 }}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100]"
      >
        <div className="te-pixel-border bg-[#00D9FF] flex items-center gap-3 px-5 py-3">
          {/* Success icon */}
          <div className="w-6 h-6 bg-white border-2 border-black flex items-center justify-center">
            <Check className="w-3 h-3 text-black" strokeWidth={3} />
          </div>

          <div className="flex flex-col">
            <span className="text-black font-bold text-xs uppercase tracking-wider">{componentName}</span>
            <span className="text-black/60 text-[10px] uppercase">{message}</span>
          </div>

          {/* Animated sparkle */}
          <motion.div
            animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.2, 1] }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Sparkles className="w-4 h-4 text-[#FF6B35]" />
          </motion.div>
        </div>
      </motion.div>
    )}
  </AnimatePresence>
);

export default function ComponentLibraryUI() {
  const { currentConversationId, cart: contextCart, setCart: setContextCart, showCart, setShowCart, handleRemoveFromCart } = useOutletContext();
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState(categoryKeys[0]);

  // Toast state
  const [toast, setToast] = useState({ isVisible: false, componentName: '' });

  // Animation trigger for cart button
  const [cartBounce, setCartBounce] = useState(false);

  // Show toast notification instead of opening cart
  const showToast = useCallback((componentName) => {
    setToast({ isVisible: true, componentName });

    // Auto-hide after 2.5 seconds
    setTimeout(() => {
      setToast({ isVisible: false, componentName: '' });
    }, 2500);
  }, []);

  const handleAddToCart = useCallback((componentName) => {
    if (currentConversationId) {
      const updatedProject = projectService.getProject(currentConversationId);
      setContextCart(updatedProject);

      // Show toast instead of opening cart
      showToast(componentName || 'Component');

      // Trigger cart button animation
      setCartBounce(true);
      setTimeout(() => setCartBounce(false), 600);
    }
  }, [currentConversationId, showToast, setContextCart]);

  return (
    <div className="absolute inset-0 flex flex-col bg-[#FAF8F3] overflow-hidden z-20">
      {/* TE CUSTOM STYLES */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Mono:wght@300;400;500&display=swap');
        
        * {
          font-family: 'DM Mono', 'Space Mono', monospace !important;
        }
        
        .te-grid-bg {
          background-image: 
            linear-gradient(to right, rgba(224, 221, 213, 0.6) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(224, 221, 213, 0.6) 1px, transparent 1px);
          background-size: 20px 20px;
        }
        
        .te-pixel-border {
          border: 3px solid #000;
          box-shadow: 
            3px 3px 0 0 #000,
            6px 6px 0 0 rgba(0,0,0,0.1);
        }
        
        .te-button {
          position: relative;
          border: 2px solid #000;
          background: #FAF8F3;
          transition: all 0.1s cubic-bezier(0.4, 0, 0.2, 1);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        
        .te-button:hover:not(:disabled) {
          transform: translate(-2px, -2px);
          box-shadow: 4px 4px 0 0 #000;
        }
        
        .te-button:active:not(:disabled) {
          transform: translate(0, 0);
          box-shadow: 2px 2px 0 0 #000;
        }
        
        .te-button-active {
          background: #FF6B35 !important;
          color: #FAF8F3 !important;
          box-shadow: 3px 3px 0 0 #000;
        }
        
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #E0DDD5;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #000;
          border-radius: 0;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #333;
        }
        
        .te-dot-matrix {
          background-image: radial-gradient(circle, #000 1px, transparent 1px);
          background-size: 4px 4px;
          opacity: 0.05;
        }
      `}</style>

      {/* Category Header */}
      <header className="px-6 py-4 flex justify-between items-center bg-[#FAF8F3]">
        {/* Back to App Button - Left Side (Icon Only) */}
        <button
          onClick={() => navigate('/AppBuilder')}
          className="te-button px-3 py-2 text-xs font-bold"
          title="Back to App"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={2.5} />
        </button>

        {/* Category Tabs - Center */}
        <div className="flex border-2 border-black">
          {categoryKeys.map((key, index) => {
            const isActive = activeCategory === key;
            return (
              <React.Fragment key={key}>
                {index > 0 && <div className="w-px bg-black" />}
                <button
                  onClick={() => setActiveCategory(key)}
                  className={`relative px-4 py-2.5 flex items-center gap-2 text-xs font-bold transition-all uppercase tracking-wider ${isActive
                    ? 'bg-[#FF6B35] text-white'
                    : 'bg-[#FAF8F3] hover:bg-[#E0DDD5] text-black'
                    }`}
                >
                  {categories[key].icon}
                  {categories[key].title}
                </button>
              </React.Fragment>
            );
          })}
        </div>

        {/* Cart Button - Right Side (Clickable with Animation) */}
        <motion.button
          onClick={() => setShowCart(!showCart)}
          className="te-button flex items-center gap-1.5 px-2.5 py-1.5"
          title="View Cart"
          animate={cartBounce ? {
            scale: [1, 1.15, 1],
            rotate: [0, -5, 5, 0]
          } : {}}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        >
          <ShoppingCart className="w-3.5 h-3.5" strokeWidth={2.5} />
          <motion.span
            className="text-[10px] font-bold"
            animate={cartBounce ? {
              scale: [1, 1.3, 1],
              color: ['#000000', '#FF6B35', '#000000']
            } : {}}
            transition={{ duration: 0.5 }}
          >
            {contextCart?.length || 0}
          </motion.span>
        </motion.button>
      </header>

      {/* Main Content - Wrapped in relative container for scoped cart sidebar */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        <AnimatePresence mode="wait">
          <motion.main
            key={activeCategory}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="flex-1 overflow-y-auto custom-scrollbar"
          >
            <ComponentShowcase
              projectId={currentConversationId}
              activeTab={activeCategory}
              onAddToCart={handleAddToCart}
            />
          </motion.main>
        </AnimatePresence>

        {/* Toast Notification */}
        <Toast
          message="Added to your project"
          componentName={toast.componentName}
          isVisible={toast.isVisible}
          onHide={() => setToast({ isVisible: false, componentName: '' })}
        />

        {/* Cart Sidebar - Scoped within component library */}
        <CartSidebar
          cart={contextCart}
          onRemove={handleRemoveFromCart}
          onClose={() => setShowCart(false)}
          isOpen={showCart}
        />
      </div>
    </div>
  );
}
