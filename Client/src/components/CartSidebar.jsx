import React from 'react';
import { X, Trash2, Layers, Square, Grid, Lock, Package, ChevronRight, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Type config with TE visual distinction
const getTypeInfo = (type) => {
  const types = {
    button: { icon: Square, label: 'Button', color: '#00D9FF' },
    card: { icon: Layers, label: 'Card', color: '#FF6B35' },
    tabbar: { icon: Grid, label: 'Tab Bar', color: '#FFD700' },
    auth: { icon: Lock, label: 'Auth', color: '#00D9FF' },
    navigation: { icon: ChevronRight, label: 'Navigation', color: '#FF6B35' },
    form: { icon: Square, label: 'Form', color: '#FFD700' },
    list: { icon: Layers, label: 'List', color: '#00D9FF' }
  };
  return types[type] || { icon: Package, label: 'Component', color: '#E0DDD5' };
};

// TE Styled Cart Item
const CartItem = ({ component, onRemove, index }) => {
  const { icon: Icon, label, color } = getTypeInfo(component.type);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.15, delay: index * 0.02 }}
      className="group relative flex items-center gap-4 p-3 bg-white border-2 border-black hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[4px_4px_0_0_#000] transition-all duration-100"
    >
      {/* Color indicator */}
      <div className="w-1 h-full absolute left-0 top-0" style={{ backgroundColor: color }} />

      {/* Icon with TE background */}
      <div
        className="w-10 h-10 border-2 border-black flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: color }}
      >
        <Icon className="w-5 h-5 text-black" strokeWidth={2.5} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <h3 className="text-black text-xs font-bold truncate uppercase tracking-wider mb-0.5">
          {component.name}
        </h3>
        <span className="text-black/50 text-[10px] uppercase tracking-wider">{label}</span>
      </div>

      {/* Remove button */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={() => onRemove(component.id)}
        className="p-2 border-2 border-transparent text-black/30 hover:text-white hover:bg-[#FF6B35] hover:border-black opacity-0 group-hover:opacity-100 transition-all"
      >
        <Trash2 size={14} strokeWidth={2.5} />
      </motion.button>
    </motion.div>
  );
};

// TE Empty state
const EmptyState = () => (
  <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
    <div className="w-20 h-20 bg-[#E0DDD5] border-3 border-black flex items-center justify-center mb-6">
      <Package className="w-10 h-10 text-black/30" strokeWidth={2} />
    </div>
    <h3 className="text-black font-bold text-sm uppercase tracking-widest mb-2">No Components</h3>
    <div className="w-12 h-0.5 bg-[#FF6B35] mx-auto mb-3" />
    <p className="text-black/50 text-xs max-w-[200px] uppercase tracking-wider leading-relaxed">
      Browse the library and click to add components here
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
          {/* TE Style Styles */}
          <style>{`
            @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Mono:wght@300;400;500&display=swap');
            
            .te-cart-sidebar, .te-cart-sidebar * {
              font-family: 'DM Mono', 'Space Mono', monospace !important;
            }
            
            .te-cart-scrollbar::-webkit-scrollbar {
              width: 8px;
            }
            
            .te-cart-scrollbar::-webkit-scrollbar-track {
              background: #E0DDD5;
            }
            
            .te-cart-scrollbar::-webkit-scrollbar-thumb {
              background: #000;
              border-radius: 0;
            }
            
            .te-cart-scrollbar::-webkit-scrollbar-thumb:hover {
              background: #333;
            }
          `}</style>

          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 z-40"
          />

          {/* TE Sidebar */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="te-cart-sidebar fixed top-0 right-0 h-full w-[380px] bg-[#FAF8F3] border-l-4 border-black shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="relative p-5 border-b-3 border-black bg-[#E0DDD5]">
              {/* Top accent line */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-[#FF6B35]" />

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-[#FF6B35] border-2 border-black flex items-center justify-center">
                    <Package className="w-5 h-5 text-white" strokeWidth={2.5} />
                  </div>
                  <div>
                    <h2 className="text-black font-bold text-sm uppercase tracking-widest">Your Components</h2>
                    <p className="text-black/50 text-[10px] uppercase tracking-wider mt-0.5">
                      {totalComponents === 0 ? 'Nothing added yet' : `${totalComponents} item${totalComponents !== 1 ? 's' : ''} selected`}
                    </p>
                  </div>
                </div>

                <button
                  onClick={onClose}
                  className="p-2 border-2 border-black bg-[#FAF8F3] hover:bg-[#FF6B35] hover:text-white transition-all"
                >
                  <X size={18} strokeWidth={2.5} />
                </button>
              </div>

              {/* Quick stats when items exist */}
              {totalComponents > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 mt-4"
                >
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-white border-2 border-black">
                    <span className="text-[10px] text-black font-bold uppercase tracking-wider">
                      {Object.keys(grouped).length} type{Object.keys(grouped).length !== 1 ? 's' : ''}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-[#00D9FF] border-2 border-black">
                    <Check className="w-3 h-3 text-black" strokeWidth={3} />
                    <span className="text-[10px] text-black font-bold uppercase tracking-wider">Ready</span>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto te-cart-scrollbar bg-[#FAF8F3]">
              {cart.length === 0 ? (
                <EmptyState />
              ) : (
                <div className="p-5 space-y-6">
                  {Object.entries(grouped).map(([type, components]) => {
                    const { label, color } = getTypeInfo(type);
                    return (
                      <div key={type}>
                        {/* Section header */}
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <div className="w-1 h-4" style={{ backgroundColor: color }} />
                            <span className="text-[10px] font-bold text-black uppercase tracking-widest">
                              {label}s
                            </span>
                          </div>
                          <span className="text-[10px] text-white font-bold bg-black px-2 py-0.5">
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
              <div className="p-5 border-t-3 border-black bg-[#E0DDD5]">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-black/70 text-xs uppercase tracking-widest font-medium">Total Components</span>
                  <div className="bg-black text-white px-3 py-1">
                    <span className="font-bold text-sm">{totalComponents}</span>
                  </div>
                </div>

                <div className="p-3 bg-[#00D9FF] border-2 border-black">
                  <p className="text-[10px] text-black leading-relaxed uppercase tracking-wider">
                    <span className="font-bold">AI will use these</span> to generate your app's interface when you build.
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
