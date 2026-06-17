import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, AlertTriangle, Wrench, X } from 'lucide-react';

export default function PhonePreview({ previewUrl, isGenerating, isRestoring, buildError, onFixError, setBuildError }) {
    const [iframeKey, setIframeKey] = useState(0);
    // Status bar mode: 'light' = white icons, 'dark' = black icons
    // Default to light (white icons) as most apps have dark/colored headers
    const [statusBarMode, setStatusBarMode] = useState('light');
    // Runtime errors captured from the iframe via postMessage
    const [runtimeErrors, setRuntimeErrors] = useState([]);
    const [showErrorDetails, setShowErrorDetails] = useState(false);

    const handleReload = () => {
        setIframeKey(prev => prev + 1);
        setRuntimeErrors([]); // Clear errors on reload
        if (setBuildError) setBuildError(null); // Clear compilation errors on reload
    };

    // Bump iframeKey when previewUrl changes (new generation completed)
    useEffect(() => {
        if (previewUrl) {
            setIframeKey(prev => prev + 1);
            setRuntimeErrors([]); // Clear errors for new app
        }
    }, [previewUrl]);

    // Listen for messages from the iframe (status bar + runtime errors)
    useEffect(() => {
        const handleMessage = (event) => {
            if (!event.data || !event.data.type) return;

            if (event.data.type === 'STATUS_BAR_STYLE') {
                setStatusBarMode(event.data.style === 'dark-content' ? 'dark' : 'light');
            }

            if (event.data.type === 'APP_RUNTIME_ERROR' && event.data.error) {
                const errMsg = event.data.error.message || 'Unknown error';
                // De-duplicate: don't add the same error message twice
                setRuntimeErrors(prev => {
                    if (prev.some(e => e.message === errMsg)) return prev;
                    return [...prev, {
                        message: errMsg,
                        stack: event.data.error.stack || '',
                        timestamp: Date.now()
                    }].slice(-5); // Keep last 5 errors max
                });
            }
        };

        window.addEventListener('message', handleMessage);
        return () => window.removeEventListener('message', handleMessage);
    }, []);

    // Phone dimensions - optimized to show full content without cutting
    // iPhone 14 Pro resolution: 393 x 852 (logical pixels)
    // Scale so that the iframe exactly fills the phone frame with no overflow
    const IFRAME_WIDTH = 393;  // iPhone 14 Pro logical width
    const IFRAME_HEIGHT = 852; // iPhone 14 Pro logical height
    const SCALE = 0.705;       // 852 × 0.705 ≈ 600px, 393 × 0.705 ≈ 277px
    const PHONE_WIDTH = Math.round(IFRAME_WIDTH * SCALE);   // ~277px
    const PHONE_HEIGHT = Math.round(IFRAME_HEIGHT * SCALE); // ~600px

    // Combine all error text for the "Fix" action
    const allErrorText = runtimeErrors.map(e => e.message).join('\n');

    return (
        <div className="relative group">
            {/* Reload Button */}
            <div className="absolute -right-16 top-12 flex flex-col items-center gap-2 z-50">
                <span className="text-[10px] text-black/50 font-bold uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap absolute -top-5">
                    Reload
                </span>
                <button
                    onClick={handleReload}
                    className="p-3 bg-white hover:bg-[#FAF8F3] hover:text-[#FF6B35] text-black shadow-[3px_3px_0_0_#000] rounded-xl border-2 border-black transition-all hover:-translate-y-0.5 active:scale-95 active:shadow-[1px_1px_0_0_#000] active:translate-y-0.5 opacity-80 hover:opacity-100"
                    title="Reload App Preview"
                >
                    <RefreshCw size={18} strokeWidth={2.5} />
                </button>
            </div>

            {/* Phone Frame Container */}
            <div
                className="relative bg-[#1a1a1a] rounded-[3rem] shadow-[0_0_0_4px_#3a3a3a,0_0_0_8px_#1a1a1a,0_25px_50px_-12px_rgba(0,0,0,0.5)] border-[6px] border-[#2a2a2a]"
                style={{ width: `${PHONE_WIDTH}px`, height: `${PHONE_HEIGHT}px`, boxSizing: 'content-box' }}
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
                    {buildError && !previewUrl && !isGenerating && !isRestoring ? (
                        <div className="flex flex-col items-center justify-center h-full bg-gradient-to-br from-[#1a0808] to-[#2a1010] text-center p-6">
                            <div className="w-14 h-14 mb-5 rounded-2xl bg-red-500/15 border border-red-500/30 flex items-center justify-center">
                                <AlertTriangle className="w-7 h-7 text-red-400" />
                            </div>
                            <h3 className="text-white font-semibold text-base mb-2">Build Error</h3>
                            <p className="text-red-300/60 text-xs mb-4">Something went wrong during build</p>
                            <div className="w-full bg-red-950/40 border border-red-500/20 rounded-lg p-3 mb-5 max-h-40 overflow-y-auto text-left">
                                <pre className="text-red-200/80 text-[10px] font-mono whitespace-pre-wrap break-words leading-relaxed">
                                    {buildError}
                                </pre>
                            </div>
                            <button
                                onClick={() => onFixError && onFixError(buildError)}
                                className="px-5 py-2.5 bg-white text-black text-xs font-bold rounded-lg flex items-center gap-2 hover:bg-gray-200 transition-all active:scale-95 shadow-lg"
                            >
                                <Wrench size={14} />
                                Look into this issue
                            </button>
                        </div>
                    ) : previewUrl ? (
                        <iframe
                            key={`${previewUrl}-${iframeKey}`}
                            src={`${previewUrl}${previewUrl.includes('?') ? '&' : '?'}t=${iframeKey}`}
                            className="border-none absolute top-0 left-0 iframe-phone"
                            title="App Preview"
                            scrolling="no"
                            style={{
                                width: `${IFRAME_WIDTH}px`,
                                height: `${IFRAME_HEIGHT}px`,
                                transform: `scale(${SCALE})`,
                                transformOrigin: 'top left',
                                backgroundColor: '#000000',
                                display: 'block',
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
                                {isGenerating || isRestoring ? (
                                    <div className="w-8 h-8 border-2 border-orange-500/50 border-t-orange-500 rounded-full animate-spin" />
                                ) : (
                                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-red-500 opacity-80" />
                                )}
                            </div>
                            <h3 className="text-white font-medium text-lg mb-2">
                                {isGenerating ? "Building App..." : isRestoring ? "Restoring App..." : "Ready to Preview"}
                            </h3>
                            <p className="text-gray-400 text-sm font-light leading-relaxed">
                                {isGenerating
                                    ? "Your AI-generated app is being compiled."
                                    : isRestoring
                                    ? "Restoring project state from history."
                                    : "Waiting for prompt..."}
                            </p>
                            {!isGenerating && !isRestoring && (
                                <p className="text-gray-500 text-xs mt-2 font-light">
                                    Your app will appear here
                                </p>
                            )}
                        </div>
                    )}

                    {/* Build Error Overlay — shown when preview URL exists but bundler has errors */}
                    {buildError && previewUrl && !isGenerating && !isRestoring && (
                        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/85 backdrop-blur-sm text-center p-5">
                            <div className="w-12 h-12 mb-4 rounded-xl bg-red-500/15 border border-red-500/30 flex items-center justify-center">
                                <AlertTriangle className="w-6 h-6 text-red-400" />
                            </div>
                            <h3 className="text-white font-semibold text-sm mb-1.5">Bundle Error</h3>
                            <p className="text-red-300/50 text-[10px] mb-3">The app couldn't compile correctly</p>
                            <div className="w-full bg-red-950/50 border border-red-500/20 rounded-lg p-2.5 mb-4 max-h-36 overflow-y-auto text-left">
                                <pre className="text-red-200/80 text-[9px] font-mono whitespace-pre-wrap break-words leading-relaxed">
                                    {buildError}
                                </pre>
                            </div>
                            <button
                                onClick={() => onFixError && onFixError(buildError)}
                                className="px-4 py-2 bg-white text-black text-[11px] font-bold rounded-lg flex items-center gap-1.5 hover:bg-gray-200 transition-all active:scale-95 shadow-lg"
                            >
                                <Wrench size={12} />
                                Fix this error
                            </button>
                        </div>
                    )}

                    {/* Runtime Error Banner - overlays the iframe, doesn't replace it */}
                    {runtimeErrors.length > 0 && previewUrl && !buildError && (
                        <div className="absolute bottom-0 left-0 right-0 z-50">
                            {/* Error details panel (expandable) */}
                            {showErrorDetails && (
                                <div className="bg-black/95 backdrop-blur-md border-t border-red-500/30 p-3 max-h-48 overflow-y-auto">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-red-400 text-[10px] font-bold uppercase tracking-wider">
                                            {runtimeErrors.length} Error{runtimeErrors.length > 1 ? 's' : ''} Detected
                                        </span>
                                        <button
                                            onClick={() => setShowErrorDetails(false)}
                                            className="text-white/50 hover:text-white"
                                        >
                                            <X size={12} />
                                        </button>
                                    </div>
                                    {runtimeErrors.map((err, i) => (
                                        <div key={i} className="bg-red-950/50 border border-red-500/15 rounded p-2 mb-1.5 last:mb-0">
                                            <p className="text-red-200/80 text-[9px] font-mono leading-relaxed break-words">
                                                {err.message}
                                            </p>
                                        </div>
                                    ))}
                                    <button
                                        onClick={() => {
                                            setShowErrorDetails(false);
                                            onFixError && onFixError(allErrorText);
                                        }}
                                        className="mt-2 w-full py-2 bg-white text-black text-[10px] font-bold rounded flex items-center justify-center gap-1.5 hover:bg-gray-200 transition-all active:scale-[0.98]"
                                    >
                                        <Wrench size={11} />
                                        Fix {runtimeErrors.length > 1 ? 'these errors' : 'this error'}
                                    </button>
                                </div>
                            )}

                            {/* Compact error indicator bar */}
                            {!showErrorDetails && (
                                <button
                                    onClick={() => setShowErrorDetails(true)}
                                    className="w-full bg-red-600/90 backdrop-blur-md py-2 px-3 flex items-center justify-between hover:bg-red-600 transition-colors"
                                >
                                    <div className="flex items-center gap-1.5">
                                        <AlertTriangle size={11} className="text-white" />
                                        <span className="text-white text-[10px] font-bold">
                                            {runtimeErrors.length} runtime error{runtimeErrors.length > 1 ? 's' : ''}
                                        </span>
                                    </div>
                                    <span className="text-white/70 text-[9px]">Tap to view</span>
                                </button>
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
