"use client";

// Force dynamic rendering to prevent SSR prerender issues with Firebase auth
export const dynamic = 'force-dynamic';

import React, { Suspense } from "react";
import { useGeneration } from "@/context/GenerationContext";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, History, Library, ShoppingCart, Smartphone, Code, Minimize2, Maximize2, Send, Layers, Grid, Square, Lock, Check, Sparkles, ArrowLeft, Database, Zap, Crown } from "lucide-react";
import { auth } from "@/firebase/firebaseconfig";
import { convexService } from "@/services/convexService";
import { clientPaymentService } from "@/services/paymentService";
import CartSidebar from "@/components/CartSidebar";
import { projectService } from "@/services/projectService";
import PhonePreview from "@/components/PhonePreview";
import CodeViewer from "@/components/CodeViewer";
import ComponentShowcase from "@/components/ComponentShowcase";
import PlanningStageVisualizer from "@/components/PlanningStageVisualizer";
import SelfHealingVisualizer from "@/components/SelfHealingVisualizer";

import SagaWalkLogo from "@/components/SagaWalkLogo";
import ProfileDropdown from "@/components/ProfileDropdown";

// Component Library categories
const categories = {
    buttons: { title: 'Buttons', icon: <Square size={16} strokeWidth={2.5} /> },
    cards: { title: 'Cards', icon: <Layers size={16} strokeWidth={2.5} /> },
    tabbar: { title: 'Tab Bars', icon: <Grid size={16} strokeWidth={2.5} /> },
    auth: { title: 'Auth', icon: <Lock size={16} strokeWidth={2.5} /> },
};
const categoryKeys = Object.keys(categories);

// Simple temp ID - crypto.randomUUID() is already cryptographically secure
const generateTempId = () => `temp_${crypto.randomUUID()}`;

// Inner component that uses useSearchParams
function AiAppStudioInner() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [input, setInput] = useState("");
    // viewMode: 'phone' | 'components' | 'code'
    const [viewMode, setViewMode] = useState('phone');
    const [activeCategory, setActiveCategory] = useState(categoryKeys[0]);
    const [toast, setToast] = useState({ isVisible: false, componentName: '' });
    const [cartBounce, setCartBounce] = useState(false);
    const [user, setUser] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);
    const [accessReady, setAccessReady] = useState(false);
    const [showCart, setShowCart] = useState(false);
    const [cart, setCart] = useState([]);

    const {
        messages,
        setMessages,
        isGenerating,
        currentRequestId,
        previewUrl,
        setPreviewUrl,
        error,
        setError,
        buildError,
        setBuildError,
        handleprompt,
        currentConversationId,
        setCurrentConversationId,
        loadConversationFromHistory,
        isLoadingConversation,
        isRestoring,
        streamedFiles,
        setStreamedFiles,
        convexEnabled,
        setConvexEnabled
    } = useGeneration();

    // Convex connection state
    const [convexConnected, setConvexConnected] = useState(false);
    const [convexLoading, setConvexLoading] = useState(false);

    // Subscription state
    const [subscriptionStatus, setSubscriptionStatus] = useState(null);
    const [subscriptionLoading, setSubscriptionLoading] = useState(true);

    // Usage tracking
    const [usageData, setUsageData] = useState(null);
    const [showUpgradeModal, setShowUpgradeModal] = useState(false);

    // Resize functionality state
    const [chatWidth, setChatWidth] = useState(450);
    const [isResizing, setIsResizing] = useState(false);
    const [isMaximized, setIsMaximized] = useState(false);
    const resizeRef = useRef(null);
    const chatRef = useRef(null);

    // Collapsible state for operations (files/folders/commands)
    const [expandedOps, setExpandedOps] = useState(new Set());
    const messagesEndRef = useRef(null);
    const messagesContainerRef = useRef(null);
    const textareaRef = useRef(null);

    const isUserScrolledOffBottom = useRef(false);
    const isAutoScrolling = useRef(false);
    const scrollTimeoutRef = useRef(null);

    const handleScroll = useCallback(() => {
        if (isAutoScrolling.current) return;

        const container = messagesContainerRef.current;
        if (!container) return;

        const { scrollTop, scrollHeight, clientHeight } = container;
        const distanceToBottom = scrollHeight - scrollTop - clientHeight;
        isUserScrolledOffBottom.current = distanceToBottom > 150;
    }, []);

    const scrollToBottom = () => {
        isAutoScrolling.current = true;
        isUserScrolledOffBottom.current = false; // Reset the manual scroll flag since we are forcing it to the bottom
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });

        clearTimeout(scrollTimeoutRef.current);
        scrollTimeoutRef.current = setTimeout(() => {
            isAutoScrolling.current = false;
        }, 1000);
    };

    useEffect(() => {
        const container = messagesContainerRef.current;
        if (!container) return;

        const lastMessage = messages[messages.length - 1];

        // Always scroll on new user message or if user hasn't deliberately scrolled up
        if (lastMessage?.role === 'user' || !isUserScrolledOffBottom.current) {
            setTimeout(() => {
                scrollToBottom();
            }, 100);
        }
    }, [messages, isGenerating, expandedOps]);

    // Resize handlers
    const handleMouseDown = useCallback((e) => {
        e.preventDefault();
        setIsResizing(true);
    }, []);

    const handleMouseMove = useCallback((e) => {
        if (isResizing) {
            const newWidth = Math.min(Math.max(e.clientX, 300), window.innerWidth * 0.7);
            setChatWidth(newWidth);
        }
    }, [isResizing]);

    const handleMouseUp = useCallback(() => {
        setIsResizing(false);
    }, []);

    const toggleMaximize = () => {
        setIsMaximized(!isMaximized);
        setChatWidth(isMaximized ? 380 : window.innerWidth * 0.5);
    };

    useEffect(() => {
        if (isResizing) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
            document.body.style.cursor = 'col-resize';
            document.body.style.userSelect = 'none';
        } else {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
        }

        return () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
        };
    }, [isResizing, handleMouseMove, handleMouseUp]);

    // Auth gate: never render or hydrate builder state until Firebase has answered.
    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((user) => {
            if (user) {
                setUser(user);
                setError(null);
            } else {
                setUser(null);
                setAccessReady(false);
                router.replace('/login');
            }
            setAuthLoading(false);
        });

        return () => {
            unsubscribe();
        };
    }, [router, setError]);

    // Payment gate: fail closed. The builder unlocks only after the server confirms an active subscription.
    useEffect(() => {
        if (authLoading || !user) return;

        let cancelled = false;

        const checkStatuses = async () => {
            setSubscriptionLoading(true);
            setAccessReady(false);

            try {
                const subStatus = await clientPaymentService.getSubscriptionStatus();
                if (cancelled) return;

                setSubscriptionStatus(subStatus);

                if (!subStatus.hasSubscription) {
                    console.log('⚠️ No subscription found, redirecting to pricing');
                    router.replace('/pricing');
                    return;
                }

                setAccessReady(true);

                try {
                    const usage = await clientPaymentService.getUsage();
                    if (!cancelled) setUsageData(usage);
                } catch (err) {
                    console.log('Usage check:', err.message);
                }

                try {
                    const status = await convexService.getStatus();
                    if (!cancelled) setConvexConnected(status.connected);
                } catch (err) {
                    console.log('Convex status check:', err.message);
                }
            } catch (err) {
                if (!cancelled) {
                    console.log('Subscription check failed:', err.message);
                    setSubscriptionStatus(null);
                    router.replace('/pricing');
                }
            } finally {
                if (!cancelled) {
                    setSubscriptionLoading(false);
                }
            }
        };

        checkStatuses();

        return () => {
            cancelled = true;
        };
    }, [authLoading, user, router]);

    // Builder state is initialized only after both auth and payment gates pass.
    useEffect(() => {
        if (!accessReady || !user) return;

        const conversationId = searchParams.get('conversation');
        if (conversationId) {
            console.log('💬 AppBuilder: Loading conversation from URL:', conversationId);
            loadConversationFromHistory(conversationId, user);
            sessionStorage.removeItem('tempProjectId');
            return;
        }

        const shouldStartNew = sessionStorage.getItem('startNewChat');
        if (shouldStartNew) {
            sessionStorage.removeItem('startNewChat');
            setMessages([{ id: 1, role: "assistant", text: "Welcome! Let's build something beautiful. I'm here to help you create amazing mobile applications with just simple descriptions. What would you like to build today?" }]);
            setPreviewUrl(null);
            setStreamedFiles([]);
            setBuildError(null);
        }

        let tempId = sessionStorage.getItem('tempProjectId');
        if (!tempId) {
            tempId = generateTempId();
            sessionStorage.setItem('tempProjectId', tempId);
            console.log('✨ AppBuilder: No conversation found, creating temporary project ID:', tempId);
        }
        setCurrentConversationId(tempId);
        // Builder initialization must run after access unlocks; context setters are intentionally omitted.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [accessReady, user, searchParams]);

    const handleConvexToggle = async () => {
        if (!convexConnected) {
            // Start OAuth flow if not connected
            setConvexLoading(true);
            try {
                const success = await convexService.connect();
                if (success) {
                    setConvexConnected(true);
                    setConvexEnabled(true);
                }
            } catch (err) {
                console.error('Convex connect error:', err.message);
            } finally {
                setConvexLoading(false);
            }
        } else {
            // Toggle on/off if already connected
            setConvexEnabled(!convexEnabled);
        }
    };

    useEffect(() => {
        if (currentConversationId) {
            const project = projectService.getProject(currentConversationId);
            setCart(project);
        }
    }, [currentConversationId, messages]);

    const handleRemoveFromCart = (componentId) => {
        projectService.removeComponent(currentConversationId, componentId);
        const project = projectService.getProject(currentConversationId);
        setCart(project);
    };


    const handleSend = () => {
        if (!accessReady || !subscriptionStatus?.hasSubscription) {
            router.replace('/pricing');
            return;
        }

        // Check usage limits before sending
        if (usageData && usageData.limitReached) {
            setShowUpgradeModal(true);
            return;
        }
        handleprompt(input, user);
        setInput("");
        if (textareaRef.current) {
            textareaRef.current.style.height = '120px';
        }
        // Refresh usage data after sending
        setTimeout(async () => {
            try {
                const usage = await clientPaymentService.getUsage();
                setUsageData(usage);
            } catch (e) { /* ignore */ }
        }, 5000);
    };

    const handleOpenComponents = () => {
        setViewMode(viewMode === 'components' ? 'phone' : 'components');
    };

    const showToast = useCallback((componentName) => {
        setToast({ isVisible: true, componentName });
        setTimeout(() => {
            setToast({ isVisible: false, componentName: '' });
        }, 2500);
    }, []);

    const handleAddToCart = useCallback((componentName) => {
        if (currentConversationId) {
            const updatedProject = projectService.getProject(currentConversationId);
            setCart(updatedProject);
            showToast(componentName || 'Component');
            setCartBounce(true);
            setTimeout(() => setCartBounce(false), 600);
        }
    }, [currentConversationId, showToast]);

    const handleOpenCart = () => {
        let id = currentConversationId;
        if (!id) {
            id = sessionStorage.getItem('tempProjectId') || generateTempId();
            sessionStorage.setItem('tempProjectId', id);
            setCurrentConversationId(id);
        }
        setShowCart(!showCart);
    };

    if (authLoading || subscriptionLoading || !accessReady) {
        return (
            <div className="h-screen bg-[#FAF8F3] flex items-center justify-center">
                <div className="border-4 border-black bg-white p-8 shadow-[8px_8px_0_0_#000]">
                    <div className="flex items-center space-x-4">
                        <div className="w-8 h-8 border-4 border-[#FF6B35] border-t-transparent animate-spin" />
                        <span className="font-mono text-sm font-bold uppercase tracking-widest">Checking access...</span>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="h-screen bg-[#FAF8F3] text-black overflow-hidden font-mono">
            {/* TE CUSTOM STYLES */}
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=DM+Mono:wght@300;400;500&display=swap');
        
        * {
          font-family: 'DM Mono', 'Space Mono', monospace !important;
        }
        
        .te-grid-bg {
          background-image: 
            linear-gradient(to right, rgba(224, 221, 213, 0.6) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(224, 221, 213, 0.6) 1px, transparent 1px);
          background-size: 20px 20px;
        }
        
        .te-chat-bg {
          background: #FAF8F3;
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
        
        .te-button-active {
          background: #FF6B35 !important;
          color: #FAF8F3 !important;
          box-shadow: 3px 3px 0 0 #000;
        }
        
        .te-display {
          background: #1A1A1A;
          border: 3px solid #000;
          box-shadow: inset 0 0 10px rgba(0,0,0,0.5);
        }
        
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #E0DDD5;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #000;
          border-radius: 0;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #333;
        }
        
        .te-dot-matrix {
          background-image: radial-gradient(circle, #000 1px, transparent 1px);
          background-size: 4px 4px;
          opacity: 0.05;
        }

        .premium-input-glass {
          background: rgba(255, 255, 255, 0.7);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.3);
          box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.07);
        }

        .premium-focus-glow:focus-within {
          box-shadow: 0 0 0 2px rgba(255, 107, 53, 0.2), 0 0 15px rgba(255, 107, 53, 0.1);
          border-color: #FF6B35 !important;
        }

        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>

            {/* Error Display - TE Style */}
            {error && (
                <motion.div
                    initial={{ opacity: 0, y: -50 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -50 }}
                    className="fixed top-16 left-1/2 transform -translate-x-1/2 z-[60] max-w-md w-full mx-4"
                >
                    <div className="te-pixel-border bg-[#FF6B35] text-white px-6 py-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <div className="w-4 h-4 bg-white" />
                                <p className="text-sm font-bold uppercase tracking-wider">{error}</p>
                            </div>
                            <button
                                onClick={() => setError(null)}
                                className="ml-3 hover:opacity-70 transition-opacity"
                            >
                                <X className="w-5 h-5" strokeWidth={3} />
                            </button>
                        </div>
                    </div>
                </motion.div>
            )}

            {/* Usage Limit Upgrade Modal — shown when free user tries to send another prompt */}
            {showUpgradeModal && (
                <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="relative max-w-lg w-full"
                    >
                        <div className="bg-[#FAF8F3] border-4 border-black shadow-[8px_8px_0_0_#FF6B35]">
                            {/* Orange Bar */}
                            <div className="h-3 bg-[#FF6B35]" />

                            {/* Close button */}
                            <button
                                onClick={() => setShowUpgradeModal(false)}
                                className="absolute top-6 right-4 p-1 hover:bg-black/10 transition-colors"
                            >
                                <X size={18} strokeWidth={3} />
                            </button>

                            <div className="p-8 text-center space-y-6">
                                {/* Icon */}
                                <div className="inline-flex items-center justify-center w-16 h-16 border-3 border-black bg-[#00D9FF]">
                                    <Crown size={28} strokeWidth={2.5} className="text-black" />
                                </div>

                                {/* Title */}
                                <div>
                                    <h2 className="text-2xl font-bold uppercase tracking-tighter text-black mb-2">
                                        Free Build Used
                                    </h2>
                                    <p className="text-sm text-black/60 font-mono leading-relaxed">
                                        You&apos;ve used your free app build. Upgrade to a paid plan for unlimited generation, follow-up prompts, and full code export.
                                    </p>
                                </div>

                                {/* CTA */}
                                <button
                                    onClick={() => router.push('/pricing')}
                                    className="w-full py-4 bg-[#FF6B35] text-white border-2 border-black font-bold uppercase tracking-widest text-sm hover:bg-[#FF8F5C] hover:shadow-[4px_4px_0_0_#000] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all"
                                >
                                    Upgrade Now →
                                </button>

                                <p className="text-[10px] text-black/40 font-mono">
                                    You can still view your existing app below
                                </p>
                            </div>

                            {/* Cyan Accent */}
                            <div className="absolute bottom-0 right-0 w-8 h-8 bg-[#00D9FF]" />
                        </div>
                    </motion.div>
                </div>
            )}

            {/* Right Header - Fixed at Top, offset by chat width */}
            <div
                className="fixed top-0 right-0 bg-[#FAF8F3] z-50"
                style={{ left: chatWidth }}
            >
                <div className="flex items-center justify-end px-4 h-[50px] border-b-3 border-black">
                    {/* Right Side Controls */}
                    <div className="flex items-center space-x-2">
                        {/* History Button */}
                        <button
                            onClick={() => router.push('/history')}
                            className="te-button px-3 py-2 text-xs font-bold"
                        >
                            <History className="w-4 h-4" strokeWidth={2.5} />
                        </button>

                        <div className="w-px h-8 bg-black mx-2" />

                        {/* View Toggle */}
                        <div className="flex items-center gap-2">
                            {/* Preview - icon only, compact */}
                            <button
                                onClick={() => setViewMode('phone')}
                                className="te-button px-3 py-2 text-xs font-bold"
                                style={viewMode === 'phone' ? { background: '#FF6B35', color: '#fff', boxShadow: '3px 3px 0 0 #000' } : {}}
                            >
                                <Smartphone className="w-4 h-4" strokeWidth={2.5} />
                            </button>

                            {/* Components - bigger, with label to stand out */}
                            <button
                                onClick={() => setViewMode('components')}
                                className="te-button px-5 py-2 text-xs font-bold flex items-center gap-2"
                                style={viewMode === 'components' ? { background: '#FF6B35', color: '#fff', boxShadow: '3px 3px 0 0 #000' } : {}}
                            >
                                <Library className="w-4 h-4" strokeWidth={2.5} />
                                <span>COMPONENTS</span>
                            </button>

                            {/* Code - icon only, compact */}
                            <button
                                onClick={() => setViewMode('code')}
                                className="te-button px-3 py-2 text-xs font-bold"
                                style={viewMode === 'code' ? { background: '#FF6B35', color: '#fff', boxShadow: '3px 3px 0 0 #000' } : {}}
                            >
                                <Code className="w-4 h-4" strokeWidth={2.5} />
                            </button>

                        </div>

                        <div className="w-px h-8 bg-black mx-2" />

                        {/* Profile Dropdown */}
                        <ProfileDropdown user={user} />
                    </div>
                </div>
            </div>

            {/* Chat Sidebar - Merged with Header */}
            <AnimatePresence>
                {true && (
                    <motion.div
                        ref={chatRef}
                        initial={{ x: -320, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: -320, opacity: 0 }}
                        transition={{ type: "spring", damping: 25, stiffness: 200 }}
                        style={{
                            width: chatWidth,
                            transition: isResizing ? 'none' : 'width 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                        }}
                        className={`fixed left-0 top-0 bottom-0 flex flex-col bg-[#FAF8F3] border-r-4 border-black z-40 overflow-hidden ${isResizing ? 'select-none' : ''
                            }`}
                    >
                        {/* Merged Header Section - SagaWalk Branding */}
                        <div className="flex-shrink-0 flex items-center px-4 border-b-3 border-black h-[50px]">
                            <SagaWalkLogo className="w-6 h-6" textSize="text-[11px]" />
                        </div>

                        {/* Conversation Loading Overlay */}
                        {(isLoadingConversation || isRestoring) && (
                            <div className="absolute inset-0 bg-[#FAF8F3]/95 flex items-center justify-center z-50">
                                <div className="te-pixel-border bg-[#1A1A1A] p-8">
                                    <div className="flex items-center space-x-4">
                                        <div className="w-8 h-8 border-4 border-[#00D9FF] border-t-transparent animate-spin" style={{ borderRadius: 0 }} />
                                        <div>
                                            <span className="text-[#00D9FF] text-xs font-bold uppercase tracking-widest block">
                                                {isLoadingConversation ? 'LOADING...' : 'RESTORING...'}
                                            </span>
                                            <span className="text-[#00D9FF] text-[10px] opacity-50 block mt-1">
                                                PLEASE WAIT
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Messages Container */}
                        <div
                            ref={messagesContainerRef}
                            onScroll={handleScroll}
                            className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-[#FAF8F3] relative"
                        >
                            {messages.map((msg, index) => (
                                <motion.div
                                    key={msg.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{
                                        duration: 0.2,
                                        delay: index * 0.05,
                                    }}
                                    className="flex justify-end"
                                >
                                    <div className={`relative ${msg.role === "user" ? "max-w-[80%]" : "max-w-[95%] w-full"}`}>
                                        {/* Message Container */}
                                        <div className={`te-pixel-border p-4 break-words ${msg.role === "user"
                                            ? "bg-[#FF6B35] text-white"
                                            : msg.isError
                                                ? "bg-[#FF6B35]/10 border-[#FF6B35]"
                                                : "bg-white"
                                            }`}>
                                            {msg.statusMessage && (msg.introText || msg.text) && (
                                                <div className="flex items-center space-x-2 mb-3 pb-2 border-b-2 border-current/20">
                                                    <div className="w-2 h-2 bg-[#00D9FF] animate-pulse" />
                                                    <span className="text-[10px] uppercase tracking-wider">{msg.statusMessage}</span>
                                                </div>
                                            )}

                                            {/* Message Content */}
                                            <div className="text-sm leading-relaxed font-medium break-words whitespace-pre-wrap">
                                                {msg.role === 'assistant' && !msg.introText && !msg.text && msg.statusMessage && !msg.selfHealingState && (
                                                    <PlanningStageVisualizer statusMessage={msg.statusMessage} />
                                                )}

                                                {msg.introText && (
                                                    <div className="mb-3">
                                                        {msg.introText.split('\n').map((line, lineIndex) => {
                                                            if (line.trim() === '') return <div key={lineIndex} className="h-2" />;
                                                            return (
                                                                <div key={lineIndex} className="mb-1">
                                                                    {line}
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                )}

                                                {!msg.introText && !msg.conclusionText && msg.text && (
                                                    <div>
                                                        {msg.text.split('\n').map((line, lineIndex) => {
                                                            if (line.trim() === '') return <div key={lineIndex} className="h-2" />;

                                                            if (line.trim().startsWith('- ') || line.trim().startsWith('• ')) {
                                                                return (
                                                                    <div key={lineIndex} className="flex items-start space-x-2 mb-1">
                                                                        <span className="mt-1">▪</span>
                                                                        <span className="flex-1">{line.replace(/^[\s]*[-•]\s*/, '')}</span>
                                                                    </div>
                                                                );
                                                            }

                                                            const numberedMatch = line.match(/^\s*(\d+\.)\s*(.*)$/);
                                                            if (numberedMatch) {
                                                                return (
                                                                    <div key={lineIndex} className="flex items-start space-x-2 mb-1">
                                                                        <span className="font-black">{numberedMatch[1]}</span>
                                                                        <span className="flex-1">{numberedMatch[2]}</span>
                                                                    </div>
                                                                );
                                                            }

                                                            return (
                                                                <div key={lineIndex} className="mb-1">
                                                                    {line}
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Processing Steps */}
                                            {msg.processingSteps && msg.processingSteps.length > 0 && (
                                                <div className="mt-4 pt-3 border-t-2 border-current/20">
                                                    <div className="flex items-center justify-between mb-3">
                                                        <div className="flex items-center space-x-2">
                                                            <div className="w-3 h-3 bg-[#FF6B35]" />
                                                            <span className="text-[10px] font-bold uppercase tracking-wider">OPERATIONS</span>
                                                        </div>
                                                        <button
                                                            onClick={() => setExpandedOps(prev => {
                                                                const n = new Set(prev);
                                                                if (n.has(msg.id)) { n.delete(msg.id); } else { n.add(msg.id); }
                                                                return n;
                                                            })}
                                                            className="text-[10px] font-bold uppercase tracking-wider hover:opacity-70"
                                                        >
                                                            [{msg.processingSteps.length}] {(expandedOps.has(msg.id) || msg.isStreaming) ? '▼' : '▶'}
                                                        </button>
                                                    </div>

                                                    {(expandedOps.has(msg.id) || msg.isStreaming) && (
                                                        <>
                                                            {/* Progress Bar */}
                                                            <div className="mb-3 border-2 border-black h-3 bg-white relative overflow-hidden">
                                                                <motion.div
                                                                    className="h-full bg-[#00D9FF]"
                                                                    initial={{ width: '0%' }}
                                                                    animate={{
                                                                        width: msg.isComplete
                                                                            ? '100%'
                                                                            : `${(msg.processingSteps.length / (msg.processingSteps.length + 2)) * 100}%`
                                                                    }}
                                                                    transition={{ duration: 0.3 }}
                                                                />
                                                            </div>

                                                            {/* Steps List */}
                                                            <div className="space-y-2">
                                                                {msg.processingSteps.map((step, stepIndex) => (
                                                                    <motion.div
                                                                        key={step.id}
                                                                        initial={{ opacity: 0, x: -10 }}
                                                                        animate={{ opacity: 1, x: 0 }}
                                                                        transition={{ delay: stepIndex * 0.05 }}
                                                                        className="flex items-center space-x-2 bg-white/50 border-2 border-black p-2"
                                                                    >
                                                                        <div className={`w-4 h-4 border-2 border-black flex-shrink-0 ${step.type === 'folder' ? 'bg-[#FFD700]' :
                                                                            step.type === 'file' ? 'bg-[#00D9FF]' :
                                                                                step.type === 'shell' ? 'bg-[#FF6B35]' :
                                                                                    'bg-white'
                                                                            }`} />
                                                                        <div className="flex-1 min-w-0">
                                                                            <p className="text-[10px] font-bold truncate">
                                                                                {step.message.replace(/^[📁📄⚡🔧]\s*/, '')}
                                                                            </p>
                                                                            <span className="text-[8px] opacity-50 uppercase tracking-wider">
                                                                                {step.type === 'folder' ? 'DIR' :
                                                                                    step.type === 'file' ? 'FILE' :
                                                                                        step.type === 'shell' ? 'CMD' : 'PROC'}
                                                                            </span>
                                                                        </div>
                                                                        <div className={`w-2 h-2 flex-shrink-0 ${stepIndex === msg.processingSteps.length - 1 && !msg.isComplete
                                                                            ? 'bg-[#FF6B35] animate-pulse'
                                                                            : 'bg-[#00D9FF]'
                                                                            }`} />
                                                                    </motion.div>
                                                                ))}
                                                            </div>
                                                        </>
                                                    )}
                                                </div>
                                            )}

                                            {msg.conclusionText && (
                                                <div className="mt-4 pt-3 border-t-2 border-current/20">
                                                    <div className="flex items-center space-x-2 mb-2">
                                                        <div className="w-3 h-3 bg-[#00D9FF]" />
                                                        <span className="text-[10px] font-bold uppercase tracking-wider">SUMMARY</span>
                                                    </div>
                                                    <div className="text-sm leading-relaxed">
                                                        {msg.conclusionText.split('\n').map((line, lineIndex) => {
                                                            if (line.trim() === '') return <div key={lineIndex} className="h-2" />;
                                                            return <div key={lineIndex} className="mb-1">{line}</div>;
                                                        })}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Self-Healing Card — appears after operations, after conclusion */}
                                            {msg.selfHealingState && (
                                                <div className="mt-4 pt-3 border-t-2 border-current/20">
                                                    <SelfHealingVisualizer 
                                                        state={msg.selfHealingState}
                                                        errorLogs={msg.selfHealingError}
                                                        healingDetails={msg.selfHealingDetails}
                                                        activeFile={msg.selfHealingActiveFile}
                                                    />
                                                </div>
                                            )}

                                            {/* Streaming Indicator */}
                                            {msg.isStreaming && (
                                                <div className="mt-4 pt-3 border-t-2 border-current/20">
                                                    <div className="flex items-center space-x-3">
                                                        <div className="flex space-x-1">
                                                            <div className="w-2 h-2 bg-current animate-pulse" style={{ animationDelay: '0s' }} />
                                                            <div className="w-2 h-2 bg-current animate-pulse" style={{ animationDelay: '0.2s' }} />
                                                            <div className="w-2 h-2 bg-current animate-pulse" style={{ animationDelay: '0.4s' }} />
                                                        </div>
                                                        <span className="text-[10px] font-bold uppercase tracking-wider">PROCESSING...</span>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Completion Indicator */}
                                            {msg.isComplete && msg.expoUrl && (
                                                <motion.div
                                                    initial={{ opacity: 0 }}
                                                    animate={{ opacity: 1 }}
                                                    className="mt-4 pt-3 border-t-2 border-current/20"
                                                >
                                                    <div className="bg-[#00D9FF] border-2 border-black p-3">
                                                        <div className="flex items-center justify-between mb-2">
                                                            <div className="flex items-center space-x-2">
                                                                <div className="w-3 h-3 bg-white" />
                                                                <span className="text-[10px] font-black uppercase tracking-wider text-black">
                                                                    APP READY
                                                                </span>
                                                            </div>
                                                            <div className="bg-white px-2 py-1 text-[8px] font-black uppercase border border-black">
                                                                LIVE
                                                            </div>
                                                        </div>
                                                        <a
                                                            href={msg.expoUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="te-button w-full text-center py-2 text-[10px] font-black bg-white hover:bg-[#FAF8F3] block"
                                                        >
                                                            LAUNCH APP →
                                                        </a>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}

                            {/* Typing Indicator */}
                            {isGenerating && !messages.some(msg => msg.role === 'assistant' && msg.isStreaming) && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="flex justify-start"
                                >
                                    <div className="te-pixel-border bg-white p-4">
                                        <div className="flex items-center space-x-3">
                                            <div className="w-3 h-3 bg-[#00D9FF]" />
                                            <div className="flex space-x-1">
                                                <div className="w-2 h-2 bg-black animate-bounce" style={{ animationDelay: '0s' }} />
                                                <div className="w-2 h-2 bg-black animate-bounce" style={{ animationDelay: '0.2s' }} />
                                                <div className="w-2 h-2 bg-black animate-bounce" style={{ animationDelay: '0.4s' }} />
                                            </div>
                                            <span className="text-[10px] font-bold uppercase tracking-wider">AI THINKING</span>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                            <div ref={messagesEndRef} />
                        </div> {/* This closes the main chat content div */}

                        {/* Input Area - Retro/TE Style with Premium Mechanics */}
                        <div className="p-4 border-t-4 border-black bg-[#E0DDD5]">
                            <div className="relative">
                                <textarea
                                    ref={textareaRef}
                                    value={input}
                                    onChange={(e) => {
                                        setInput(e.target.value);
                                        // Auto-grow height starting from baseline
                                        e.target.style.height = 'auto';
                                        e.target.style.height = Math.max(120, e.target.scrollHeight) + 'px';
                                    }}
                                    onKeyPress={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey) {
                                            e.preventDefault();
                                            handleSend();
                                        }
                                    }}
                                    placeholder={usageData?.limitReached ? "UPGRADE TO SEND MORE PROMPTS..." : "DESCRIBE YOUR APP..."}
                                    rows="1"
                                    className={`w-full bg-white border-2 border-black p-4 pr-16 text-sm font-medium leading-relaxed placeholder-black/20 focus:outline-none focus:border-black/40 resize-none hide-scrollbar min-h-[120px] max-h-[400px] shadow-[2px_2px_0_0_rgba(0,0,0,0.05)] transition-all duration-200 ${usageData?.limitReached ? 'opacity-60 cursor-not-allowed' : ''}`}
                                    disabled={isGenerating || usageData?.limitReached}
                                />

                                {/* Send / Upgrade Button */}
                                <button
                                    onClick={usageData?.limitReached ? () => setShowUpgradeModal(true) : handleSend}
                                    disabled={isGenerating || (!usageData?.limitReached && !input.trim())}
                                    className={`absolute bottom-5 right-5 flex items-center justify-center p-2 transition-all duration-200 border-2 ${usageData?.limitReached
                                            ? 'bg-[#FF6B35] border-[#FF6B35] text-white hover:bg-[#FF8F5C] cursor-pointer'
                                            : !isGenerating && input.trim()
                                                ? 'bg-black border-black text-white hover:bg-[#FF6B35] hover:border-[#FF6B35] hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_#000]'
                                                : 'bg-transparent border-transparent text-black/20 cursor-not-allowed'
                                        }`}
                                >
                                    {isGenerating ? (
                                        <div className="w-4 h-4 border-2 border-current border-t-transparent animate-spin rounded-full" />
                                    ) : usageData?.limitReached ? (
                                        <Crown className="h-4 w-4" strokeWidth={2.5} />
                                    ) : (
                                        <Send className="h-4 w-4 ml-0.5" strokeWidth={2.5} />
                                    )}
                                </button>
                            </div>

                            {/* Input Meter & Tools - Retro Style */}
                            <div className="flex items-center justify-between mt-2">
                                <div className="flex items-center space-x-2">
                                    <div className={`w-2 h-2 ${input.length > 0 ? 'bg-[#00D9FF]' : 'bg-black/20'}`} />
                                    <span className="text-[9px] uppercase tracking-wider opacity-50">
                                        {input.length} / 1000
                                    </span>
                                </div>

                                {/* Convex Toggle Button - Retro Block Style */}
                                <button
                                    onClick={handleConvexToggle}
                                    disabled={convexLoading || isGenerating}
                                    className={`flex items-center gap-2.5 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider transition-all duration-300 rounded-sm border ${convexEnabled && convexConnected
                                            ? 'bg-white text-black border-black shadow-[2px_2px_0px_rgba(0,0,0,1)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_rgba(0,0,0,1)]'
                                            : convexConnected
                                                ? 'bg-[#F5F5F5] text-[#888888] border-[#CCCCCC] shadow-[1px_1px_0px_rgba(0,0,0,0.1)] hover:bg-[#EAEAEA]'
                                                : 'bg-white border-[#CCCCCC] opacity-80'
                                        }`}
                                    title={convexConnected ? (convexEnabled ? 'Convex Backend Active' : 'Click to enable Convex') : 'Connect your Convex account'}
                                >
                                    {convexLoading ? (
                                        <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent animate-spin rounded-full" />
                                    ) : (
                                        <Database className="w-3.5 h-3.5" strokeWidth={2.5} />
                                    )}

                                    <span>
                                        {convexLoading
                                            ? 'CONNECTING'
                                            : convexConnected
                                                ? 'CONVEX'
                                                : 'CONNECT CONVEX'
                                        }
                                    </span>

                                    {/* Visual Toggle Switch (Pill) */}
                                    {convexConnected && (
                                        <div
                                            className={`relative w-7 h-4 ml-1 rounded-full transition-colors duration-300 shadow-inner border border-black/10 ${convexEnabled ? 'bg-[#FF8A00]' : 'bg-gray-300'
                                                }`}
                                        >
                                            <div
                                                className={`absolute top-[1px] left-[1px] w-[12px] h-[12px] rounded-full shadow-sm transition-transform duration-300 bg-white ${convexEnabled ? 'translate-x-3' : 'translate-x-0'
                                                    }`}
                                            />
                                        </div>
                                    )}
                                </button>

                                {/* LEGO Character Indicators */}
                                <div className="flex space-x-1">
                                    {[...Array(5)].map((_, i) => (
                                        <div
                                            key={i}
                                            className={`w-1.5 h-3 border border-black ${input.length > (i * 200) ? 'bg-[#00D9FF]' : 'bg-white'
                                                }`}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Resize Handle */}
                        <div
                            ref={resizeRef}
                            onMouseDown={handleMouseDown}
                            className={`absolute top-0 right-0 bottom-0 w-1 cursor-col-resize hover:bg-[#FF6B35] transition-colors ${isResizing ? 'bg-[#FF6B35]' : ''
                                }`}
                        />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Code Viewer - Right of sidebar */}
            <AnimatePresence>
                {viewMode === 'code' && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed top-[50px] right-0 bottom-0 bg-[#1A1A1A] z-30"
                        style={{ left: chatWidth }}
                    >
                        <CodeViewer
                            conversationId={currentConversationId}
                            onClose={() => setViewMode('phone')}
                            streamedFiles={streamedFiles}
                            isGenerating={isGenerating}
                        />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Components View */}
            {viewMode === 'components' && (
                <div className="fixed top-[53px] right-0 bottom-0 flex flex-col bg-[#FAF8F3] overflow-hidden z-20" style={{ left: chatWidth }}>
                    {/* Category Header */}
                    <header className="px-6 py-4 flex justify-between items-center bg-[#FAF8F3]">
                        {/* Back to Phone View */}
                        <button
                            onClick={() => setViewMode('phone')}
                            className="te-button px-3 py-2 text-xs font-bold"
                            title="Back to App"
                        >
                            <ArrowLeft className="w-4 h-4" strokeWidth={2.5} />
                        </button>

                        {/* Category Tabs */}
                        <div className="flex border-2 border-black">
                            {categoryKeys.map((key, index) => {
                                const isActive = activeCategory === key;
                                return (
                                    <React.Fragment key={key}>
                                        {index > 0 && <div className="w-px bg-black" />}
                                        <button
                                            onClick={() => setActiveCategory(key)}
                                            className={`relative px-4 py-2.5 flex items-center gap-2 text-xs font-bold transition-all uppercase tracking-wider ${isActive
                                                ? 'bg-[#FF6B35] text-white'
                                                : 'bg-[#FAF8F3] hover:bg-[#E0DDD5] text-black'
                                                }`}
                                        >
                                            {categories[key].icon}
                                            {categories[key].title}
                                        </button>
                                    </React.Fragment>
                                );
                            })}
                        </div>

                        {/* Cart Button */}
                        <motion.button
                            onClick={() => setShowCart(!showCart)}
                            className="te-button flex items-center gap-1.5 px-2.5 py-1.5"
                            title="View Cart"
                            animate={cartBounce ? { scale: [1, 1.15, 1], rotate: [0, -5, 5, 0] } : {}}
                            transition={{ duration: 0.5, ease: "easeInOut" }}
                        >
                            <ShoppingCart className="w-3.5 h-3.5" strokeWidth={2.5} />
                            <motion.span
                                className="text-[10px] font-bold"
                                animate={cartBounce ? { scale: [1, 1.3, 1], color: ['#000000', '#FF6B35', '#000000'] } : {}}
                                transition={{ duration: 0.5 }}
                            >
                                {cart?.length || 0}
                            </motion.span>
                        </motion.button>
                    </header>

                    {/* Component Showcase Content */}
                    <div className="flex-1 flex flex-col overflow-hidden relative">
                        <AnimatePresence mode="wait">
                            <motion.main
                                key={activeCategory}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{ duration: 0.3 }}
                                className="flex-1 overflow-y-auto custom-scrollbar"
                            >
                                <ComponentShowcase
                                    projectId={currentConversationId}
                                    activeTab={activeCategory}
                                    onAddToCart={handleAddToCart}
                                />
                            </motion.main>
                        </AnimatePresence>

                        {/* Toast Notification */}
                        <AnimatePresence>
                            {toast.isVisible && (
                                <motion.div
                                    initial={{ opacity: 0, y: 50, scale: 0.9 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 20, scale: 0.9 }}
                                    transition={{ type: "spring", stiffness: 400, damping: 25 }}
                                    className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100]"
                                >
                                    <div className="te-pixel-border bg-[#00D9FF] flex items-center gap-3 px-5 py-3">
                                        <div className="w-6 h-6 bg-white border-2 border-black flex items-center justify-center">
                                            <Check className="w-3 h-3 text-black" strokeWidth={3} />
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-black font-bold text-xs uppercase tracking-wider">{toast.componentName}</span>
                                            <span className="text-black/60 text-[10px] uppercase">Added to your project</span>
                                        </div>
                                        <motion.div animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.2, 1] }} transition={{ duration: 0.5, delay: 0.2 }}>
                                            <Sparkles className="w-4 h-4 text-[#FF6B35]" />
                                        </motion.div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Cart Sidebar in Components View */}
                        <CartSidebar
                            cart={cart}
                            onRemove={handleRemoveFromCart}
                            onClose={() => setShowCart(false)}
                            isOpen={showCart}
                        />
                    </div>
                </div>
            )}



            {/* Phone Preview - TE Grid Background */}
            {viewMode === 'phone' && (
                <div className="fixed top-[53px] right-0 bottom-0 flex items-center justify-center te-grid-bg" style={{ left: chatWidth }}>
                    <div className="absolute inset-0 te-dot-matrix pointer-events-none" />

                    {/* Phone Preview - Center */}
                    <div className="relative z-10">
                        <PhonePreview
                            previewUrl={previewUrl}
                            isGenerating={isGenerating}
                            isRestoring={isRestoring}
                            buildError={buildError}
                            setBuildError={setBuildError}
                            onFixError={(errorMsg) => {
                                setBuildError(null);
                                setInput(`Fix this error:\n${errorMsg}`);
                            }}
                        />
                    </div>

                    <CartSidebar
                        cart={cart}
                        onRemove={handleRemoveFromCart}
                        onClose={() => setShowCart(false)}
                        isOpen={showCart}
                    />
                </div>
            )}
        </div>
    );
}

// Default export wrapped in Suspense boundary for useSearchParams
export default function AiAppStudio() {
    return (
        <Suspense fallback={
            <div className="h-screen bg-[#FAF8F3] flex items-center justify-center">
                <div className="te-pixel-border bg-[#1A1A1A] p-8">
                    <div className="flex items-center space-x-4">
                        <div className="w-8 h-8 border-4 border-[#00D9FF] border-t-transparent animate-spin" style={{ borderRadius: 0 }} />
                        <span className="text-[#00D9FF] text-xs font-bold uppercase tracking-widest">LOADING...</span>
                    </div>
                </div>
            </div>
        }>
            <AiAppStudioInner />
        </Suspense>
    );
}
