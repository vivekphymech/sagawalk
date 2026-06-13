"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Cpu, Palette, Check, Sparkles } from 'lucide-react';

// Custom Concentric Dual Spinner
// Outer orange segment spins clockwise, inner yellow segment spins counter-clockwise
const OrangeSpinner = ({ className = "w-7 h-7" }) => (
    <div className={`relative ${className} flex-shrink-0 flex items-center justify-center`}>
        {/* CSS styles injected inline for clean self-containment of the reverse animation */}
        <style dangerouslySetInnerHTML={{ __html: `
            @keyframes spin-reverse-custom {
                from { transform: rotate(360deg); }
                to { transform: rotate(0deg); }
            }
            .animate-spin-reverse-custom {
                animation: spin-reverse-custom 2s linear infinite;
            }
        `}} />

        {/* Outer track */}
        <div className="absolute inset-0 rounded-full border-[2px] border-black/5" />
        {/* Outer orange arc (clockwise) */}
        <div className="absolute inset-0 rounded-full border-[2px] border-transparent border-t-[#FF6B35] border-r-[#FF6B35] animate-[spin_1.4s_linear_infinite]" />
        
        {/* Inner track */}
        <div className="absolute w-[60%] h-[60%] rounded-full border border-black/5" />
        {/* Inner yellow arc (counter-clockwise) */}
        <div className="absolute w-[60%] h-[60%] rounded-full border border-transparent border-b-[#FFD700] border-l-[#FFD700] animate-spin-reverse-custom" />
    </div>
);

const PlanningStageVisualizer = ({ statusMessage = "" }) => {
    // Determine current step/phase based on the status message
    const isArchitecturePhase = statusMessage.toLowerCase().includes('architecture') || 
                                 statusMessage.toLowerCase().includes('plan');
    const isUiUxPhase = statusMessage.toLowerCase().includes('ui/ux') || 
                         statusMessage.toLowerCase().includes('art director') || 
                         statusMessage.toLowerCase().includes('design');
    
    const isSetupPhase = !isArchitecturePhase && !isUiUxPhase;

    // Simplified list of subtasks for clean representation
    const [archSteps, setArchSteps] = useState([
        { id: 1, text: 'Analyzing app requirements', status: 'done' },
        { id: 2, text: 'Mapping pages and navigation flow', status: 'active' },
        { id: 3, text: 'Configuring database schemas', status: 'pending' },
        { id: 4, text: 'Structuring workspace directories', status: 'pending' },
    ]);

    const [uiSteps, setUiSteps] = useState([
        { id: 1, text: 'Evaluating visual design tokens', status: 'done' },
        { id: 2, text: 'Selecting perfect color palette & fonts', status: 'active' },
        { id: 3, text: 'Shaping container margins and layout grid', status: 'pending' },
        { id: 4, text: 'Establishing responsive component styles', status: 'pending' },
    ]);

    // Active state toggler simulation
    useEffect(() => {
        const interval = setInterval(() => {
            if (isArchitecturePhase) {
                setArchSteps(prev => {
                    const activeIdx = prev.findIndex(s => s.status === 'active');
                    if (activeIdx !== -1 && activeIdx < prev.length - 1) {
                        return prev.map((s, idx) => {
                            if (idx === activeIdx) return { ...s, status: 'done' };
                            if (idx === activeIdx + 1) return { ...s, status: 'active' };
                            return s;
                        });
                    }
                    return prev;
                });
            } else if (isUiUxPhase) {
                setUiSteps(prev => {
                    const activeIdx = prev.findIndex(s => s.status === 'active');
                    if (activeIdx !== -1 && activeIdx < prev.length - 1) {
                        return prev.map((s, idx) => {
                            if (idx === activeIdx) return { ...s, status: 'done' };
                            if (idx === activeIdx + 1) return { ...s, status: 'active' };
                            return s;
                        });
                    }
                    return prev;
                });
            }
        }, 2500);

        return () => clearInterval(interval);
    }, [isArchitecturePhase, isUiUxPhase]);

    return (
        <motion.div 
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="w-full mt-2 font-mono"
        >
            {/* Architecture Phase */}
            {isArchitecturePhase && (
                <div className="border-2 border-black bg-white p-4 shadow-[3px_3px_0_0_#FF6B35] w-full">
                    {/* Header */}
                    <div className="flex items-center space-x-3 border-b border-black/10 pb-3 mb-3">
                        <OrangeSpinner className="w-7 h-7" />
                        <div>
                            <h4 className="text-sm font-bold uppercase text-black leading-tight">Creating Architecture Plan</h4>
                            <p className="text-[10px] text-black/40 uppercase tracking-wider">Structuring the foundation for your app</p>
                        </div>
                    </div>

                    {/* Steps List */}
                    <div className="space-y-2.5">
                        {archSteps.map((step) => (
                            <div 
                                key={step.id} 
                                className={`flex items-center space-x-3 text-xs py-1 transition-all ${
                                    step.status === 'done' ? 'text-black/40' :
                                    step.status === 'active' ? 'text-black font-bold' :
                                    'text-black/20'
                                }`}
                            >
                                <div className="flex-shrink-0 flex items-center justify-center w-4 h-4">
                                    {step.status === 'done' ? (
                                        <Check size={12} className="text-[#FF6B35] stroke-[3.5]" />
                                    ) : step.status === 'active' ? (
                                        <span className="w-1.5 h-1.5 bg-[#FF6B35] animate-ping rounded-full" />
                                    ) : (
                                        <span className="w-1 h-1 bg-black/15 rounded-full" />
                                    )}
                                </div>
                                <span className="truncate leading-none">{step.text}</span>
                            </div>
                        ))}
                    </div>

                    {/* Unified Bottom Status Update (NO loader duplicate) */}
                    {statusMessage && (
                        <div className="flex items-center space-x-2 mt-4 pt-3 border-t border-black/10">
                            <span className="text-xs text-black/60 font-medium italic">{statusMessage}</span>
                        </div>
                    )}
                </div>
            )}

            {/* UI UX Phase */}
            {isUiUxPhase && (
                <div className="border-2 border-black bg-white p-4 shadow-[3px_3px_0_0_#00D9FF] w-full">
                    {/* Header */}
                    <div className="flex items-center space-x-3 border-b border-black/10 pb-3 mb-3">
                        <OrangeSpinner className="w-7 h-7" />
                        <div>
                            <h4 className="text-sm font-bold uppercase text-black leading-tight">Creating Perfect UI/UX</h4>
                            <p className="text-[10px] text-black/40 uppercase tracking-wider">Styling and shaping visual designs</p>
                        </div>
                    </div>

                    {/* Steps List */}
                    <div className="space-y-2.5">
                        {uiSteps.map((step) => (
                            <div 
                                key={step.id} 
                                className={`flex items-center space-x-3 text-xs py-1 transition-all ${
                                    step.status === 'done' ? 'text-black/40' :
                                    step.status === 'active' ? 'text-black font-bold' :
                                    'text-black/20'
                                }`}
                            >
                                <div className="flex-shrink-0 flex items-center justify-center w-4 h-4">
                                    {step.status === 'done' ? (
                                        <Check size={12} className="text-[#00D9FF] stroke-[3.5]" />
                                    ) : step.status === 'active' ? (
                                        <span className="w-1.5 h-1.5 bg-[#00D9FF] animate-ping rounded-full" />
                                    ) : (
                                        <span className="w-1 h-1 bg-black/15 rounded-full" />
                                    )}
                                </div>
                                <span className="truncate leading-none">{step.text}</span>
                            </div>
                        ))}
                    </div>

                    {/* Unified Bottom Status Update (NO loader duplicate) */}
                    {statusMessage && (
                        <div className="flex items-center space-x-2 mt-4 pt-3 border-t border-black/10">
                            <span className="text-xs text-black/60 font-medium italic">{statusMessage}</span>
                        </div>
                    )}
                </div>
            )}

            {/* Workspace Setup Phase */}
            {isSetupPhase && (
                <div className="border-2 border-black bg-white p-4 shadow-[3px_3px_0_0_#000] w-full">
                    {/* Header */}
                    <div className="flex items-center space-x-3 border-b border-black/10 pb-3 mb-3">
                        <OrangeSpinner className="w-7 h-7" />
                        <div>
                            <h4 className="text-sm font-bold uppercase text-black leading-tight">Preparing Workspace</h4>
                            <p className="text-[10px] text-black/40 uppercase tracking-wider">Initializing development runtime</p>
                        </div>
                    </div>

                    {/* Progress details */}
                    <div className="space-y-3">
                        <div className="flex items-center space-x-2 text-xs text-black/60 font-medium italic">
                            <span className="leading-none">{statusMessage || 'Initializing...'}</span>
                        </div>
                        
                        <div className="border-2 border-black h-6 bg-white relative overflow-hidden shadow-[2px_2px_0_0_#000] rounded-sm">
                            <motion.div 
                                className="h-full bg-[#FF6B35]" 
                                initial={{ width: '0%' }}
                                animate={{ width: '45%' }}
                                transition={{ duration: 1.5, ease: 'easeOut' }}
                            />
                            <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold tracking-wider text-black uppercase">
                                45% Completed
                            </span>
                        </div>
                    </div>
                </div>
            )}
        </motion.div>
    );
};

export default PlanningStageVisualizer;
