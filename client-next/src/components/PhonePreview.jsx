import React, { useState, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';

export default function PhonePreview({ previewUrl, isGenerating }) {
    const [iframeKey, setIframeKey] = useState(0);
    // Status bar mode: 'light' = white icons, 'dark' = black icons
    // Default to light (white icons) as most apps have dark/colored headers
    const [statusBarMode, setStatusBarMode] = useState('light');

    const handleReload = () => {
        setIframeKey(prev => prev + 1);
    };

    // Listen for messages from the iframe to set status bar style
    useEffect(() => {
        const handleMessage = (event) => {
            if (event.data && event.data.type === 'STATUS_BAR_STYLE') {
                // 'light-content' = white icons (for dark backgrounds)
                // 'dark-content' = black icons (for light backgrounds)
                setStatusBarMode(event.data.style === 'dark-content' ? 'dark' : 'light');
            }
        };

        window.addEventListener('message', handleMessage);
        return () => window.removeEventListener('message', handleMessage);
    }, []);

    // Phone dimensions - optimized to show full content without cutting
    // iPhone 14 Pro resolution: 393 x 852 (logical pixels)
    // We use a scale factor to fit in our display
    // Height reduced ~7% for breathing space between phone and header/footer
    const PHONE_WIDTH = 300;
    const PHONE_HEIGHT = 605; // Reduced from 650 for better layout spacing
    const SCALE = 0.71; // Adjusted scale to maintain proper aspect ratio
    const IFRAME_WIDTH = Math.round(PHONE_WIDTH / SCALE); // ~395px
    const IFRAME_HEIGHT = Math.round(PHONE_HEIGHT / SCALE); // ~855px

    return (
        <div className="relative group">
            {/* Reload Button */}
            <div className="absolute -right-12 top-8 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <button
                    onClick={handleReload}
                    className="p-2 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors backdrop-blur-md border border-white/10"
                    title="Reload App"
                >
                    <RefreshCw size={20} />
                </button>
            </div>

            {/* Phone Frame Container */}
            <div
                className="relative bg-[#1a1a1a] rounded-[3rem] shadow-[0_0_0_4px_#3a3a3a,0_0_0_8px_#1a1a1a,0_25px_50px_-12px_rgba(0,0,0,0.5)] border-[6px] border-[#2a2a2a]"
                style={{ width: `${PHONE_WIDTH}px`, height: `${PHONE_HEIGHT}px` }}
            >

                {/* Premium Side Buttons */}
                <div className="absolute -left-[10px] top-24 w-[4px] h-7 bg-[#3a3a3a] rounded-l-md shadow-sm"></div>
                <div className="absolute -left-[10px] top-40 w-[4px] h-14 bg-[#3a3a3a] rounded-l-md shadow-sm"></div>
                <div className="absolute -left-[10px] top-56 w-[4px] h-14 bg-[#3a3a3a] rounded-l-md shadow-sm"></div>
                <div className="absolute -right-[10px] top-44 w-[4px] h-20 bg-[#3a3a3a] rounded-r-md shadow-sm"></div>

                {/* Screen Content - App fills entire screen */}
                <div className="w-full h-full bg-black rounded-[2.5rem] overflow-hidden relative">

                    {/* Dynamic Island / Notch - This is "hardware", always black */}
                    <div className="absolute top-[10px] left-1/2 transform -translate-x-1/2 w-[90px] h-[26px] bg-black rounded-full z-50 flex items-center justify-center transition-all duration-300">
                        <div className="w-full h-full relative">
                            <div className="absolute right-2.5 top-1/2 transform -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#1a1d26]/80"></div>
                        </div>
                    </div>

                    {/* iOS Status Bar - TRANSPARENT, floats over app content */}
                    <div className={`absolute top-[10px] left-0 right-0 h-[26px] z-40 flex justify-between items-center px-6 pointer-events-none transition-colors duration-300 font-sans ${statusBarMode === 'dark' ? 'text-black' : 'text-white'}`}>
                        <span className="text-[11px] font-semibold tracking-wide leading-none drop-shadow-sm">9:41</span>
                        <div className="flex items-center space-x-1.5">
                            {/* Signal Bars */}
                            <div className="flex items-end space-x-[1px] h-[10px]">
                                <div className={`w-[2.5px] h-[3px] rounded-[0.5px] ${statusBarMode === 'dark' ? 'bg-black' : 'bg-white shadow-sm'}`}></div>
                                <div className={`w-[2.5px] h-[5px] rounded-[0.5px] ${statusBarMode === 'dark' ? 'bg-black' : 'bg-white shadow-sm'}`}></div>
                                <div className={`w-[2.5px] h-[7px] rounded-[0.5px] ${statusBarMode === 'dark' ? 'bg-black' : 'bg-white shadow-sm'}`}></div>
                                <div className={`w-[2.5px] h-[10px] rounded-[0.5px] ${statusBarMode === 'dark' ? 'bg-black' : 'bg-white shadow-sm'}`}></div>
                            </div>

                            {/* Battery Percentage Pill */}
                            <div className={`flex items-center justify-center backdrop-blur-md border rounded-full px-1.5 h-[12px] min-w-[22px] ${statusBarMode === 'dark' ? 'bg-black/10 border-black/20' : 'bg-white/20 border-white/20 shadow-sm'}`}>
                                <span className={`text-[7px] font-bold leading-none ${statusBarMode === 'dark' ? 'text-black' : 'text-white'}`}>100</span>
                            </div>
                        </div>
                    </div>

                    {/* App Content - fills entire screen, app extends behind status bar */}
                    {previewUrl ? (
                        <iframe
                            key={`${previewUrl}-${iframeKey}`}
                            src={previewUrl}
                            className="border-none absolute top-0 left-0"
                            title="App Preview"
                            scrolling="no"
                            style={{
                                width: `${IFRAME_WIDTH}px`,
                                height: `${IFRAME_HEIGHT}px`,
                                transform: `scale(${SCALE})`,
                                transformOrigin: 'top left',
                                backgroundColor: '#000000',
                                borderRadius: '2.5rem',
                                overflow: 'hidden',
                            }}
                            onError={(e) => {
                                console.error('Iframe failed to load:', e);
                            }}
                        />
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full bg-gradient-to-br from-[#0f1116] to-[#1a1d26] text-center p-6">
                            <style>{`
                                @keyframes breathe-icon {
                                    0%, 100% {
                                        opacity: 0.6;
                                        transform: scale(1);
                                    }
                                    50% {
                                        opacity: 1;
                                        transform: scale(1.05);
                                    }
                                }
                                .breathing-icon {
                                    animation: breathe-icon 3s ease-in-out infinite;
                                }
                            `}</style>
                            <div className="w-16 h-16 mb-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shadow-lg breathing-icon">
                                {isGenerating ? (
                                    <div className="w-8 h-8 border-2 border-orange-500/50 border-t-orange-500 rounded-full animate-spin" />
                                ) : (
                                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-red-500 opacity-80" />
                                )}
                            </div>
                            <h3 className="text-white font-medium text-lg mb-2">
                                {isGenerating ? "Building App..." : "Ready to Preview"}
                            </h3>
                            <p className="text-gray-400 text-sm font-light leading-relaxed">
                                {isGenerating
                                    ? "Your AI-generated app is being compiled."
                                    : "Waiting for prompt..."}
                            </p>
                            {!isGenerating && (
                                <p className="text-gray-500 text-xs mt-2 font-light">
                                    Your app will appear here
                                </p>
                            )}
                        </div>
                    )}
                </div>

                {/* Glass Reflection Effect */}
                <div className="absolute inset-0 rounded-[3rem] pointer-events-none ring-1 ring-white/5 bg-gradient-to-tr from-white/5 to-transparent opacity-50"></div>
            </div>
        </div>
    );
}
