import React, { useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Layers, Grid, Square, Lock, ArrowLeft, Check, Package, Sparkles } from 'lucide-react';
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
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState(categoryKeys[0]);
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Toast state
  const [toast, setToast] = useState({ isVisible: false, componentName: '' });

  // Load initial cart
  React.useEffect(() => {
    if (projectId) {
      const currentProject = projectService.getProject(projectId);
      setCart(currentProject);
    }
  }, [projectId]);

  // Show toast notification instead of opening cart
  const showToast = useCallback((componentName) => {
    setToast({ isVisible: true, componentName });

    // Auto-hide after 2.5 seconds
    setTimeout(() => {
      setToast({ isVisible: false, componentName: '' });
    }, 2500);
  }, []);

  const handleAddToCart = useCallback((componentName) => {
    if (projectId) {
      const updatedProject = projectService.getProject(projectId);
      setCart(updatedProject);

      // Show toast instead of opening cart
      showToast(componentName || 'Component');
    }
  }, [projectId, showToast]);

  const handleRemoveFromCart = (componentId) => {
    if (projectId) {
      projectService.removeComponent(projectId, componentId);
      const updatedProject = projectService.getProject(projectId);
      setCart(updatedProject);
    }
  };

  const handleBackToApp = () => {
    navigate(-1); // Go back to previous page (browser back)
  };

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-black font-mono flex flex-col relative">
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

      {/* Background Pattern */}
      <div className="fixed inset-0 te-grid-bg pointer-events-none" />
      <div className="fixed inset-0 te-dot-matrix pointer-events-none" />

      {/* Main content wrapper - gets blurred when cart is open */}
      <div className={`flex flex-col flex-1 transition-all duration-300 relative z-10 ${isCartOpen ? 'blur-sm pointer-events-none' : ''}`}>

        {/* Sticky Header */}
        <header className="px-6 py-4 flex justify-between items-center sticky top-0 z-40 bg-[#FAF8F3] border-b-3 border-black">

          {/* Back to App Button */}
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={handleBackToApp}
            className="te-button flex items-center gap-3 px-4 py-2"
          >
            <div className="w-6 h-6 bg-[#FF6B35] border-2 border-black flex items-center justify-center">
              <ArrowLeft className="w-3 h-3 text-white" strokeWidth={2.5} />
            </div>
            <div className="flex flex-col items-start">
              <span className="text-black font-bold text-[10px] uppercase tracking-wider">Back to App</span>
              {cart.length > 0 && (
                <span className="text-[9px] text-black/50 flex items-center gap-1 uppercase">
                  <Package className="w-3 h-3" />
                  {cart.length} component{cart.length !== 1 ? 's' : ''} added
                </span>
              )}
            </div>
          </motion.button>

          {/* Category Tabs - TE Style */}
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

          {/* Cart Button */}
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => setIsCartOpen(true)}
            className="te-button bg-black text-white px-4 py-2 flex items-center gap-2"
          >
            <ShoppingCart className="w-4 h-4 text-[#FF6B35]" strokeWidth={2.5} />
            <span className="text-xs font-bold uppercase">Cart</span>
            {cart.length > 0 && (
              <motion.span
                key={cart.length}
                initial={{ scale: 1.5 }}
                animate={{ scale: 1 }}
                className="bg-[#FF6B35] text-white text-[10px] px-2 py-0.5 border border-white font-black"
              >
                {cart.length}
              </motion.span>
            )}
          </motion.button>
        </header>

        {/* Main Content */}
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
              projectId={projectId}
              activeTab={activeCategory}
              onAddToCart={handleAddToCart}
            />
          </motion.main>
        </AnimatePresence>
      </div>

      {/* Toast Notification */}
      <Toast
        message="Added to your project"
        componentName={toast.componentName}
        isVisible={toast.isVisible}
        onHide={() => setToast({ isVisible: false, componentName: '' })}
      />

      {/* Cart Sidebar - Outside the blur wrapper */}
      <CartSidebar
        cart={cart}
        onRemove={handleRemoveFromCart}
        onClose={() => setIsCartOpen(false)}
        isOpen={isCartOpen}
      />
    </div>
  );
}
