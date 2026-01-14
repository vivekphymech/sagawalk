import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Trash2, Package } from 'lucide-react';

export default function Cart() {
  const { currentConversationId, cart, handleRemoveFromCart } = useOutletContext();

  return (
    <div className="absolute inset-0 bg-[#FAF8F3] overflow-y-auto z-20">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Mono:wght@300;400;500&display=swap');
        
        * {
          font-family: 'DM Mono', 'Space Mono', monospace !important;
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
      `}</style>

      <div className="container mx-auto p-6 max-w-6xl">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center space-x-3 mb-2">
            <div className="w-1 h-8 bg-[#FF6B35]" />
            <h1 className="text-2xl font-bold uppercase tracking-wider">Project Cart</h1>
          </div>
          <p className="text-sm text-black/60 uppercase tracking-wide ml-4">
            Components added to <span className="font-bold text-[#FF6B35]">{currentConversationId}</span>
          </p>
        </div>

        {/* Cart Content */}
        {cart.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16"
          >
            <div className="w-24 h-24 mx-auto mb-6 bg-[#E0DDD5] border-3 border-black flex items-center justify-center">
              <Package className="w-12 h-12 text-black/30" strokeWidth={2} />
            </div>
            <h2 className="text-xl font-bold mb-2 uppercase tracking-wider">Cart is Empty</h2>
            <p className="text-black/50 text-sm uppercase tracking-wide">
              Add components from the library to get started
            </p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {cart.map((component, index) => (
              <motion.div
                key={component.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="te-pixel-border bg-white p-4"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-bold text-sm uppercase tracking-wider mb-1">
                      {component.name}
                    </h3>
                    <p className="text-xs text-black/50 uppercase tracking-wide">
                      {component.type}
                    </p>
                  </div>
                  <div className="w-8 h-8 bg-[#00D9FF] border-2 border-black flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-black">{index + 1}</span>
                  </div>
                </div>

                {component.description && (
                  <p className="text-xs mb-4 leading-relaxed">
                    {component.description}
                  </p>
                )}

                <button
                  onClick={() => handleRemoveFromCart(component.id)}
                  className="te-button w-full bg-[#FF6B35] text-white px-4 py-2 text-xs font-bold flex items-center justify-center space-x-2"
                >
                  <Trash2 className="w-4 h-4" strokeWidth={2.5} />
                  <span>Remove</span>
                </button>
              </motion.div>
            ))}
          </div>
        )}

        {/* Cart Summary */}
        {cart.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-8 p-6 bg-[#00D9FF] border-3 border-black"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg uppercase tracking-wider mb-1">Cart Summary</h3>
                <p className="text-xs uppercase tracking-wide text-black/70">
                  Total Components: <span className="font-black text-black">{cart.length}</span>
                </p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-black">{cart.length}</div>
                <div className="text-[10px] uppercase tracking-wider">Item{cart.length !== 1 ? 's' : ''}</div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}