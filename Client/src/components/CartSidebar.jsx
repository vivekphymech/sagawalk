import React from 'react';
import { X, Trash2, Layers, Square, Grid, Lock, Package, ChevronRight, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Type config with subtle visual distinction
const getTypeInfo = (type) => {
  const types = {
    button: { icon: Square, label: 'Button', accent: 'border-l-blue-500' },
    card: { icon: Layers, label: 'Card', accent: 'border-l-violet-500' },
    tabbar: { icon: Grid, label: 'Tab Bar', accent: 'border-l-emerald-500' },
    auth: { icon: Lock, label: 'Auth', accent: 'border-l-orange-500' },
    navigation: { icon: ChevronRight, label: 'Navigation', accent: 'border-l-cyan-500' },
    form: { icon: Square, label: 'Form', accent: 'border-l-amber-500' },
    list: { icon: Layers, label: 'List', accent: 'border-l-rose-500' }
  };
  return types[type] || { icon: Package, label: 'Component', accent: 'border-l-zinc-500' };
};

// Refined Cart Item
const CartItem = ({ component, onRemove, index }) => {
  const { icon: Icon, label, accent } = getTypeInfo(component.type);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2, delay: index * 0.02 }}
      className={`group relative flex items-center gap-4 p-4 bg-gradient-to-r from-zinc-800/80 to-zinc-800/40 hover:from-zinc-800 hover:to-zinc-800/60 rounded-xl border border-zinc-700/50 hover:border-zinc-600/80 transition-all duration-200 border-l-2 ${accent}`}
    >
      {/* Icon with subtle background */}
      <div className="w-11 h-11 rounded-xl bg-zinc-900/80 border border-zinc-700/50 flex items-center justify-center flex-shrink-0">
        <Icon className="w-5 h-5 text-zinc-400" />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <h3 className="text-white text-sm font-medium truncate mb-0.5">
          {component.name}
        </h3>
        <div className="flex items-center gap-2">
          <span className="text-zinc-500 text-xs">{label}</span>
          
        </div>
      </div>

      {/* Remove button */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={() => onRemove(component.id)}
        className="p-2 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all"
      >
        <Trash2 size={16} />
      </motion.button>
    </motion.div>
  );
};

// Empty state with better design
const EmptyState = () => (
  <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
    <div className="relative mb-5">
      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-zinc-800 to-zinc-900 border border-zinc-700/50 flex items-center justify-center">
        <Package className="w-8 h-8 text-zinc-500" />
      </div>
      <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center">
        <span className="text-zinc-500 text-xs">0</span>
      </div>
    </div>
    <h3 className="text-white font-semibold text-lg mb-1">No components</h3>
    <p className="text-zinc-500 text-sm max-w-[200px]">
      Browse the library and click on components to add them here
    </p>
  </div>
);

export default function CartSidebar({ cart, onRemove, onClose, isOpen }) {
  const totalComponents = cart.length;

  // Group by type
  const grouped = cart.reduce((acc, item) => {
    const type = item.type || 'other';
    if (!acc[type]) acc[type] = [];
    acc[type].push(item);
    return acc;
  }, {});

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 z-40"
          />

          {/* Sidebar */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed top-0 right-0 h-full w-[400px] bg-gradient-to-b from-zinc-900 via-zinc-900 to-zinc-950 border-l border-zinc-800 shadow-2xl z-50 flex flex-col"
          >
            {/* Header with accent */}
            <div className="relative p-5 border-b border-zinc-800/80">
              {/* Subtle top accent line */}
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#ff6000] to-transparent opacity-60" />

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#ff6000] to-[#ff4500] flex items-center justify-center shadow-lg shadow-orange-500/20">
                      <Package className="w-5 h-5 text-white" />
                    </div>
                  </div>
                  <div>
                    <h2 className="text-white font-semibold text-lg">Your Components</h2>
                    <p className="text-zinc-500 text-sm">
                      {totalComponents === 0 ? 'Nothing added yet' : `${totalComponents} item${totalComponents !== 1 ? 's' : ''} selected`}
                    </p>
                  </div>
                </div>

                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={onClose}
                  className="p-2.5 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 border border-transparent hover:border-zinc-700 transition-all"
                >
                  <X size={20} />
                </motion.button>
              </div>

              {/* Quick stats when items exist */}
              {totalComponents > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 mt-4"
                >
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-800/60 border border-zinc-700/50">
                    <span className="text-xs text-zinc-300">{Object.keys(grouped).length} type{Object.keys(grouped).length !== 1 ? 's' : ''}</span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-800/60 border border-zinc-700/50">
                    <Check className="w-3 h-3 text-[#ff6000]" />
                    <span className="text-xs text-zinc-300">Ready to build</span>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto custom-scrollbar">
              {cart.length === 0 ? (
                <EmptyState />
              ) : (
                <div className="p-5 space-y-6">
                  {Object.entries(grouped).map(([type, components]) => {
                    const { label } = getTypeInfo(type);
                    return (
                      <div key={type}>
                        {/* Section header */}
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <div className="w-1 h-4 rounded-full bg-gradient-to-b from-zinc-500 to-zinc-700"></div>
                            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                              {label}s
                            </span>
                          </div>
                          <span className="text-xs text-zinc-600 bg-zinc-800/50 px-2 py-0.5 rounded">
                            {components.length}
                          </span>
                        </div>

                        {/* Items */}
                        <div className="space-y-2">
                          <AnimatePresence>
                            {components.map((component, index) => (
                              <CartItem
                                key={component.id}
                                component={component}
                                onRemove={onRemove}
                                index={index}
                              />
                            ))}
                          </AnimatePresence>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            {cart.length > 0 && (
              <div className="p-5 border-t border-zinc-800/80 bg-zinc-950/50">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-zinc-400 text-sm">Total components</span>
                  <span className="text-white font-semibold text-lg">{totalComponents}</span>
                </div>

                <div className="p-3 rounded-xl bg-gradient-to-r from-[#ff6000]/10 to-transparent border border-[#ff6000]/20">
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    <span className="text-[#ff6000] font-medium">AI will use these</span> to generate your app's interface when you build.
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
