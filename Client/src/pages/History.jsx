import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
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
  User,
  Settings
} from 'lucide-react';
import { auth } from '../firebase/firebaseconfig';
import { conversationService, firestoreUtils } from '../services/firestoreService';
import { errorHandlers } from '../utils/validation';
import { createPreviewText, hasCodeOrArtifacts } from '../utils/messageParser';
import ConversationHistoryView from '../components/ConversationHistoryView';
import axios from 'axios';

export default function History() {
  const navigate = useNavigate();
  const [conversations, setConversations] = useState([]);
  const [appConversations, setAppConversations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('all'); // 'all' or 'apps'
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'detail'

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
        navigate('/login');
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
  }, [navigate]);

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
      const allResponse = await axios.get('http://localhost:5000/api/conversations', {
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
      
      // Load conversations with generated apps
      console.log('📞 History: Fetching conversations with apps...');
      const appsResponse = await axios.get('http://localhost:5000/api/conversations/with-apps', {
        headers: { Authorization: `Bearer ${token}` },
        timeout: 10000
      });
      console.log('🎨 History: Apps conversations response:', {
        status: appsResponse.status,
        dataKeys: Object.keys(appsResponse.data),
        conversationsCount: appsResponse.data.conversations?.length || 0,
        conversations: appsResponse.data.conversations
      });
      setAppConversations(appsResponse.data.conversations || []);
      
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

  // Filter conversations based on search
  const filteredConversations = (activeTab === 'apps' ? appConversations : conversations).filter(conv =>
    conv.title?.toLowerCase().includes(searchTerm.toLowerCase())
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
    if (!timestamp) return 'Unknown';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Handle new conversation (navigate to AppBuilder)
  const handleNewConversation = () => {
    navigate('/AppBuilder');
  };

  // Handle back to AppBuilder
  const handleBackToApp = () => {
    navigate('/AppBuilder');
  };

  // Render detailed conversation view
  if (viewMode === 'detail' && selectedConversation) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0b0c0f] via-[#12141b] to-[#171b24] text-white">
        <ConversationHistoryView 
          conversation={selectedConversation}
          onBack={handleBackToList}
          onRecreateApp={handleRecreateApp}
        />
      </div>
    );
  }

  // Render conversation list view
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0b0c0f] via-[#12141b] to-[#171b24] text-white">
      <div className="max-w-6xl mx-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <button
              onClick={handleBackToApp}
              className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-white">Conversation History</h1>
              <p className="text-gray-400 mt-1">
                {user ? `Welcome back, ${user.displayName || user.email}` : 'Loading...'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            {!isOnline && (
              <div className="flex items-center space-x-2 px-3 py-1 bg-red-500/10 border border-red-400/30 rounded-full">
                <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse" />
                <span className="text-red-400 text-sm">Offline</span>
              </div>
            )}
            
            <button
              onClick={handleNewConversation}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-500/20 border border-blue-400/30 rounded-lg text-blue-400 hover:bg-blue-500/30 transition-all duration-200"
            >
              <Plus className="w-4 h-4" />
              <span>New Chat</span>
            </button>
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-400/30 rounded-lg">
            <p className="text-red-400">{error}</p>
            <button 
              onClick={loadConversations} 
              className="mt-2 text-sm text-red-300 hover:text-red-200 underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Search and Filters */}
        <div className="mb-6 space-y-4">
          {/* Search */}
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-400/30 transition-colors"
            />
          </div>

          {/* Tabs */}
          <div className="flex space-x-1 bg-white/5 rounded-lg p-1 max-w-xs">
            <button
              onClick={() => setActiveTab('all')}
              className={`flex-1 px-4 py-2 rounded-md text-sm transition-all ${
                activeTab === 'all'
                  ? 'bg-blue-500/20 text-blue-400 border border-blue-400/30'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              All Conversations
            </button>
            <button
              onClick={() => setActiveTab('apps')}
              className={`flex-1 px-4 py-2 rounded-md text-sm transition-all ${
                activeTab === 'apps'
                  ? 'bg-green-500/20 text-green-400 border border-green-400/30'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              With Apps
            </button>
          </div>
        </div>

        {/* Conversations Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-32 bg-white/5 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : filteredConversations.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredConversations.map((conversation) => (
              <motion.div
                key={conversation.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="group relative p-6 rounded-lg bg-white/5 border border-transparent hover:bg-white/10 hover:border-white/20 cursor-pointer transition-all duration-200"
                onClick={() => handleSelectConversation(conversation)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <MessageSquare className="w-5 h-5 text-gray-400 flex-shrink-0" />
                    <h3 className="text-lg font-medium text-white truncate">
                      {conversation.title || 'Untitled Conversation'}
                    </h3>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-white transition-colors" />
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm text-gray-400">
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-4 h-4" />
                      <span>{formatDate(conversation.updatedAt)}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <MessageSquare className="w-4 h-4" />
                      <span>{conversation.messageCount || 0}</span>
                    </div>
                  </div>
                  
                  {conversation.hasGeneratedApp && (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2 text-green-400">
                        <Smartphone className="w-4 h-4" />
                        <span className="text-sm">App Generated</span>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRecreateApp(conversation.id);
                        }}
                        className="px-2 py-1 bg-green-500/20 border border-green-400/30 rounded text-green-400 hover:bg-green-500/30 transition-colors text-xs"
                      >
                        <Eye className="w-3 h-3 inline mr-1" />
                        View
                      </button>
                    </div>
                  )}
                </div>

                {/* Action buttons */}
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteConversation(conversation.id);
                    }}
                    className="p-1 rounded bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
                    title="Delete Conversation"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <MessageSquare className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-white mb-2">
              {searchTerm ? 'No matching conversations' : 'No conversations yet'}
            </h3>
            <p className="text-gray-400 mb-6">
              {searchTerm 
                ? 'Try a different search term or clear the filter' 
                : 'Start building apps to see your conversation history here'}
            </p>
            <button
              onClick={handleNewConversation}
              className="px-6 py-3 bg-blue-500/20 border border-blue-400/30 rounded-lg text-blue-400 hover:bg-blue-500/30 transition-colors"
            >
              Start Building
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
