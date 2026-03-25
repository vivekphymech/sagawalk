"use client";

// Force dynamic rendering to prevent SSR prerender issues with Firebase auth
export const dynamic = 'force-dynamic';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import {
    ArrowLeft,
    MessageSquare,
    Clock,
    Trash2,
    Eye,
    Search,
    Plus,
    ChevronRight,
    Smartphone,
    Calendar,
    X
} from 'lucide-react';
import { auth } from '@/firebase/firebaseconfig';
import { conversationService, firestoreUtils } from '@/services/firestoreService';
import { errorHandlers } from '@/utils/validation';
import { createPreviewText, hasCodeOrArtifacts } from '@/utils/messageParser';
import axios from 'axios';
import ProfileDropdown from '@/components/ProfileDropdown';

export default function History() {
    const router = useRouter();
    const [conversations, setConversations] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [user, setUser] = useState(null);
    const [error, setError] = useState(null);
    const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);

    // Listen for user authentication
    useEffect(() => {
        console.log('🔐 History: Setting up auth listener');
        const authUnsubscribe = auth.onAuthStateChanged((user) => {
            console.log('🔐 History: Auth state changed', { user: user ? user.email : 'null' });
            if (user) {
                setUser(user);
                console.log('📞 History: User authenticated, loading conversations');
                // Pass user directly to avoid state timing issues
                loadConversationsForUser(user);
            } else {
                console.log('❌ History: No user, redirecting to login');
                // Redirect to login if not authenticated
                router.push('/login');
            }
        });

        // Listen for online/offline status
        const handleOnline = () => {
            setIsOnline(true);
            setError(null);
            if (user) {
                loadConversationsForUser(user);
            }
        };

        const handleOffline = () => {
            setIsOnline(false);
            setError('You are currently offline. Some features may not work.');
        };

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            authUnsubscribe();
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, [router]);

    // Load conversations for a specific user (fixes timing issues)
    const loadConversationsForUser = async (userParam) => {
        const currentUser = userParam || user;
        console.log('📞 History: loadConversationsForUser called', {
            hasUserParam: !!userParam,
            hasUser: !!user,
            userEmail: currentUser?.email,
            isOnline
        });

        if (!currentUser || !isOnline) {
            console.log('⚠️ History: Skipping load - no user or offline', { user: !!currentUser, isOnline });
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            console.log('🔑 History: Getting user token...');
            const token = await currentUser.getIdToken();
            console.log('✅ History: Got token, making API calls...');

            // Load all conversations
            console.log('📞 History: Fetching all conversations...');
            const allResponse = await axios.get('/api/conversations', {
                headers: { Authorization: `Bearer ${token}` },
                timeout: 10000
            });
            console.log('📄 History: All conversations response:', {
                status: allResponse.status,
                dataKeys: Object.keys(allResponse.data),
                conversationsCount: allResponse.data.conversations?.length || 0,
                conversations: allResponse.data.conversations
            });
            setConversations(allResponse.data.conversations || []);

        } catch (error) {
            console.error('❌ History: Error loading conversations:', error);
            console.error('❌ History: Error details:', {
                message: error.message,
                status: error.response?.status,
                statusText: error.response?.statusText,
                data: error.response?.data
            });
            setError(errorHandlers.handleNetworkError(error));
        } finally {
            console.log('✅ History: Load complete, setting loading to false');
            setIsLoading(false);
        }
    };

    // Wrapper function for compatibility
    const loadConversations = () => loadConversationsForUser(user);

    // Filter conversations based on search term only
    const filteredConversations = conversations.filter(conv =>
        conv.title?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Handle conversation selection - navigate to AppBuilder with conversation loaded
    const handleSelectConversation = (conversation) => {
        console.log('💬 History: Navigating to AppBuilder with conversation:', conversation.id);
        // Navigate to AppBuilder with conversation ID as URL parameter
        router.push(`/appbuilder?conversation=${conversation.id}`);
    };

    // Handle app recreation
    const handleRecreateApp = async (conversationId) => {
        try {
            const token = await user.getIdToken();

            const response = await fetch(`/api/recreate-app/${conversationId}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error('Failed to recreate app');
            }

            // Handle the streaming response for recreation progress
            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let buffer = '';

            while (true) {
                const { done, value } = await reader.read();

                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop();

                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        try {
                            const data = JSON.parse(line.slice(6));

                            if (data.type === 'complete') {
                                console.log('App recreated:', data.expoUrl);
                                // Open the app in a new tab
                                window.open(data.expoUrl, '_blank');
                                break;
                            } else if (data.type === 'error') {
                                console.error('Recreation error:', data.message);
                                break;
                            }
                        } catch (parseError) {
                            console.error('Error parsing recreation response:', parseError);
                        }
                    }
                }
            }
        } catch (error) {
            console.error('Error recreating app:', error);
            setError('Failed to recreate app. Please try again.');
        }
    };

    // Delete conversation
    const handleDeleteConversation = async (conversationId) => {
        if (!confirm('Are you sure you want to delete this conversation?')) return;

        try {
            await conversationService.deleteConversation(conversationId);
            loadConversations(); // Reload the list
        } catch (error) {
            console.error('Error deleting conversation:', error);
            setError('Failed to delete conversation');
        }
    };

    // Format date
    const formatDate = (timestamp) => {
        if (!timestamp) return 'Recent';

        try {
            const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);

            // Check if date is valid
            if (isNaN(date.getTime())) {
                return 'Recent';
            }

            return date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (error) {
            console.error('Error formatting date:', error);
            return 'Recent';
        }
    };

    // Handle new conversation (navigate to AppBuilder with fresh state)
    const handleNewConversation = () => {
        sessionStorage.setItem('startNewChat', 'true');
        sessionStorage.removeItem('tempProjectId');
        router.push('/appbuilder');
    };

    // Handle back to AppBuilder (also start fresh)
    const handleBackToApp = () => {
        sessionStorage.setItem('startNewChat', 'true');
        sessionStorage.removeItem('tempProjectId');
        router.push('/appbuilder');
    };


    // Render Teenage Engineering styled conversation history
    return (
        <div className="min-h-screen bg-[#FAF8F3] text-black font-mono">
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
        
        .te-card {
          background: #FAF8F3;
          border: 3px solid #000;
          transition: all 0.15s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .te-card:hover {
          transform: translate(-4px, -4px);
          box-shadow: 6px 6px 0 0 #000;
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

            {/* Background Pattern */}
            <div className="fixed inset-0 te-grid-bg pointer-events-none" />
            <div className="fixed inset-0 te-dot-matrix pointer-events-none" />

            <div className="relative z-10 max-w-6xl mx-auto p-6">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="mb-8"
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            {/* Back Button */}
                            <button
                                onClick={handleBackToApp}
                                className="te-button px-3 py-2"
                            >
                                <ArrowLeft className="w-5 h-5" strokeWidth={2.5} />
                            </button>

                            <div>
                                <div className="flex items-center space-x-3">
                                    <div className="w-8 h-8 bg-[#FF6B35] border-2 border-black flex items-center justify-center">
                                        <Clock className="w-4 h-4 text-white" strokeWidth={2.5} />
                                    </div>
                                    <h1 className="text-2xl font-bold uppercase tracking-wider">
                                        Conversation History
                                    </h1>
                                </div>
                                {user && (
                                    <p className="text-sm text-black/60 mt-1 uppercase tracking-wider">
                                        Welcome back, {user.displayName || user.email}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center space-x-3">
                            {!isOnline && (
                                <div className="te-pixel-border bg-[#FF6B35] text-white px-4 py-2">
                                    <div className="flex items-center space-x-2">
                                        <div className="w-2 h-2 bg-white animate-pulse" />
                                        <span className="text-xs font-bold uppercase">Offline</span>
                                    </div>
                                </div>
                            )}

                            <button
                                onClick={handleNewConversation}
                                className="te-button bg-[#FF6B35] px-4 py-2 flex items-center space-x-2"
                                style={{ color: '#000000' }}
                            >
                                <Plus className="w-4 h-4" strokeWidth={2.5} style={{ color: '#000000' }} />
                                <span className="text-xs font-bold" style={{ color: '#000000' }}>New Chat</span>
                            </button>

                            <ProfileDropdown user={user} />
                        </div>
                    </div>
                </motion.div>

                {/* Error Display */}
                <AnimatePresence>
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="mb-6"
                        >
                            <div className="te-pixel-border bg-[#FF6B35] text-white p-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <div className="w-4 h-4 bg-white" />
                                        <p className="text-sm font-bold uppercase">{error}</p>
                                    </div>
                                    <button
                                        onClick={loadConversations}
                                        className="te-button bg-white text-black px-3 py-1 text-xs font-bold"
                                    >
                                        Retry
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Search and Stats */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1, duration: 0.3 }}
                    className="mb-8 space-y-4"
                >
                    {/* Search */}
                    <div className="relative max-w-md">
                        <div className="te-pixel-border bg-white">
                            <div className="flex items-center">
                                <Search className="w-5 h-5 ml-4 text-black/50" strokeWidth={2.5} />
                                <input
                                    type="text"
                                    placeholder="SEARCH CONVERSATIONS..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full px-4 py-3 bg-transparent text-sm font-medium placeholder-black/30 focus:outline-none uppercase"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="flex items-center space-x-4">
                        <div className="te-pixel-border bg-white px-4 py-2 flex items-center space-x-2">
                            <MessageSquare className="w-4 h-4 text-[#FF6B35]" strokeWidth={2.5} />
                            <span className="text-xs font-bold uppercase">
                                {filteredConversations.length} Conversations
                            </span>
                        </div>

                        <div className="te-pixel-border bg-white px-4 py-2 flex items-center space-x-2">
                            <Smartphone className="w-4 h-4 text-[#00D9FF]" strokeWidth={2.5} />
                            <span className="text-xs font-bold uppercase">
                                {filteredConversations.filter(conv => conv.hasGeneratedApp).length} Apps Generated
                            </span>
                        </div>
                    </div>
                </motion.div>

                {/* Conversations Grid */}
                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[1, 2, 3, 4, 5, 6].map(i => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className="te-card p-6 h-44"
                            >
                                <div className="animate-pulse space-y-4">
                                    <div className="flex items-center space-x-3">
                                        <div className="w-10 h-10 bg-black/10 border-2 border-black/20" />
                                        <div className="space-y-2 flex-1">
                                            <div className="h-4 bg-black/10 w-3/4" />
                                            <div className="h-3 bg-black/5 w-1/2" />
                                        </div>
                                    </div>
                                    <div className="h-3 bg-black/5 w-full" />
                                    <div className="h-8 bg-black/5 w-1/3" />
                                </div>
                            </motion.div>
                        ))}
                    </div>
                ) : filteredConversations.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredConversations.map((conversation, index) => (
                            <motion.div
                                key={conversation.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05, duration: 0.3 }}
                                className="te-card p-5 cursor-pointer group relative"
                                onClick={() => handleSelectConversation(conversation)}
                            >
                                {/* Header */}
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center space-x-3 flex-1 min-w-0">
                                        <div className="w-10 h-10 bg-[#FF6B35] border-2 border-black flex-shrink-0 flex items-center justify-center">
                                            <MessageSquare className="w-5 h-5 text-white" strokeWidth={2.5} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-sm font-bold uppercase tracking-wide truncate">
                                                {conversation.title || 'Untitled Conversation'}
                                            </h3>
                                            <p className="text-[10px] text-black/50 uppercase tracking-wider mt-0.5">
                                                {formatDate(conversation.createdAt)}
                                            </p>
                                        </div>
                                    </div>
                                    <ChevronRight className="w-5 h-5 text-black/30 group-hover:text-black group-hover:translate-x-1 transition-all" strokeWidth={2.5} />
                                </div>

                                {/* Stats */}
                                <div className="flex items-center space-x-4 text-[10px] uppercase tracking-wider text-black/50 mb-3">
                                    <div className="flex items-center space-x-1">
                                        <Calendar className="w-3 h-3" />
                                        <span>{formatDate(conversation.updatedAt)}</span>
                                    </div>
                                    <div className="flex items-center space-x-1">
                                        <MessageSquare className="w-3 h-3" />
                                        <span>{conversation.messageCount || 0} msgs</span>
                                    </div>
                                </div>

                                {/* App Badge */}
                                {conversation.hasGeneratedApp && (
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-2 bg-[#00D9FF] border-2 border-black px-3 py-1.5">
                                            <div className="w-2 h-2 bg-white animate-pulse" />
                                            <Smartphone className="w-3 h-3 text-black" strokeWidth={2.5} />
                                            <span className="text-[10px] font-bold uppercase text-black">App Ready</span>
                                        </div>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleRecreateApp(conversation.id);
                                            }}
                                            className="te-button px-3 py-1.5 text-[10px] font-bold flex items-center space-x-1"
                                        >
                                            <Eye className="w-3 h-3" strokeWidth={2.5} />
                                            <span>View</span>
                                        </button>
                                    </div>
                                )}

                                {/* Delete Button (shows on hover) */}
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteConversation(conversation.id);
                                    }}
                                    className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity te-button bg-[#FF6B35] text-white p-1.5"
                                    title="Delete Conversation"
                                >
                                    <Trash2 className="w-3 h-3" strokeWidth={2.5} />
                                </button>
                            </motion.div>
                        ))}
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        className="text-center py-16"
                    >
                        <div className="te-pixel-border bg-white inline-block p-8">
                            <div className="w-16 h-16 bg-[#E0DDD5] border-2 border-black mx-auto mb-6 flex items-center justify-center">
                                <MessageSquare className="w-8 h-8 text-black/30" strokeWidth={2.5} />
                            </div>

                            <h3 className="text-lg font-bold uppercase tracking-wider mb-2">
                                {searchTerm ? 'No Matching Conversations' : 'No Conversations Yet'}
                            </h3>
                            <div className="w-16 h-0.5 bg-[#FF6B35] mx-auto mb-4" />
                            <p className="text-sm text-black/50 uppercase tracking-wider mb-6 max-w-xs mx-auto">
                                {searchTerm
                                    ? 'Try adjusting your search terms'
                                    : 'Start a new conversation to build your first app'}
                            </p>

                            <button
                                onClick={searchTerm ? () => setSearchTerm('') : handleNewConversation}
                                className="te-button bg-[#FF6B35] px-6 py-3 text-xs font-bold flex items-center space-x-2 mx-auto"
                                style={{ color: '#000000' }}
                            >
                                <Plus className="w-4 h-4" strokeWidth={2.5} style={{ color: '#000000' }} />
                                <span style={{ color: '#000000' }}>{searchTerm ? 'Clear Search' : 'Start Building'}</span>
                            </button>
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
