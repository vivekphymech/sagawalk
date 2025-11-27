import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Layers, Grid, Square, Lock } from 'lucide-react';
import ComponentShowcase from '../components/ComponentShowcase';
import { projectService } from '../services/projectService';

const categories = {
  buttons: { title: 'Buttons', icon: <Square size={18} /> },
  cards: { title: 'Cards', icon: <Layers size={18} /> },
  tabbar: { title: 'Tab Bars', icon: <Grid size={18} /> },
  auth: { title: 'Auth', icon: <Lock size={18} /> },
};

const categoryKeys = Object.keys(categories);

export default function ComponentLibraryUI() {
  const { projectId } = useParams();
  const [activeCategory, setActiveCategory] = useState(categoryKeys[0]);
  const [cart, setCart] = useState([]);

  // Load initial cart
  React.useEffect(() => {
    if (projectId) {
      const currentProject = projectService.getProject(projectId);
      setCart(currentProject);
    }
  }, [projectId]);

  const handleAddToCart = () => {
    if (projectId) {
      const updatedProject = projectService.getProject(projectId);
      setCart(updatedProject);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 text-gray-800 flex flex-col">
      {/* Header Switch Bar */}
      <header className="p-4 flex justify-between items-center sticky top-0 z-50">
        <div className="w-24" />
        <div className="relative flex bg-white/80 backdrop-blur-md shadow-md rounded-full p-1 border border-gray-200">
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
                    className="absolute inset-0 bg-gradient-to-r from-gray-800 via-gray-600 to-gray-700 rounded-full shadow-sm"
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
        <button className="flex items-center gap-2 bg-gradient-to-r from-gray-800 to-gray-700 hover:from-gray-700 hover:to-gray-600 text-white px-5 py-2 rounded-full text-sm font-medium shadow-lg shadow-gray-500/30">
          <ShoppingCart className="w-4 h-4" /> Cart ({cart.length})
        </button>
      </header>

      {/* Main */}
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
  );
}

