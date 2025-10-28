import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Star, Layers, Smartphone, Grid, Navigation, Zap, Image, Key, Layout, Package, XCircle } from 'lucide-react';
import { componentService } from '../services/componentService';
import { projectService } from '../services/projectService';

const iconMap = {
  "Hero / Header": Image,
  "Auth": Key,
  "Feature Section": Star,
  "Pricing / CTA": Package,
  "Content Layouts": Layout,
  "Profile / Settings": Smartphone,
  "Empty / Error States": XCircle,
  "default": Zap,
};

export default function ComponentLibraryUI() {
  const { projectId } = useParams();
  const [selected, setSelected] = useState([]);
  const [view, setView] = useState("trending");
  const [components, setComponents] = useState([]);

  useEffect(() => {
    const fetchComponents = async () => {
      try {
        const data = await componentService.getComponentsV2();
        setComponents(data);
      } catch (error) {
        console.error('Error fetching components:', error);
      }
    };

    fetchComponents();
    const projectComponents = projectService.getProject(projectId);
    setSelected(projectComponents.map(c => c.id));

  }, [projectId]);

  const trendingComponents = components.filter(c => ["Hero / Header", "Feature Section"].includes(c.category));
  const allComponents = components.filter(c => ![...trendingComponents.map(i => i.id)].includes(c.id));

  const toggleSelect = (component) => {
    const isSelected = selected.includes(component.id);
    if (isSelected) {
      setSelected(selected.filter((item) => item !== component.id));
      projectService.removeComponent(projectId, component.id);
    } else {
      setSelected([...selected, component.id]);
      projectService.addComponent(projectId, component);
    }
  };

  const renderComponents = (data, title) => (
    <section>
      <h3 className="text-lg font-semibold text-indigo-400 mb-4 tracking-wide drop-shadow-[0_0_10px_rgba(99,102,241,0.3)]">{title}</h3>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {data.map((comp) => {
          const Icon = iconMap[comp.category] || iconMap["default"];
          const active = selected.includes(comp.id);
          return (
            <motion.div
              key={comp.id}
              whileHover={{ scale: 1.05, rotate: 0.5 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => toggleSelect(comp)}
              className={`relative cursor-pointer backdrop-blur-xl bg-gradient-to-br from-[#1a1a22]/60 to-[#0f0f13]/80 p-[2px] rounded-2xl overflow-hidden group transition-all duration-500 ${
                active ? "ring-2 ring-indigo-500 shadow-[0_0_20px_#6366f1aa]" : "border border-gray-800"
              }`}
            >
              <div className="bg-[#0b0b0e]/70 rounded-2xl p-6 flex flex-col justify-between h-full">
                <div>
                  <div className="flex items-center justify-between">
                    <Icon className={`w-8 h-8 mb-3 ${active ? "text-indigo-400" : "text-gray-400"}`} />
                    {active && <motion.div layoutId="check" className="w-3 h-3 bg-indigo-400 rounded-full shadow-[0_0_10px_#6366f1]" />}                  </div>
                  <h3 className="text-lg font-semibold mb-1 text-white drop-shadow-[0_0_6px_rgba(255,255,255,0.2)]">{comp.name}</h3>
                  <p className="text-sm text-gray-400 leading-snug">{comp.type}</p>
                </div>
                <div className="mt-6 flex justify-end">
                  <motion.span
                    layout
                    className={`text-xs px-4 py-1 rounded-full backdrop-blur-sm ${
                      active
                        ? "bg-indigo-500/30 text-indigo-300 border border-indigo-500/40"
                        : "bg-[#1b1b1f] text-gray-400 border border-gray-700"
                    }`}
                  >
                    {active ? "✓ Added" : "＋ Add to Project"}
                  </motion.span>
                </div>
              </div>
              <div className="absolute inset-0 group-hover:bg-gradient-to-t from-indigo-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-700" />
            </motion.div>
          );
        })}
      </div>
    </section>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#050507] via-[#0a0a0f] to-[#101014] text-gray-100 flex flex-col">
      {/* Header Switch Bar */}
      <header className="p-4 border-b border-gray-800 bg-[#0c0c11]/90 backdrop-blur-md flex justify-between items-center sticky top-0 z-50">
        <motion.div
          className="relative flex bg-[#141418]/80 rounded-full p-1 overflow-hidden border border-gray-700 backdrop-blur-xl"
          layout
        >
          <motion.div
            layout
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className={`absolute top-0 bottom-0 w-1/2 bg-gradient-to-r from-indigo-600/90 to-indigo-400/80 rounded-full blur-sm shadow-[0_0_15px_#6366f1aa] ${
              view === "trending" ? "left-0" : "left-1/2"
            }`}
          />
          <button
            onClick={() => setView("trending")}
            className={`relative w-1/2 py-2 text-sm font-medium z-10 transition-colors duration-300 ${
              view === "trending" ? "text-white" : "text-gray-400"
            }`}
          >
            🔥 Trending
          </button>
          <button
            onClick={() => setView("all")}
            className={`relative w-1/2 py-2 text-sm font-medium z-10 transition-colors duration-300 ${
              view === "all" ? "text-white" : "text-gray-400"
            }`}
          >
            📱 All Components
          </button>
        </motion.div>

        <button className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white px-5 py-2 rounded-full text-sm font-medium shadow-[0_0_15px_#6366f1aa]">
          <ShoppingCart className="w-4 h-4" /> Cart ({selected.length})
        </button>
      </header>

      {/* Main */}
      <AnimatePresence mode="wait">
        <motion.main
          key={view}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5 }}
          className="flex-1 overflow-y-auto p-8 space-y-12"
        >
          {view === "trending" && renderComponents(trendingComponents)}
          {view === "all" && renderComponents(allComponents, "All Mobile Components")}
        </motion.main>
      </AnimatePresence>

      
    </div>
  );
}
