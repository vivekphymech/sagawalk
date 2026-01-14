import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare,
  Clock,
  Trash2,
  Eye,
  Search,
  Plus,
  ChevronRight,
  Smartphone,
  Calendar
} from 'lucide-react';
import { auth } from '../firebase/firebaseconfig';
import { conversationService, firestoreUtils } from '../services/firestoreService';
import { errorHandlers } from '../utils/validation';
import { createPreviewText, hasCodeOrArtifacts } from '../utils/messageParser';
import ConversationHistoryView from './ConversationHistoryView';
import axios from 'axios';

export default function ConversationHistory({
  onSelectConversation,
  currentConversationId,
  onNewConversation,
  isVisible
}) {
  const [conversations, setConversations] = useState([]);
  const [appConversations, setAppConversations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('all'); // 'all' or 'apps'
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [realtimeUnsubscribes, setRealtimeUnsubscribes] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null); // For detailed view
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'detail'

  // Listen for user authentication and set up real-time listeners
  useEffect(() => {
    const authUnsubscribe = auth.onAuthStateChanged((user) => {
      setUser(user);
      if (user) {
        setupRealtimeListeners();
      } else {
        cleanupRealtimeListeners();
      }
    });

    // Listen for online/offline status
    const handleOnline = () => {
      setIsOnline(true);
      setError(null);
      if (user) {
        setupRealtimeListeners(); // Reconnect real-time listeners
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
      cleanupRealtimeListeners();
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [user]);

  // Setup real-time listeners for conversations
  const setupRealtimeListeners = () => {
    if (!user) return;

    try {
      // Clean up existing listeners
      cleanupRealtimeListeners();

      // Listen to user's conversations in real-time
      const conversationsUnsubscribe = conversationService.listenToUserConversations(
        user.uid,
        (updatedConversations) => {
          setConversations(updatedConversations);
          setError(null); // Clear any previous errors
        },
        20
      );

      // Listen to conversations with apps in real-time
      const appsUnsubscribe = conversationService.listenToUserConversations(
        user.uid,
        (updatedConversations) => {
          const withApps = updatedConversations.filter(conv => conv.hasGeneratedApp);
          setAppConversations(withApps);
        },
        50
      );

      setRealtimeUnsubscribes([conversationsUnsubscribe, appsUnsubscribe]);
      setIsLoading(false);

    } catch (error) {
      console.error('Error setting up real-time listeners:', error);
      setError(errorHandlers.handleFirestoreError(error));
      // Fallback to one-time load
      loadConversations();
    }
  };

  // Cleanup real-time listeners
  const cleanupRealtimeListeners = () => {
    realtimeUnsubscribes.forEach(unsubscribe => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    });
    setRealtimeUnsubscribes([]);
  };

  // Load conversations (fallback when real-time fails)
  const loadConversations = async () => {
    if (!user || !isOnline) return;

    setIsLoading(true);
    setError(null);

    try {
      const token = await user.getIdToken();

      // Load all conversations
      const allResponse = await axios.get('http://localhost:5000/api/conversations', {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000 // 10 second timeout
      });
      setConversations(allResponse.data.conversations);

      // Load conversations with generated apps
      const appsResponse = await axios.get('http://localhost:5000/api/conversations/with-apps', {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000
      });
      setAppConversations(appsResponse.data.conversations);

    } catch (error) {
      console.error('Error loading conversations:', error);
      setError(errorHandlers.handleNetworkError(error));
    } finally {
      setIsLoading(false);
    }
  };

  // Filter conversations based on search
  const filteredConversations = (activeTab === 'apps' ? appConversations : conversations).filter(conv =>
    conv.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle conversation selection
  const handleSelectConversation = (conversation) => {
    setSelectedConversation(conversation);
    setViewMode('detail');
  };

  // Handle back to conversation list
  const handleBackToList = () => {
    setSelectedConversation(null);
    setViewMode('list');
  };

  // Handle app recreation
  const handleRecreateApp = async (conversationId) => {
    try {
      const token = await user.getIdToken();

      // This will trigger the recreation endpoint with streaming
      const response = await fetch(`http://localhost:5000/api/recreate-app/${conversationId}`, {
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
                // App recreated successfully, you can show the preview
                console.log('App recreated:', data.expoUrl);
                // You might want to trigger a callback or update UI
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

  if (!isVisible) return null;

  // Render detailed conversation view
  if (viewMode === 'detail' && selectedConversation) {
    return (
      <motion.div
        initial={{ x: -320, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -320, opacity: 0 }}
        className="w-full h-screen bg-gradient-to-br from-gray-900/95 via-gray-800/95 to-black/95 backdrop-blur-2xl border-r border-white/10 shadow-2xl flex flex-col overflow-hidden"
      >
        <ConversationHistoryView
          conversation={selectedConversation}
          onBack={handleBackToList}
          onRecreateApp={handleRecreateApp}
        />
      </motion.div>
    );
  }

  // Render conversation list view
  return (
    <motion.div
      initial={{ x: -320, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -320, opacity: 0 }}
      className="w-80 h-screen bg-gradient-to-br from-gray-900/95 via-gray-800/95 to-black/95 backdrop-blur-2xl border-r border-white/10 shadow-2xl flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="p-6 border-b border-white/5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <h2 className="text-xl font-semibold text-white">Conversations</h2>
            {!isOnline && (
              <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse" title="Offline" />
            )}
          </div>
          <button
            onClick={onNewConversation}
            className="px-3 py-2 rounded-lg bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-400/30 hover:border-blue-400/50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            disabled={!isOnline}
            style={{ color: '#000000' }}
          >
            <Plus className="w-4 h-4" />
            <span className="text-sm font-medium">NEW CHAT</span>
          </button>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-400/30 rounded-lg">
            <p className="text-red-400 text-sm">{error}</p>
            {!isOnline && (
              <button
                onClick={() => window.location.reload()}
                className="mt-2 text-xs text-red-300 hover:text-red-200 underline"
              >
                Retry when online
              </button>
            )}
          </div>
        )}

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-400/30"
          />
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 bg-white/5 rounded-lg p-1">
          <button
            onClick={() => setActiveTab('all')}
            className={`flex-1 px-3 py-2 rounded-md text-sm transition-all ${activeTab === 'all'
              ? 'bg-blue-500/20 text-blue-400 border border-blue-400/30'
              : 'text-gray-400 hover:text-white'
              }`}
          >
            All
          </button>
          <button
            onClick={() => setActiveTab('apps')}
            className={`flex-1 px-3 py-2 rounded-md text-sm transition-all ${activeTab === 'apps'
              ? 'bg-green-500/20 text-green-400 border border-green-400/30'
              : 'text-gray-400 hover:text-white'
              }`}
          >
            With Apps
          </button>
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="p-6">
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-16 bg-white/5 rounded-lg animate-pulse" />
              ))}
            </div>
          </div>
        ) : filteredConversations.length > 0 ? (
          <div className="p-4 space-y-2">
            {filteredConversations.map((conversation) => (
              <motion.div
                key={conversation.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`group relative p-4 rounded-lg cursor-pointer transition-all duration-200 ${currentConversationId === conversation.id
                  ? 'bg-blue-500/10 border border-blue-400/30'
                  : 'bg-white/5 border border-transparent hover:bg-white/10 hover:border-white/20'
                  }`}
                onClick={() => handleSelectConversation(conversation)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <MessageSquare className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      <h3 className="text-sm font-medium text-white truncate">
                        {conversation.title}
                      </h3>
                    </div>

                    <div className="flex items-center space-x-3 text-xs text-gray-400">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-3 h-3" />
                        <span>{formatDate(conversation.updatedAt)}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <MessageSquare className="w-3 h-3" />
                        <span>{conversation.messageCount || 0}</span>
                      </div>
                      {conversation.hasGeneratedApp && (
                        <div className="flex items-center space-x-1 text-green-400">
                          <Smartphone className="w-3 h-3" />
                          <span>App</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform ${currentConversationId === conversation.id ? 'rotate-90' : ''
                    }`} />
                </div>

                {/* Action buttons (visible on hover) */}
                <div className="absolute top-2 right-8 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex space-x-1">
                  {conversation.hasGeneratedApp && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRecreateApp(conversation.id);
                      }}
                      className="p-1 rounded bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-colors"
                      title="Recreate App"
                    >
                      <Eye className="w-3 h-3" />
                    </button>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteConversation(conversation.id);
                    }}
                    className="p-1 rounded bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
                    title="Delete Conversation"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="p-6 text-center">
            <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-400 mb-2">
              {searchTerm ? 'No matching conversations' : 'No conversations yet'}
            </p>
            <p className="text-xs text-gray-500">
              {searchTerm ? 'Try a different search term' : 'Start a new conversation to see it here'}
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
