import React from 'react';
import { motion } from "framer-motion";

// Import the component data and service
import { cardComponents, buttonGroups, ButtonComponentCode, tabBarComponents, authComponents } from '../data/showcaseComponents.jsx';
import { projectService } from '../services/projectService';

// --- Refactored Components ---

const Buttons = ({ projectId, onAddToCart }) => {
  const handleAddComponent = (btn) => {
    projectService.addComponent(projectId, {
      type: 'button',
      name: btn.label,
      code: ButtonComponentCode,
      properties: { label: btn.label, color: btn.color }
    });
    onAddToCart?.(btn.label);
  };

  // Social icons as inline SVGs
  const SocialIcon = ({ type }) => {
    if (type === 'google') {
      return (
        <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
        </svg>
      );
    }
    if (type === 'apple') {
      return (
        <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24" fill="currentColor">
          <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
        </svg>
      );
    }
    if (type === 'facebook') {
      return (
        <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24" fill="currentColor">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
      );
    }
    return null;
  };

  // Render Auth section with 3 horizontal login buttons
  const renderAuthSection = (group) => (
    <section
      className="bg-white rounded-2xl p-6 shadow-sm border border-zinc-100 hover:shadow-md transition-shadow"
    >
      {/* Section Header */}
      <div className="flex items-center gap-3 mb-5 pb-4 border-b border-zinc-100">
        <div className="w-2 h-2 rounded-full bg-gradient-to-r from-violet-500 to-pink-500"></div>
        <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-[0.15em]">
          {group.title}
        </h3>
        <span className="ml-auto text-[10px] text-zinc-400 font-medium">
          3 variants
        </span>
      </div>

      {/* 3 horizontal auth buttons */}
      <div className="space-y-3">
        {group.authButtons.map((btn, k) => (
          <motion.button
            key={k}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => handleAddComponent(btn)}
            className={`
              ${btn.color} 
              w-full
              py-3.5 px-4 
              font-medium 
              text-sm
              transition-all 
              duration-200
              flex items-center justify-center
              cursor-pointer
            `}
          >
            <SocialIcon type={btn.icon} />
            {btn.label}
          </motion.button>
        ))}
      </div>
    </section>
  );

  // Render regular button grid
  const renderRegularSection = (group) => (
    <section
      className="bg-white rounded-2xl p-6 shadow-sm border border-zinc-100 hover:shadow-md transition-shadow"
    >
      {/* Section Header */}
      <div className="flex items-center gap-3 mb-5 pb-4 border-b border-zinc-100">
        <div className="w-2 h-2 rounded-full bg-gradient-to-r from-violet-500 to-pink-500"></div>
        <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-[0.15em]">
          {group.title}
        </h3>
        <span className="ml-auto text-[10px] text-zinc-400 font-medium">
          {group.buttons.length} variants
        </span>
      </div>

      {/* Button Grid - 3 columns */}
      <div className="grid grid-cols-3 gap-3">
        {group.buttons.map((btn, k) => (
          <motion.button
            key={k}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleAddComponent(btn)}
            className={`
              ${btn.color} 
              py-2.5 px-3 
              font-medium 
              text-sm
              transition-all 
              duration-200
              min-h-[44px]
              flex items-center justify-center
              cursor-pointer
              hover:shadow-lg
            `}
          >
            {btn.label}
          </motion.button>
        ))}
      </div>
    </section>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 via-slate-50 to-zinc-100 p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-10">
        {buttonGroups.map((row, i) => (
          <div key={i} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {row.map((group, j) => (
              <React.Fragment key={j}>
                {group.layout === 'auth'
                  ? renderAuthSection(group)
                  : renderRegularSection(group)
                }
              </React.Fragment>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};


const Cards = ({ projectId, onAddToCart }) => {
  const handleAddComponent = (comp) => {
    projectService.addComponent(projectId, {
      type: 'card',
      name: comp.name,
      code: comp.code,
    });
    onAddToCart?.(comp.name);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="columns-1 md:columns-2 gap-8">
        {cardComponents.map((comp, index) => (
          <div
            key={index}
            onClick={() => handleAddComponent(comp)}
            className="cursor-pointer"
          >
            {comp.component}
          </div>
        ))}
      </div>
    </div>
  );
};

// Seamless Phone Mockup for Tab Bars - Designer Quality
const PhoneMockup = ({ children, label, theme }) => {
  const isDarkTheme = theme?.includes('900') || theme?.includes('800');

  return (
    <div className="w-full h-full">
      {/* Card Container with seamless gradient */}
      <div className={`h-[320px] rounded-[32px] overflow-hidden shadow-2xl bg-gradient-to-br ${theme || 'from-blue-50 via-purple-50 to-pink-50'} flex flex-col relative group ring-1 ring-white/20 select-none`}>
        {/* Screen Content Area */}
        <div className="flex-1 flex flex-col items-center justify-center p-6">
          <p className={`text-xs font-bold tracking-[0.2em] uppercase ${isDarkTheme ? 'text-white/40' : 'text-zinc-500/40'}`}>{label}</p>
        </div>

        {/* Tab Bar Area - Edge to Edge */}
        <div className="w-full relative z-10">
          {children}
        </div>

        {/* Home Indicator - Modern iOS Style */}
        <div className={`absolute bottom-2 left-1/2 -translate-x-1/2 z-20 w-32 h-1.5 rounded-full backdrop-blur-md ${isDarkTheme ? 'bg-white/20' : 'bg-black/20'}`} />
      </div>
    </div>
  );
};

const TabBars = ({ projectId, onAddToCart }) => {
  const handleAddComponent = (comp) => {
    projectService.addComponent(projectId, {
      type: 'tabbar',
      name: comp.name,
      code: comp.code,
    });
    onAddToCart?.(comp.name);
  };

  return (
    <div className="min-h-screen bg-zinc-100 py-10 px-6">
      <div className="max-w-3xl mx-auto">
        {/* Clean 2-column grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
          {tabBarComponents.map((comp, index) => (
            <motion.div
              key={index}
              onClick={() => handleAddComponent(comp)}
              className="cursor-pointer transition-shadow duration-300 hover:shadow-xl"
              whileTap={{ scale: 0.99 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              <PhoneMockup label={comp.label} theme={comp.theme}>
                {comp.component}
              </PhoneMockup>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

const Auth = ({ projectId, onAddToCart }) => {
  const handleAddComponent = (comp) => {
    projectService.addComponent(projectId, {
      type: 'auth',
      name: comp.name,
      code: comp.code,
    });
    onAddToCart?.(comp.name);
  };

  return (
    <div className="min-h-screen p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {authComponents.map((comp, index) => (
          <div
            key={index}
            onClick={() => handleAddComponent(comp)}
            className="cursor-pointer"
          >
            {comp.component}
          </div>
        ))}
      </div>
    </div>
  );
};


// --- Main Showcase Component ---

const ComponentShowcase = ({ activeTab, projectId, onAddToCart }) => {
  const sections = {
    buttons: { component: Buttons, title: 'Buttons' },
    cards: { component: Cards, title: 'Cards' },
    tabbar: { component: TabBars, title: 'Tab Bars' },
    auth: { component: Auth, title: 'Auth' },
  };

  const ActiveComponent = sections[activeTab]?.component || Buttons;

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 to-zinc-100">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6 text-center">
          <h2 className="text-3xl font-bold text-zinc-900 mb-2">
            {sections[activeTab]?.title}
          </h2>
          <p className="text-zinc-600">
            Click on any component to add it to your project cart.
          </p>
        </div>

        <ActiveComponent projectId={projectId} onAddToCart={onAddToCart} />
      </div>
    </div>
  );
};

export default ComponentShowcase;
