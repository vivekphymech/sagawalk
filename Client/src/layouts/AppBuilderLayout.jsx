import { useGeneration } from "../context/GenerationContext";
import { useNavigate, useLocation, Outlet, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { History, Library, ShoppingCart, Smartphone, Code, User, LogOut, ChevronDown, Mail, Palette, Sun, Moon } from "lucide-react";
import { motion } from "framer-motion";
import { auth } from "../firebase/firebaseconfig";
import CartSidebar from "../components/CartSidebar";
import { projectService } from "../services/projectService";
import PhonePreview from "../components/PhonePreview";
import SagaWalkLogo from "../components/SagaWalkLogo";
import BuilderChatView from "../pages/BuilderChatView";

// Simple temp ID - crypto.randomUUID() is already cryptographically secure
const generateTempId = () => `temp_${crypto.randomUUID()}`;

export default function AppBuilderLayout() {
    const navigate = useNavigate();
    const location = useLocation();
    const [user, setUser] = useState(null);
    const [showCart, setShowCart] = useState(false);
    const [cart, setCart] = useState([]);
    const [showProfileDropdown, setShowProfileDropdown] = useState(false);

    const {
        messages,
        setMessages,
        isGenerating,
        currentRequestId,
        previewUrl,
        error,
        setError,
        currentConversationId,
        setCurrentConversationId,
        loadConversationFromHistory,
        isLoadingConversation,
        isRestoring
    } = useGeneration();

    // Check user authentication and network status
    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((user) => {
            if (user) {
                setUser(user);
                setError(null);

                const urlParams = new URLSearchParams(location.search);
                const conversationId = urlParams.get('conversation');
                if (conversationId) {
                    console.log('💬 AppBuilderLayout: Loading conversation from URL:', conversationId);
                    loadConversationFromHistory(conversationId, user);
                    sessionStorage.removeItem('tempProjectId'); // Clear temp ID when loading a real conversation
                } else {
                    let tempId = sessionStorage.getItem('tempProjectId');
                    if (!tempId) {
                        tempId = generateTempId();
                        sessionStorage.setItem('tempProjectId', tempId);
                        console.log('✨ AppBuilderLayout: No conversation found, creating temporary project ID:', tempId);
                    }
                    setCurrentConversationId(tempId);
                }
            } else {
                window.location.href = '/login';
            }
        });

        return () => {
            unsubscribe();
        };
    }, [location.search]); // Re-run when URL params change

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

    const handleOpenCart = () => {
        setShowCart(!showCart);
    };


    // Determine active view from current route
    const isCodeView = location.pathname.includes('/code');
    const isChatView = location.pathname === '/AppBuilder' || location.pathname === '/AppBuilder/';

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
      `}</style>

            {/* Fixed Header */}
            <div className="fixed top-0 left-0 right-0 bg-[#FAF8F3] z-[100] h-[50px] border-b-3 border-black flex items-center">
                {/* Left: Logo */}
                <div className="flex items-center px-4 border-r-3 border-black h-full">
                    <SagaWalkLogo className="w-6 h-6" textSize="text-[11px]" />
                </div>

                {/* Right: Controls */}
                <div className="flex items-center justify-end px-4 flex-1 space-x-2">
                    {/* History Button */}
                    <button
                        onClick={() => navigate('/history')}
                        className="te-button px-3 py-2 text-xs font-bold"
                    >
                        <History className="w-4 h-4" strokeWidth={2.5} />
                    </button>

                    {/* Components Button - Attention Grabbing */}
                    <motion.div
                        animate={{
                            boxShadow: [
                                '0 0 0 0 rgba(0, 0, 0, 0)',
                                '0 0 0 4px rgba(0, 0, 0, 0.15)',
                                '0 0 0 0 rgba(0, 0, 0, 0)'
                            ]
                        }}
                        transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: "easeInOut"
                        }}
                        className="relative"
                    >
                        <Link
                            to="/AppBuilder/components"
                            className="te-button px-3 py-2 text-xs font-bold flex items-center gap-2"
                            style={{ color: '#000000' }}
                        >
                            <Library className="w-4 h-4" strokeWidth={2.5} style={{ color: '#000000' }} />
                            <span className="hidden sm:inline" style={{ color: '#000000' }}>COMPONENTS</span>
                        </Link>
                    </motion.div>

                    <div className="w-px h-8 bg-black mx-2" />

                    {/* View Toggle */}
                    <div className="flex border-2 border-black">
                        <Link
                            to="/AppBuilder"
                            className={`px-4 py-2 text-xs font-bold transition-all ${isChatView ? 'te-button-active' : 'bg-[#FAF8F3] hover:bg-[#E0DDD5]'
                                }`}
                        >
                            <Smartphone className="w-4 h-4" strokeWidth={2.5} />
                        </Link>
                        <div className="w-px bg-black" />
                        <Link
                            to="/AppBuilder/code"
                            className={`px-4 py-2 text-xs font-bold transition-all ${isCodeView ? 'te-button-active' : 'bg-[#FAF8F3] hover:bg-[#E0DDD5]'
                                }`}
                        >
                            <Code className="w-4 h-4" strokeWidth={2.5} />
                        </Link>
                    </div>

                    <div className="w-px h-8 bg-black mx-2" />

                    {/* User Profile */}
                    <div className="relative">
                        <button
                            onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                            className="te-button px-2 py-2 flex items-center gap-2"
                        >
                            {user?.photoURL ? (
                                <img
                                    src={user.photoURL}
                                    alt="Profile"
                                    className="w-6 h-6 rounded-full border-2 border-black"
                                />
                            ) : (
                                <div className="w-6 h-6 rounded-full border-2 border-black bg-[#FF6B35] flex items-center justify-center">
                                    <User className="w-4 h-4 text-white" strokeWidth={2.5} />
                                </div>
                            )}
                            <ChevronDown className={`w-3 h-3 transition-transform ${showProfileDropdown ? 'rotate-180' : ''}`} strokeWidth={2.5} />
                        </button>

                        {/* Dropdown Menu */}
                        {showProfileDropdown && (
                            <>
                                {/* Backdrop */}
                                <div
                                    className="fixed inset-0 z-[90]"
                                    onClick={() => setShowProfileDropdown(false)}
                                />

                                {/* Dropdown */}
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="absolute right-0 top-full mt-2 w-64 bg-[#FAF8F3] border-3 border-black shadow-[4px_4px_0_0_#000] z-[100]"
                                >
                                    {/* User Info */}
                                    <div className="p-4 border-b-2 border-black">
                                        <div className="flex items-center gap-3 mb-2">
                                            {user?.photoURL ? (
                                                <img
                                                    src={user.photoURL}
                                                    alt="Profile"
                                                    className="w-12 h-12 rounded-full border-2 border-black"
                                                />
                                            ) : (
                                                <div className="w-12 h-12 rounded-full border-2 border-black bg-[#FF6B35] flex items-center justify-center">
                                                    <User className="w-6 h-6 text-white" strokeWidth={2.5} />
                                                </div>
                                            )}
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-bold uppercase tracking-wide truncate">
                                                    {user?.displayName || 'User'}
                                                </p>
                                                <p className="text-xs text-black/60 truncate">
                                                    {user?.email}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Help Button */}
                                    <div className="p-2 border-b-2 border-black">
                                        <a
                                            href="mailto:vivekquark24@gmail.com"
                                            className="w-full te-button px-4 py-2 flex items-center gap-2 text-xs font-bold hover:bg-[#E0DDD5]"
                                        >
                                            <Mail className="w-4 h-4" strokeWidth={2.5} />
                                            <span>HELP & SUPPORT</span>
                                        </a>
                                    </div>

                                    {/* Appearance Button */}
                                    <div className="p-2 border-b-2 border-black">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2 px-4 py-2 text-xs font-bold">
                                                <Palette className="w-4 h-4" strokeWidth={2.5} />
                                                <span>APPEARANCE</span>
                                            </div>
                                            <div className="pl-2 space-y-1">
                                                <button className="w-full te-button px-4 py-2 flex items-center gap-2 text-xs font-bold hover:bg-[#E0DDD5]">
                                                    <Sun className="w-4 h-4" strokeWidth={2.5} />
                                                    <span>Light Mode</span>
                                                </button>
                                                <button className="w-full te-button px-4 py-2 flex items-center gap-2 text-xs font-bold hover:bg-[#E0DDD5]">
                                                    <Moon className="w-4 h-4" strokeWidth={2.5} />
                                                    <span>Dark Mode</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Logout Button */}
                                    <div className="p-2">
                                        <button
                                            onClick={() => {
                                                auth.signOut();
                                                setShowProfileDropdown(false);
                                                navigate('/login');
                                            }}
                                            className="w-full te-button bg-[#FF6B35] px-4 py-2 flex items-center justify-center gap-2 text-xs font-bold"
                                            style={{ color: '#000000' }}
                                        >
                                            <LogOut className="w-4 h-4" strokeWidth={2.5} style={{ color: '#000000' }} />
                                            <span style={{ color: '#000000' }}>LOGOUT</span>
                                        </button>
                                    </div>
                                </motion.div>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Main Layout: Chat Sidebar (left) + Center Content Area (right) */}
            <div className="fixed top-[50px] left-0 right-0 bottom-0 flex">
                {/* PERSISTENT Chat Sidebar - Always visible on left */}
                <BuilderChatView
                    messages={messages}
                    error={error}
                    setError={setError}
                    isLoadingConversation={isLoadingConversation}
                    isRestoring={isRestoring}
                    isGenerating={isGenerating}
                    user={user}
                />

                {/* CENTER Content Area - Switches between phone preview, components, cart, code */}
                <div className="flex-1 flex items-center justify-center te-grid-bg relative">
                    <div className="absolute inset-0 te-dot-matrix pointer-events-none" />

                    {/* Phone Preview - Show only on default chat view */}
                    {isChatView && (
                        <div className="relative z-10">
                            <PhonePreview
                                previewUrl={previewUrl}
                                isGenerating={isGenerating}
                            />
                        </div>
                    )}

                    {/* Outlet for other views (components, cart, code) */}
                    <Outlet context={{
                        currentConversationId,
                        cart,
                        setCart,
                        handleRemoveFromCart,
                        showCart,
                        setShowCart,
                        user,
                        isGenerating,
                        previewUrl,
                        messages,
                        setMessages,
                        error,
                        setError,
                        isLoadingConversation,
                        isRestoring
                    }} />
                </div>

                {/* Cart Sidebar */}
                <CartSidebar
                    cart={cart}
                    onRemove={handleRemoveFromCart}
                    onClose={() => setShowCart(false)}
                    isOpen={showCart}
                />
            </div>
        </div>
    );
}
