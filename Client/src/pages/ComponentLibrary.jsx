import React, { useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Layers, Grid, Square, Lock, ArrowLeft, Check, Package, Sparkles } from 'lucide-react';
import ComponentShowcase from '../components/ComponentShowcase';
import CartSidebar from '../components/CartSidebar';
import { projectService } from '../services/projectService';

const categories = {
  buttons: { title: 'Buttons', icon: <Square size={18} /> },
  cards: { title: 'Cards', icon: <Layers size={18} /> },
  tabbar: { title: 'Tab Bars', icon: <Grid size={18} /> },
  auth: { title: 'Auth', icon: <Lock size={18} /> },
};

const categoryKeys = Object.keys(categories);

// Toast notification component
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
        <div className="flex items-center gap-3 px-5 py-3.5 bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 border border-white/10 rounded-2xl shadow-2xl shadow-black/40 backdrop-blur-xl">
          {/* Success icon */}
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-green-500/30">
            <Check className="w-4 h-4 text-white" strokeWidth={3} />
          </div>

          <div className="flex flex-col">
            <span className="text-white font-semibold text-sm">{componentName}</span>
            <span className="text-gray-400 text-xs">{message}</span>
          </div>

          {/* Animated sparkle */}
          <motion.div
            animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.2, 1] }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <Sparkles className="w-4 h-4 text-yellow-400" />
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 text-gray-800 flex flex-col relative">

      {/* Main content wrapper - gets blurred when cart is open */}
      <div className={`flex flex-col flex-1 transition-all duration-300 ${isCartOpen ? 'blur-md scale-[0.99] pointer-events-none' : ''}`}>

        {/* Sticky Header - No background, just floating elements */}
        <header className="px-6 py-4 flex justify-between items-center sticky top-0 z-40">

          {/* Back to App Button */}
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={handleBackToApp}
            className="flex items-center gap-3 bg-white hover:bg-gray-50 border border-gray-200 px-4 py-2.5 rounded-xl text-sm font-medium shadow-sm transition-colors"
          >
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center">
              <ArrowLeft className="w-4 h-4 text-white" />
            </div>
            <div className="flex flex-col items-start">
              <span className="text-gray-800 font-semibold text-xs">Back to App</span>
              {cart.length > 0 && (
                <span className="text-[10px] text-gray-500 flex items-center gap-1">
                  <Package className="w-3 h-3" />
                  {cart.length} component{cart.length !== 1 ? 's' : ''} added
                </span>
              )}
            </div>
          </motion.button>

          {/* Category Tabs - Centered */}
          <div className="relative flex bg-white shadow-sm rounded-full p-1 border border-gray-200">
            {categoryKeys.map((key) => {
              const isActive = activeCategory === key;
              return (
                <button
                  key={key}
                  onClick={() => setActiveCategory(key)}
                  className="relative px-4 py-2 flex items-center gap-2 text-sm font-medium text-gray-700 transition-all duration-300"
                >
                  {isActive && (
                    <motion.div
                      layoutId="active-pill"
                      className="absolute inset-0 bg-[#ff6000] rounded-full shadow-sm"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  <span className={`relative z-10 flex items-center gap-2 ${isActive ? 'text-white' : 'text-gray-700'}`}>
                    {categories[key].icon}
                    {categories[key].title}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Cart Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setIsCartOpen(true)}
            className="flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-white px-5 py-2.5 rounded-xl text-sm font-medium shadow-lg shadow-zinc-500/30 border border-zinc-800 transition-all"
          >
            <ShoppingCart className="w-4 h-4 text-[#ff6000]" />
            <span className="text-white">Cart</span>
            {cart.length > 0 && (
              <motion.span
                key={cart.length}
                initial={{ scale: 1.5 }}
                animate={{ scale: 1 }}
                className="bg-[#ff6000] text-white text-[10px] px-2 py-0.5 rounded-full font-bold"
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
            transition={{ duration: 0.5 }}
            className="flex-1 overflow-y-auto"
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
