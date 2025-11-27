import React, { useState } from 'react';
import { motion } from "framer-motion";

// Import the component data and service
import { cardComponents, buttonGroups, ButtonComponentCode, tabBarComponents, authComponents } from '../data/showcaseComponents.jsx';
import { projectService } from '../services/projectService';

// --- Refactored Components ---

const Buttons = ({ projectId, onAddToCart }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-purple-50 p-8 flex flex-col gap-12">
      {buttonGroups.map((row, i) => (
        <div key={i} className="grid grid-cols-1 md:grid-cols-2 gap-16">
          {row.map((group, j) => (
            <section key={j} className="flex flex-col gap-4">
              <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-2">{group.title}</h3>
              <div className="grid grid-cols-3 gap-4 items-stretch">
                {group.buttons.map((btn, k) => (
                  <div key={k} className="flex justify-center items-center h-full">
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        projectService.addComponent(projectId, {
                          type: 'button',
                          name: btn.label,
                          code: ButtonComponentCode,
                          properties: { label: btn.label, color: btn.color }
                        });
                        onAddToCart?.();
                      }}
                      className={`${btn.color} py-2 px-4 font-medium shadow-sm hover:shadow-md transition-all w-full min-h-[48px] text-center cursor-pointer`}
                    >
                      {btn.label}
                    </motion.button>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      ))}
    </div>
  );
};

const Cards = ({ projectId, onAddToCart }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="columns-1 md:columns-2 gap-8">
        {cardComponents.map((comp, index) => (
          <div
            key={index}
            onClick={() => {
              projectService.addComponent(projectId, {
                type: 'card',
                name: comp.name,
                code: comp.code,
              });
              onAddToCart?.();
            }}
            className="cursor-pointer"
          >
            {comp.component}
          </div>
        ))}
      </div>
    </div>
  );
};

const TabBars = ({ projectId, onAddToCart }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {tabBarComponents.map((comp, index) => (
          <div
            key={index}
            onClick={() => {
              projectService.addComponent(projectId, {
                type: 'tabbar',
                name: comp.name,
                code: comp.code,
              });
              onAddToCart?.();
            }}
            className="cursor-pointer"
          >
            {comp.component}
          </div>
        ))}
      </div>
    </div>
  );
};

const Auth = ({ projectId, onAddToCart }) => {
  return (
    <div className="min-h-screen p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {authComponents.map((comp, index) => (
          <div
            key={index}
            onClick={() => {
              projectService.addComponent(projectId, {
                type: 'auth',
                name: comp.name,
                code: comp.code,
              });
              onAddToCart?.();
            }}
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
        <div className="mb-6">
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
