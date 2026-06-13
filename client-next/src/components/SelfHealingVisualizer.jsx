"use client";

import React from 'react';
import { motion } from 'framer-motion';

// Custom Concentric Dual Spinner
const OrangeSpinner = ({ className = "w-7 h-7" }) => (
    <div className={`relative ${className} flex-shrink-0 flex items-center justify-center`}>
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

/**
 * SelfHealingVisualizer
 * 
 * Shows a clean status card during self-healing. No error details are shown to the user.
 * - error_detected / healing → Shows a single clean card with animation
 * - success / failed → Returns null (card disappears, healed files show as processing steps,
 *   and any remaining errors go to PhonePreview only)
 */
export default function SelfHealingVisualizer({ state, activeFile }) {
    // Only render during the active healing process. Success/failure are handled
    // elsewhere: healed files appear as processing steps, remaining errors go to phone preview.
    if (!state || state === 'success' || state === 'failed') return null;

    // Both 'error_detected' and 'healing' show the same card —
    // only the progress bar and subtitle text differ.
    const isHealing = state === 'healing';

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="w-full mt-2 font-mono"
        >
            <div className="border-2 border-black bg-white p-4 shadow-[3px_3px_0_0_#FF6B35] w-full">
                {/* Header */}
                <div className="flex items-center space-x-3 border-b border-black/10 pb-3 mb-3">
                    <OrangeSpinner className="w-7 h-7" />
                    <div>
                        <h4 className={`text-sm font-bold uppercase text-black leading-tight ${isHealing ? 'animate-pulse' : ''}`}>
                            {isHealing ? 'Self-Healing in Progress' : 'Build Error Detected'}
                        </h4>
                        <p className="text-[10px] text-black/40 uppercase tracking-wider">
                            {isHealing ? 'Patching source files & verifying compilation' : 'Initializing self-healing engine'}
                        </p>
                    </div>
                </div>

                <div className="space-y-3">
                    <p className="text-xs text-black/60 leading-relaxed font-medium">
                        {isHealing
                            ? 'The AI is synthesizing code fixes and applying patches to resolve the issue automatically.'
                            : 'A compilation issue was found. The AI will automatically analyze and fix it — no action needed from you.'
                        }
                    </p>

                    {isHealing && (
                        <div className="flex items-center space-x-2 bg-black/5 border border-black/10 px-2 py-1.5 rounded text-[11px] text-black/70 font-mono">
                            <span className="flex h-2 w-2 relative">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF6B35] opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF6B35]"></span>
                            </span>
                            <span className="font-bold">{activeFile ? 'HEALING:' : 'STATUS:'}</span>
                            <span className="truncate">{activeFile || 'Analyzing diagnostics & generating patch...'}</span>
                        </div>
                    )}

                    {/* Progress Bar */}
                    <div className="border-2 border-black h-6 bg-white relative overflow-hidden shadow-[2px_2px_0_0_#000] rounded-sm">
                        {isHealing ? (
                            <motion.div
                                className="h-full bg-[#FF6B35]"
                                initial={{ width: '25%' }}
                                animate={{ width: ['30%', '85%', '50%', '95%'] }}
                                transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
                            />
                        ) : (

                            <motion.div
                                className="h-full bg-[#FF6B35]"
                                initial={{ width: '0%' }}
                                animate={{ width: '25%' }}
                                transition={{ duration: 1.2, ease: 'easeOut' }}
                            />
                        )}
                        <span className={`absolute inset-0 flex items-center justify-center text-[10px] font-bold tracking-wider text-black uppercase ${isHealing ? 'animate-pulse' : ''}`}>
                            {isHealing ? 'Repairing files...' : 'Analyzing diagnostics...'}
                        </span>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
