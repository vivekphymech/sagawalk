import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart } from 'lucide-react';
import ComponentShowcase from '../components/ComponentShowcase';

const categories = {
  buttons: { title: 'Buttons', emoji: '🔘' },
  cards: { title: 'Cards', emoji: '🃏' },
  tabbar: { title: 'Tab Bars', emoji: '📊' },
  auth: { title: 'Auth', emoji: '🔐' },
};

const categoryKeys = Object.keys(categories);

export default function ComponentLibraryUI() {
  const [activeCategory, setActiveCategory] = useState(categoryKeys[0]);
  const [selected, setSelected] = useState([]);

  const activeIndex = categoryKeys.indexOf(activeCategory);

  const toggleCategory = (category) => {
    setSelected((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 text-gray-800 flex flex-col">
      {/* Header Switch Bar */}
      <header className="p-4 flex justify-between items-center sticky top-0 z-50">
        <div className="w-24" />
        <motion.div
          className="relative flex rounded-full p-1 overflow-hidden border border-gray-200 shadow-sm"
          layout
        >
          <motion.div
            layout
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className={`absolute top-0 bottom-0 h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full`}
            style={{
              width: `${100 / categoryKeys.length}%`,
              left: `${(activeIndex * 100) / categoryKeys.length}%`,
            }}
          />
          {categoryKeys.map((key) => (
            <button
              key={key}
              onClick={() => setActiveCategory(key)}
              className={`relative py-2 text-sm font-medium z-10 transition-colors duration-300 px-4`}
            >
              <span className={`${activeCategory === key ? "text-white" : "text-gray-500"}`}>
                {categories[key].emoji} {categories[key].title}
              </span>
            </button>
          ))}
        </motion.div>
        <button className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white px-5 py-2 rounded-full text-sm font-medium shadow-lg shadow-indigo-500/30">
          <ShoppingCart className="w-4 h-4" /> Cart ({selected.length})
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
            activeTab={activeCategory} 
            toggleCategory={toggleCategory} 
            isSelected={selected.includes(activeCategory)}
          />
        </motion.main>
      </AnimatePresence>
    </div>
  );
}

