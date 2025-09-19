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
import axios from 'axios';

export default function History() {
  const navigate = useNavigate();
  const [conversations, setConversations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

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
    navigate(`/AppBuilder?conversation=${conversation.id}`);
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


  // Render premium conversation history experience
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0b0c0f] via-[#12141b] to-[#171b24] text-white relative overflow-hidden">
      {/* Premium Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-orange-500/25 via-red-500/15 to-transparent rounded-full blur-3xl" />
        <div className="absolute top-1/2 right-0 w-96 h-96 bg-gradient-to-bl from-blue-500/10 via-purple-500/6 to-transparent rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-gradient-to-tr from-orange-500/20 via-red-500/12 to-transparent rounded-full blur-3xl" />
        <div className="absolute top-1/4 left-1/2 w-64 h-64 bg-gradient-to-br from-orange-400/15 via-orange-300/8 to-transparent rounded-full blur-2xl" />
      </div>
      
      <div className="relative z-10 max-w-7xl mx-auto p-8">
        {/* Luxury Header */}
        <motion.div 
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="mb-12"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <motion.button
                whileHover={{ scale: 1.05, x: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleBackToApp}
                className="group p-3 rounded-2xl bg-gradient-to-br from-white/5 via-white/10 to-white/5 border border-white/10 hover:border-white/20 shadow-2xl backdrop-blur-xl transition-all duration-300 hover:shadow-blue-500/10"
              >
                <ArrowLeft className="w-5 h-5 text-gray-400 group-hover:text-white transition-colors duration-200" />
              </motion.button>
              
              <div>
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2, duration: 0.6 }}
                  className="relative"
                >
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-orange-200 to-red-200 bg-clip-text text-transparent mb-2">
                    Conversation History
                  </h1>
                  <div className="absolute -bottom-1 left-0 w-full h-px bg-gradient-to-r from-transparent via-orange-500/80 to-red-500/60" />
                </motion.div>
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4, duration: 0.6 }}
                  className="text-gray-400 mt-3 text-lg font-light"
                >
                  {user ? (
                    <span className="flex items-center space-x-2">
                      <span>Welcome back,</span>
                      <span className="font-medium text-blue-300">{user.displayName || user.email}</span>
                      <div className="w-1 h-1 bg-blue-400 rounded-full animate-pulse" />
                    </span>
                  ) : (
                    <span className="flex items-center space-x-2">
                      <div className="w-4 h-4 border border-gray-500 border-t-transparent rounded-full animate-spin" />
                      <span>Loading...</span>
                    </span>
                  )}
                </motion.p>
              </div>
            </div>
            
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="flex items-center space-x-4"
            >
              {!isOnline && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="flex items-center space-x-3 px-4 py-2 bg-gradient-to-r from-red-500/10 via-red-500/20 to-red-500/10 border border-red-400/30 rounded-2xl backdrop-blur-xl shadow-lg shadow-red-500/5"
                >
                  <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse" />
                  <span className="text-red-300 text-sm font-medium">Offline</span>
                </motion.div>
              )}
              
              <motion.button
                whileHover={{ scale: 1.05, y: -1 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleNewConversation}
                className="group relative overflow-hidden px-6 py-3 bg-gradient-to-r from-orange-500/90 to-red-500/90 border border-orange-400/50 rounded-2xl shadow-2xl shadow-orange-500/25 backdrop-blur-xl transition-all duration-300 hover:shadow-orange-500/40 hover:border-orange-400/70"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-orange-400/20 to-red-400/20 blur-sm" />
                <div className="relative flex items-center space-x-3">
                  <Plus className="w-5 h-5 text-white group-hover:text-orange-100 transition-colors duration-200" />
                  <span className="text-white group-hover:text-orange-100 font-medium tracking-wide transition-colors duration-200">New Chat</span>
                </div>
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </motion.button>
            </motion.div>
          </div>
        </motion.div>

        {/* Luxury Error Display */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="mb-8 relative"
          >
            <div className="p-6 bg-gradient-to-r from-red-500/10 via-red-500/20 to-red-500/10 border border-red-400/30 rounded-2xl backdrop-blur-xl shadow-2xl shadow-red-500/10">
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-red-500/5 via-transparent to-red-500/5" />
              <div className="relative flex items-start space-x-4">
                <div className="flex-shrink-0 w-10 h-10 bg-red-500/20 rounded-xl flex items-center justify-center">
                  <div className="w-5 h-5 border-2 border-red-400 rounded-full flex items-center justify-center">
                    <div className="w-1 h-1 bg-red-400 rounded-full" />
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-red-300 font-medium mb-2">{error}</p>
                  <button 
                    onClick={loadConversations} 
                    className="group inline-flex items-center space-x-2 text-sm text-red-200 hover:text-red-100 transition-colors duration-200"
                  >
                    <span className="underline decoration-red-400/50 group-hover:decoration-red-300 transition-colors duration-200">Try again</span>
                    <div className="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform duration-200">
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Premium Search and Filters */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="mb-10 space-y-6"
        >
          {/* Sophisticated Search */}
          <div className="relative max-w-lg">
            <div className="absolute inset-0 bg-gradient-to-r from-orange-500/8 via-red-500/10 to-orange-500/8 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative group">
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10">
                <Search className="w-5 h-5 text-gray-400 group-focus-within:text-orange-400 transition-colors duration-200" />
              </div>
              <input
                type="text"
                placeholder="Search your conversations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-6 py-4 bg-gradient-to-r from-white/5 via-white/10 to-white/5 border border-white/10 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:border-orange-400/50 focus:shadow-lg focus:shadow-orange-500/10 backdrop-blur-xl transition-all duration-300 group-hover:border-white/20"
              />
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-transparent via-orange-500/5 to-transparent opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 pointer-events-none" />
            </div>
          </div>

          {/* Elegant Stats Display */}
          <div className="flex items-center justify-between">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6, duration: 0.5 }}
              className="flex items-center space-x-6"
            >
              {/* Total Conversations Badge */}
              <div className="flex items-center space-x-3 px-4 py-2 bg-gradient-to-r from-orange-500/10 via-red-500/15 to-orange-500/10 border border-orange-400/20 rounded-xl backdrop-blur-xl shadow-lg">
                <MessageSquare className="w-5 h-5 text-orange-400" />
                <span className="text-orange-300 text-sm font-medium">
                  {filteredConversations.length} conversations
                </span>
              </div>
              
              {/* Apps Generated Badge */}
              <div className="flex items-center space-x-3 px-4 py-2 bg-gradient-to-r from-green-500/10 via-green-500/15 to-green-500/10 border border-green-400/20 rounded-xl backdrop-blur-xl shadow-lg">
                <Smartphone className="w-5 h-5 text-green-400" />
                <span className="text-green-300 text-sm font-medium">
                  {filteredConversations.filter(conv => conv.hasGeneratedApp).length} apps generated
                </span>
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* Premium Conversations Showcase */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/5 via-white/10 to-white/5 border border-white/10 backdrop-blur-xl shadow-2xl"
              >
                <div className="p-8 h-48">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-gray-600/30 via-gray-500/40 to-gray-600/30 rounded-2xl animate-pulse" />
                      <div className="space-y-2">
                        <div className="w-32 h-4 bg-gradient-to-r from-gray-600/40 via-gray-500/50 to-gray-600/40 rounded-lg animate-pulse" />
                        <div className="w-20 h-3 bg-gradient-to-r from-gray-700/30 via-gray-600/40 to-gray-700/30 rounded animate-pulse" />
                      </div>
                    </div>
                    <div className="w-6 h-6 bg-gradient-to-br from-gray-600/20 via-gray-500/30 to-gray-600/20 rounded-full animate-pulse" />
                  </div>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <div className="w-16 h-3 bg-gradient-to-r from-gray-600/30 via-gray-500/40 to-gray-600/30 rounded animate-pulse" />
                      <div className="w-12 h-3 bg-gradient-to-r from-gray-600/30 via-gray-500/40 to-gray-600/30 rounded animate-pulse" />
                    </div>
                    <div className="w-24 h-6 bg-gradient-to-r from-gray-600/20 via-gray-500/30 to-gray-600/20 rounded-xl animate-pulse" />
                  </div>
                </div>
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-purple-500/5 animate-pulse" />
              </motion.div>
            ))}
          </div>
        ) : filteredConversations.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredConversations.map((conversation, index) => (
              <motion.div
                key={conversation.id}
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: index * 0.1, duration: 0.5, ease: "easeOut" }}
                whileHover={{ y: -8, scale: 1.02 }}
                className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-white/5 via-white/10 to-white/5 border border-white/10 hover:border-white/20 backdrop-blur-xl shadow-2xl hover:shadow-3xl cursor-pointer transition-all duration-500"
                onClick={() => handleSelectConversation(conversation)}
              >
                {/* Premium Background Effects */}
                <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 via-transparent to-red-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-orange-400/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute inset-0 bg-gradient-to-br from-transparent via-orange-500/2 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                
                {/* Card Content */}
                <div className="relative p-8 h-52 flex flex-col justify-between">
                  {/* Header Section */}
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center space-x-4 flex-1 min-w-0">
                      <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-orange-500/20 via-red-500/25 to-orange-500/20 border border-orange-400/30 rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-orange-500/20 transition-all duration-300">
                        <MessageSquare className="w-6 h-6 text-orange-400 group-hover:text-orange-300 transition-colors duration-300" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold text-white group-hover:text-orange-100 transition-colors duration-300 truncate mb-1">
                          {conversation.title || 'Untitled Conversation'}
                        </h3>
                        <p className="text-sm text-gray-400 group-hover:text-gray-300 transition-colors duration-300">
                          Created {formatDate(conversation.createdAt)}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-white group-hover:translate-x-1 transition-all duration-300" />
                  </div>
                  
                  {/* Stats and Features */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2 text-gray-400 group-hover:text-gray-300 transition-colors duration-300">
                          <Calendar className="w-4 h-4" />
                          <span>{formatDate(conversation.updatedAt)}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-gray-400 group-hover:text-gray-300 transition-colors duration-300">
                          <MessageSquare className="w-4 h-4" />
                          <span>{conversation.messageCount || 0} messages</span>
                        </div>
                      </div>
                    </div>
                    
                    {/* App Generation Badge */}
                    {conversation.hasGeneratedApp && (
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="flex items-center space-x-2 px-3 py-2 bg-gradient-to-r from-green-500/20 via-green-500/30 to-green-500/20 border border-green-400/30 rounded-xl backdrop-blur-sm shadow-lg shadow-green-500/10">
                            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                            <Smartphone className="w-4 h-4 text-green-400" />
                            <span className="text-green-300 text-sm font-medium">App Ready</span>
                          </div>
                        </div>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRecreateApp(conversation.id);
                          }}
                          className="group/btn px-3 py-2 bg-gradient-to-r from-green-500/20 via-green-500/30 to-green-500/20 border border-green-400/30 rounded-xl text-green-400 hover:text-green-300 hover:border-green-400/50 transition-all duration-300 shadow-lg hover:shadow-green-500/20"
                        >
                          <div className="flex items-center space-x-2">
                            <Eye className="w-4 h-4" />
                            <span className="text-sm font-medium">View</span>
                          </div>
                        </motion.button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Luxury Action Button */}
                <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-all duration-300">
                  <motion.button
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteConversation(conversation.id);
                    }}
                    className="p-2 bg-gradient-to-br from-red-500/20 via-red-500/30 to-red-500/20 border border-red-400/30 rounded-xl text-red-400 hover:text-red-300 hover:border-red-400/50 transition-all duration-300 shadow-lg hover:shadow-red-500/20 backdrop-blur-sm"
                    title="Delete Conversation"
                  >
                    <Trash2 className="w-4 h-4" />
                  </motion.button>
                </div>
                
                {/* Premium Glow Effect */}
                <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-orange-500/0 via-orange-500/5 to-red-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
              </motion.div>
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-center py-20 relative"
          >
            {/* Premium Empty State Background */}
            <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
              <div className="w-96 h-96 bg-gradient-to-br from-orange-500/8 via-red-500/12 to-orange-500/8 rounded-full blur-3xl" />
            </div>
            
            <div className="relative z-10">
              {/* Elegant Icon */}
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.2, duration: 0.8, type: "spring", stiffness: 200 }}
                className="w-24 h-24 mx-auto mb-8 bg-gradient-to-br from-gray-800/50 via-gray-700/60 to-gray-800/50 border border-gray-600/30 rounded-3xl flex items-center justify-center shadow-2xl backdrop-blur-xl"
              >
                <div className="w-20 h-20 bg-gradient-to-br from-orange-500/10 via-red-500/15 to-orange-500/10 rounded-2xl flex items-center justify-center">
                  <MessageSquare className="w-10 h-10 text-gray-400" />
                </div>
              </motion.div>
              
              {/* Premium Typography */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
              >
                <h3 className="text-3xl font-bold bg-gradient-to-r from-white via-gray-100 to-gray-200 bg-clip-text text-transparent mb-4">
                  {searchTerm ? 'No matching conversations' : 'Your conversation journey begins here'}
                </h3>
                <div className="w-24 h-px bg-gradient-to-r from-transparent via-orange-500/50 to-transparent mx-auto mb-6" />
              </motion.div>
              
              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6, duration: 0.6 }}
                className="text-gray-400 text-lg font-light mb-8 max-w-md mx-auto leading-relaxed"
              >
                {searchTerm 
                  ? 'Try adjusting your search terms or explore different conversation types' 
                  : 'Create your first conversation and watch as AI helps you build amazing applications'}
              </motion.p>
              
              {/* Premium CTA Button */}
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8, duration: 0.6 }}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleNewConversation}
                className="group relative overflow-hidden px-8 py-4 bg-gradient-to-r from-orange-500/20 via-red-500/25 to-orange-500/20 border border-orange-400/30 rounded-2xl shadow-2xl backdrop-blur-xl transition-all duration-300 hover:shadow-orange-500/25 hover:border-orange-400/50"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-orange-500/10 via-red-500/15 to-orange-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="relative flex items-center space-x-3">
                  <div className="w-6 h-6 bg-gradient-to-br from-orange-400/20 to-red-400/20 rounded-lg flex items-center justify-center">
                    <Plus className="w-4 h-4 text-orange-400 group-hover:text-orange-300 transition-colors duration-200" />
                  </div>
                  <span className="text-orange-400 group-hover:text-orange-300 font-semibold tracking-wide transition-colors duration-200">
                    {searchTerm ? 'Clear Search' : 'Start Building'}
                  </span>
                </div>
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </motion.button>
              
              {/* Subtle Animation Elements */}
              <motion.div
                animate={{ 
                  y: [0, -10, 0],
                  rotate: [0, 5, -5, 0]
                }}
                transition={{ 
                  duration: 6,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="absolute top-10 left-1/4 w-2 h-2 bg-orange-400/30 rounded-full blur-sm"
              />
              <motion.div
                animate={{ 
                  y: [0, 15, 0],
                  rotate: [0, -10, 10, 0]
                }}
                transition={{ 
                  duration: 8,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 2
                }}
                className="absolute top-20 right-1/3 w-1.5 h-1.5 bg-red-400/30 rounded-full blur-sm"
              />
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
