import React from 'react';
import { X, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function CartSidebar({ cart, onRemove, onClose }) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="fixed top-0 right-0 h-full w-96 bg-gray-800 bg-opacity-80 backdrop-blur-lg shadow-lg z-50 flex flex-col"
      >
        <div className="flex justify-between items-center p-4 border-b border-gray-700">
          <h2 className="text-xl font-semibold text-white">Project Components</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={24} />
          </button>
        </div>
        <div className="flex-grow p-4 overflow-y-auto">
          {cart.length === 0 ? (
            <p className="text-gray-400">Your project is empty.</p>
          ) : (
            <ul className="space-y-4">
              {cart.map((component) => (
                <li key={component.id} className="flex items-center justify-between bg-gray-700 p-3 rounded-lg">
                  <div>
                    <p className="font-semibold text-white">{component.name}</p>
                    <p className="text-sm text-gray-400">{component.category}</p>
                  </div>
                  <button
                    onClick={() => onRemove(component.id)}
                    className="text-red-500 hover:text-red-400"
                  >
                    <Trash2 size={20} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
