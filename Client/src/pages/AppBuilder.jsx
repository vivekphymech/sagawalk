import React, { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import { Send, Code, MessageSquare, GripVertical, Maximize2, Minimize2, History, X, Library, ShoppingCart } from "lucide-react";
import axios from "axios";
import CodeViewer from "../components/CodeViewer";
import { auth } from '../firebase/firebaseconfig';
import { conversationService, messageService } from '../services/firestoreService';
import { errorHandlers, rateLimiter } from '../utils/validation';
import { projectService } from "../services/projectService";



const generateTempId = () => `temp_${crypto.randomUUID()}`;

export default function AiAppStudio() {
  const navigate = useNavigate();
  const location = useLocation();
  const [messages, setMessages] = useState([
    { id: 1, role: "assistant", text: "Welcome! Let's build something beautiful. I'm here to help you create amazing mobile applications with just simple descriptions. What would you like to build today?" }
  ]);
  const [input, setInput] = useState("");
  const [showCode, setShowCode] = useState(false)
  const [currentRequestId, setCurrentRequestId] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  
  // Conversation and user state
  const [currentConversationId, setCurrentConversationId] = useState(null);
  const [user, setUser] = useState(null);
  const [isLoadingConversation, setIsLoadingConversation] = useState(false);
  const [error, setError] = useState(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  
  // Resize functionality state
  const [chatWidth, setChatWidth] = useState(450);
  const [isResizing, setIsResizing] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const resizeRef = useRef(null);
  const chatRef = useRef(null);
  
  // Collapsible state for operations (files/folders/commands)
  const [collapsedOps, setCollapsedOps] = useState(new Set());
  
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

  // Check user authentication and network status
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        setUser(user);
        setError(null);
        
        const urlParams = new URLSearchParams(location.search);
        const conversationId = urlParams.get('conversation');
        if (conversationId) {
          console.log('💬 AppBuilder: Loading conversation from URL:', conversationId);
          loadConversationFromHistory(conversationId, user);
          sessionStorage.removeItem('tempProjectId'); // Clear temp ID when loading a real conversation
        } else {
          let tempId = sessionStorage.getItem('tempProjectId');
          if (!tempId) {
            tempId = generateTempId();
            sessionStorage.setItem('tempProjectId', tempId);
            console.log('✨ AppBuilder: No conversation found, creating temporary project ID:', tempId);
          }
          setCurrentConversationId(tempId);
        }
      } else {
        window.location.href = '/login';
      }
    });

    const handleOnline = () => {
      setIsOnline(true);
      setError(null);
    };
    
    const handleOffline = () => {
      setIsOnline(false);
      setError('You are currently offline. Some features may not work properly.');
    };
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      unsubscribe();
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [location.search]); // Re-run when URL params change

  // Load conversation from history (URL parameter)
  const loadConversationFromHistory = async (conversationId, userParam) => {
    console.log('💬 AppBuilder: loadConversationFromHistory called', { conversationId, hasUser: !!userParam });
    setIsLoadingConversation(true);
    setError(null);
    
    try {
      const currentUser = userParam || user;
      if (!currentUser) {
        console.error('❌ AppBuilder: No user available for loading conversation');
        return;
      }
      
      console.log('🔑 AppBuilder: Getting user token for conversation load...');
      const token = await currentUser.getIdToken();
      
      console.log('📄 AppBuilder: Fetching messages for conversation:', conversationId);
      const response = await axios.get(`http://localhost:5000/api/conversations/${conversationId}/messages`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      console.log('📄 AppBuilder: Messages received:', {
        count: response.data.messages?.length || 0,
        messages: response.data.messages
      });
      
      if (response.data.messages && response.data.messages.length > 0) {
        // Convert Firestore messages to UI format
        const loadedMessages = response.data.messages.map((msg, index) => {
          console.log(`🔍 AppBuilder: Processing message ${index + 1}:`, {
            id: msg.id,
            role: msg.role,
            contentLength: msg.content?.length || 0,
            contentPreview: msg.content?.substring(0, 100) + '...',
            timestamp: msg.timestamp
          });
          
          return {
            id: msg.id || `msg-${index}`,
            role: msg.role,
            text: msg.content, // For AppBuilder UI
            content: msg.content, // For ConversationHistoryView
            timestamp: msg.timestamp,
            isComplete: true // Mark as complete since it's from history
          };
        });
        
        console.log('🎨 AppBuilder: Setting messages and conversation ID', {
          messageCount: loadedMessages.length,
          conversationId
        });
        
        setMessages(loadedMessages);
        setCurrentConversationId(conversationId);
        
        // Clear URL parameter after loading to avoid reloading on refresh
        const newUrl = window.location.pathname;
        window.history.replaceState({}, '', newUrl);
      } else {
        console.log('⚠️ AppBuilder: No messages found for conversation');
        setError('No messages found in this conversation');
      }
    } catch (error) {
      console.error('❌ AppBuilder: Error loading conversation from history:', error);
      setError('Failed to load conversation. Please try again.');
    } finally {
      setIsLoadingConversation(false);
    }
  };
  
  // Handle conversation selection from history (legacy function - kept for compatibility)
  const handleSelectConversation = async (conversation) => {
    await loadConversationFromHistory(conversation.id, user);
  };

  // Handle new conversation
  const handleNewConversation = () => {
    setMessages([
      { id: 1, role: "assistant", text: "Welcome! Let's build something beautiful. I'm here to help you create amazing mobile applications with just simple descriptions. What would you like to build today?" }
    ]);
    setCurrentConversationId(null);
    setPreviewUrl(null);
    setCurrentRequestId(null);
  };

  const handleSend = () => {
    handleprompt();
  };

  const handleprompt = async () => {
    if (!input.trim() || isGenerating || !user) return;
    
    // Check if user is online
    if (!isOnline) {
      setError('You are offline. Please check your internet connection and try again.');
      return;
    }
    
    // Rate limiting check
    try {
      rateLimiter.checkLimit(user.uid, 30, 60000); // 30 requests per minute
    } catch (rateLimitError) {
      setError(rateLimitError.message);
      return;
    }
    
    const userMessage = { id: Date.now(), role: "user", text: input };
    const assistantMessageId = Date.now() + 1;
    
    setMessages(prev => [...prev, userMessage]);
    setIsGenerating(true);
    setError(null); // Clear any previous errors
    const currentInput = input;
    setInput("");

    // Hoist and stabilize the conversation ID for the entire prompt lifecycle
    let conversationIdToUse = currentConversationId;
    
    try {
      // Ensure we have a conversation ID before any streaming begins
      if (!conversationIdToUse || conversationIdToUse.startsWith('temp_')) {
        const newConversationId = await conversationService.createConversation(user.uid, currentInput);
        if (conversationIdToUse && conversationIdToUse.startsWith('temp_')) {
          projectService.migrateProject(conversationIdToUse, newConversationId);
          sessionStorage.removeItem('tempProjectId'); // Clear temp ID after migration
        }
        conversationIdToUse = newConversationId;
        setCurrentConversationId(newConversationId);
        console.log('New conversation created:', newConversationId);
      }
      
      // Save user message to Firestore
      console.log('💾 Saving user message to Firestore...', {
        conversationId: conversationIdToUse,
        content: currentInput.substring(0, 50) + '...',
        role: 'user'
      });
      
      await messageService.addMessage(conversationIdToUse, {
        role: 'user',
        content: currentInput
      });
      console.log('✅ User message saved to Firestore successfully');
    } catch (dbError) {
      console.error('Error saving user message:', dbError);
      setError(errorHandlers.handleFirestoreError(dbError));
      // Continue with AI generation even if DB save fails
    }
    
    try {
      const project = projectService.getProject();

      // Use EventSource for Server-Sent Events
      const response = await fetch('http://localhost:5000/api/stream-prompt', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt: currentInput, components: project })
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let currentAssistantMessage = { 
        id: assistantMessageId, 
        role: "assistant", 
        introText: "", // Clean intro text
        conclusionText: "", // Clean conclusion text
        text: "", // Combined text for compatibility
        isStreaming: true, 
        processingSteps: [],
        currentPhase: 'intro' // 'intro', 'operations', 'conclusion'
      };
      
      setMessages(prev => [...prev, currentAssistantMessage]);

      while (true) {
        const { done, value } = await reader.read();
        
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop(); // Keep incomplete line in buffer
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              
              switch (data.type) {
                case 'status':
                  // Update status non-destructively (do not overwrite AI text)
                  setMessages(prev => prev.map(msg => 
                    msg.id === assistantMessageId 
                      ? { ...msg, statusMessage: data.message, isStatus: true }
                      : msg
                  ));
                  break;
                  
                case 'intro':
                  // Handle intro text - deduplicate before setting
                  setMessages(prev => prev.map(msg => {
                    if (msg.id === assistantMessageId) {
                      // Deduplicate intro text by removing any repeated paragraphs
                      const existingParagraphs = new Set((msg.introText || '').split('\n').map(p => p.trim()).filter(p => p));
                      const newParagraphs = data.content.split('\n').map(p => p.trim()).filter(p => p);
                      const uniqueNewParagraphs = newParagraphs.filter(p => !existingParagraphs.has(p));
                      
                      // Only append unique paragraphs
                      const updatedIntroText = msg.introText ? 
                        (uniqueNewParagraphs.length > 0 ? 
                          msg.introText + '\n' + uniqueNewParagraphs.join('\n') : 
                          msg.introText) :
                        data.content;
                        
                      return { 
                        ...msg, 
                        introText: updatedIntroText, 
                        text: updatedIntroText, 
                        currentPhase: 'intro',
                        isStatus: false 
                      };
                    }
                    return msg;
                  }));
                  break;
                  
                case 'phase':
                  // Handle phase transitions
                  setMessages(prev => prev.map(msg => 
                    msg.id === assistantMessageId 
                      ? { ...msg, currentPhase: data.to }
                      : msg
                  ));
                  break;
                  
                
                case 'text':
                  // Legacy fallback for old text format
                  const cleanContent = data.content.replace(/<sagawalkArtifact[\s\S]*?<\/sagawalkArtifact>/g, '').trim();
                  if (cleanContent) {
                    setMessages(prev => prev.map(msg => 
                      msg.id === assistantMessageId 
                        ? { ...msg, text: (msg.text || '') + cleanContent, isStatus: false }
                        : msg
                    ));
                  }
                  break;
                  
                case 'processing':
                  // Add processing step
                  setMessages(prev => prev.map(msg => 
                    msg.id === assistantMessageId 
                      ? { 
                          ...msg, 
                          processingSteps: [...(msg.processingSteps || []), {
                            id: Date.now() + Math.random(),
                            message: data.message,
                            type: data.processingType,
                            timestamp: new Date().toISOString()
                          }]
                        }
                      : msg
                  ));
                  // Default operations panel to collapsed for this message
                  setCollapsedOps(prev => {
                    const next = new Set(prev);
                    next.add(assistantMessageId);
                    return next;
                  });
                  break;
                  
                case 'complete':
                  // Update with completion and preview URL
                  setCurrentRequestId(data.requestId);
                  setPreviewUrl(data.expoUrl);
                  
                  setMessages(prev => prev.map(msg => 
                    msg.id === assistantMessageId 
                      ? { 
                          ...msg,
                          isStreaming: false,
                          isComplete: true,
                          isStatus: false,
                          expoUrl: data.expoUrl
                          // Don't override text here - keep our structured streaming approach
                        }
                      : msg
                  ));
                  
                  // Save COMPLETE AI response to Firestore and mark conversation as having generated app
                  if (conversationIdToUse) {
                    // Get the current accumulated text from state
                    setTimeout(() => {
                      setMessages(currentMessages => {
                        const currentMsg = currentMessages.find(msg => msg.id === assistantMessageId);
                        if (currentMsg) {
                          // Use the clean structured text
                          const cleanResponse = currentMsg.text || '';
                          
                          console.log('💾 Saving structured AI response to Firestore:', {
                            responseLength: cleanResponse.length,
                            preview: cleanResponse.substring(0, 200) + '...'
                          });
                          
                          // Save complete AI response to Firestore
                          messageService.addMessage(conversationIdToUse, {
                            role: 'assistant',
                            content: cleanResponse, // Store the structured clean response
                            metadata: {
                              model: 'gemini-2.5-flash',
                              responseTime: Date.now() - parseInt(assistantMessageId),
                              streamedLength: currentMsg.text?.length || 0,
                              completeLength: cleanResponse.length
                            },
                            appGenerated: {
                              isComplete: true,
                              generationTime: Date.now() - parseInt(assistantMessageId),
                              expoUrl: data.expoUrl
                            }
                          }).then(() => {
                            console.log('✅ Complete AI response saved to Firestore successfully');
                            // Mark conversation as having generated app
                            conversationService.updateConversation(conversationIdToUse, {
                              hasGeneratedApp: true
                            }).then(() => {
                              console.log('✅ Conversation marked as having generated app');
                            }).catch(err => console.error('❌ Error updating conversation:', err));
                          }).catch(err => {
                            console.error('❌ Error saving complete AI response:', err);
                            console.error('Error details:', err.message);
                          });
                        }
                        return currentMessages;
                      });
                    }, 100); // Small delay to ensure state is updated
                  }
                  break;
                  
                case 'error':
                  setMessages(prev => prev.map(msg => 
                    msg.id === assistantMessageId 
                      ? { ...msg, text: data.message, isStreaming: false, isError: true }
                      : msg
                  ));
                  break;
              }
            } catch (parseError) {
              console.error('Error parsing SSE data:', parseError);
            }
          }
        }
      }
      
      // Save any remaining AI response to Firestore (if not already saved by completion)
      if (conversationIdToUse) {
        // Use setTimeout to ensure messages state is updated
        setTimeout(() => {
          setMessages(prev => {
            const finalMessage = prev.find(msg => msg.id === assistantMessageId);
            if (finalMessage && !finalMessage.isComplete) {
              messageService.addMessage(conversationIdToUse, {
                role: 'assistant',
                content: finalMessage.text || 'Empty response',
                metadata: {
                  model: 'gemini-2.5-flash',
                  responseTime: Date.now() - parseInt(assistantMessageId)
                }
              }).then(() => {
                console.log('✅ AI response saved to Firestore (fallback)');
              }).catch(err => {
                console.error('❌ Error saving AI response (fallback):', err);
                console.error('Error details:', err.message);
              });
            }
            return prev;
          });
        }, 1000);
      }
      
    } catch (error) {
      console.error('Error with streaming:', error);
      
      setMessages(prev => prev.map(msg => 
        msg.id === assistantMessageId 
          ? { id: assistantMessageId, role: "assistant", text: "Sorry, there was an error generating your app. Please try again.", isError: true }
          : msg
      ).filter(msg => msg.id === assistantMessageId ? true : msg.id !== assistantMessageId));
      
      if (messages.find(msg => msg.id === assistantMessageId)) {
        // Message already exists, just update it
      } else {
        // Add error message
        setMessages(prev => [...prev, { 
          id: assistantMessageId, 
          role: "assistant", 
          text: "Sorry, there was an error generating your app. Please try again.", 
          isError: true 
        }]);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-[#0b0c0f] via-[#12141b] to-[#171b24] text-white relative overflow-hidden">
      
      {/* Error Display */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -50 }}
          className="absolute top-4 left-1/2 transform -translate-x-1/2 z-50 max-w-md w-full mx-4"
        >
          <div className="bg-red-500/90 backdrop-blur-sm border border-red-400/50 text-white px-4 py-3 rounded-lg shadow-xl">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">{error}</p>
              <button
                onClick={() => setError(null)}
                className="ml-3 text-red-200 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {!isOnline && (
              <div className="mt-2 flex items-center space-x-2">
                <div className="w-2 h-2 bg-red-300 rounded-full animate-pulse" />
                <span className="text-xs text-red-200">Offline Mode</span>
              </div>
            )}
          </div>
        </motion.div>
      )}
      {/* Premium Toggle Buttons */}
      <div className="absolute top-6 right-6 flex space-x-2 z-30">
        {/* Conversation History Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/history')}
          className="group relative overflow-hidden px-4 py-3 rounded-xl transition-all duration-300 shadow-lg border backdrop-blur-sm bg-white/5 border-white/20 text-gray-300 hover:bg-white/10 hover:border-white/30 hover:text-white"
        >
          <div className="relative flex items-center space-x-2">
            <History className="h-4 w-4" />
            <span className="text-sm font-medium tracking-wide">History</span>
          </div>
        </motion.button>
        {/* Component Library Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate(`/project/${currentConversationId}/components`)}
          disabled={!currentConversationId}
          className="group relative overflow-hidden px-4 py-3 rounded-xl transition-all duration-300 shadow-lg border backdrop-blur-sm bg-white/5 border-white/20 text-gray-300 hover:bg-white/10 hover:border-white/30 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <div className="relative flex items-center space-x-2">
            <Library className="h-4 w-4" />
            <span className="text-sm font-medium tracking-wide">Components</span>
          </div>
        </motion.button>
        {/* Cart Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate(`/project/${currentConversationId}/cart`)}
          disabled={!currentConversationId}
          className="group relative overflow-hidden px-4 py-3 rounded-xl transition-all duration-300 shadow-lg border backdrop-blur-sm bg-white/5 border-white/20 text-gray-300 hover:bg-white/10 hover:border-white/30 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <div className="relative flex items-center space-x-2">
            <ShoppingCart className="h-4 w-4" />
            <span className="text-sm font-medium tracking-wide">Cart</span>
          </div>
        </motion.button>
        {/* Chat View Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowCode(false)}
          className={`group relative overflow-hidden px-4 py-3 rounded-xl transition-all duration-300 shadow-lg border backdrop-blur-sm ${
            !showCode 
              ? "bg-gradient-to-r from-orange-500/90 to-red-500/90 border-orange-400/50 text-white shadow-orange-500/25"
              : "bg-white/5 border-white/20 text-gray-300 hover:bg-white/10 hover:border-white/30 hover:text-white"
          }`}
        >
          {/* Premium glow effect for active state */}
          {!showCode && (
            <div className="absolute inset-0 bg-gradient-to-r from-orange-400/20 to-red-400/20 blur-sm" />
          )}
          
          <div className="relative flex items-center space-x-2">
            <MessageSquare className="h-4 w-4" />
            <span className="text-sm font-medium tracking-wide">Chat</span>
          </div>
          
          {/* Active indicator */}
          {!showCode && (
            <motion.div 
              layoutId="activeTab"
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-orange-300 to-red-300"
              transition={{ type: "spring", damping: 15, stiffness: 200 }}
            />
          )}
        </motion.button>
        
        {/* Code View Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowCode(true)}
          className={`group relative overflow-hidden px-4 py-3 rounded-xl transition-all duration-300 shadow-lg border backdrop-blur-sm ${
            showCode 
              ? "bg-gradient-to-r from-blue-500/90 to-indigo-500/90 border-blue-400/50 text-white shadow-blue-500/25"
              : "bg-white/5 border-white/20 text-gray-300 hover:bg-white/10 hover:border-white/30 hover:text-white"
          }`}
        >
          {/* Premium glow effect for active state */}
          {showCode && (
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400/20 to-indigo-400/20 blur-sm" />
          )}
          
          <div className="relative flex items-center space-x-2">
            <Code className="h-4 w-4" />
            <span className="text-sm font-medium tracking-wide">Code</span>
          </div>
          
          {/* Active indicator */}
          {showCode && (
            <motion.div 
              layoutId="activeTab"
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-300 to-indigo-300"
              transition={{ type: "spring", damping: 15, stiffness: 200 }}
            />
          )}
        </motion.button>
      </div>

      {/* Chat Sidebar */}
      <AnimatePresence>
        {!showCode && (
          <motion.div
            ref={chatRef}
            initial={{ x: -320, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -320, opacity: 0 }}
            transition={{ type: "spring", damping: 20 }}
            style={{ 
              width: chatWidth,
              transition: isResizing ? 'none' : 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
            }}
            className={`absolute left-0 top-0 bottom-0 flex flex-col bg-gradient-to-br from-gray-900/95 via-gray-800/95 to-black/95 backdrop-blur-2xl border-r border-white/10 shadow-2xl z-20 overflow-hidden ${
              isResizing ? 'select-none' : ''
            }`}
          >
            {/* Clean Chat Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/5">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                <span className="text-white/80 text-sm font-medium">Chat</span>
              </div>
              <button
                onClick={toggleMaximize}
                className="p-2 rounded-lg hover:bg-white/5 transition-all duration-200 text-gray-400 hover:text-white"
              >
                {isMaximized ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>
            
            {/* Conversation Loading Overlay */}
            {isLoadingConversation && (
              <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
                <div className="bg-gray-800/90 border border-gray-700/50 rounded-xl p-6 shadow-2xl">
                  <div className="flex items-center space-x-3">
                    <div className="w-6 h-6 border-2 border-blue-400/20 border-t-blue-400 rounded-full animate-spin" />
                    <span className="text-white text-sm font-medium">Loading conversation...</span>
                  </div>
                </div>
              </div>
            )}

            
            
            {/** Messages Container **/}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
              {messages.map((msg, index) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ 
                    duration: 0.4, 
                    delay: index * 0.1,
                    type: "spring",
                    stiffness: 200 
                  }}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} mb-4`}
                >
                  <div className={`relative ${msg.role === "user" ? "max-w-[85%]" : "max-w-[90%]"} group`}>
                    {/* Premium Message Container */}
                    <div className={`relative transition-all duration-300 ${
                      msg.role === "user"
                        ? "ml-auto"
                        : "mr-auto"
                    }`}>
                      {/* Premium Message Container with Avatar */}
                      <div className={`flex items-start space-x-3 ${msg.role === "user" ? "flex-row-reverse space-x-reverse" : ""}`}>
                        {/* AI Avatar (only for AI messages) */}
                        {msg.role !== "user" && (
                          <div className="flex-shrink-0 mt-1">
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-500/15 to-purple-500/15 border border-blue-400/30 rounded-xl flex items-center justify-center shadow-md">
                              <div className="w-3 h-3 bg-gradient-to-br from-blue-400/80 to-purple-400/80 rounded-md" />
                            </div>
                          </div>
                        )}
                        
                        {/* Professional Message Styling */}
                        <div className={`relative flex-1 px-5 py-4 shadow-xl transition-all duration-300 group-hover:shadow-2xl ${
                          msg.role === "user"
                            ? "bg-gradient-to-br from-orange-500/70 to-red-500/70 border border-orange-400/40 text-white rounded-2xl rounded-br-md backdrop-blur-sm"
                        : msg.isError 
                              ? "bg-gradient-to-br from-red-950/60 via-red-900/40 to-red-950/60 border border-red-500/30 text-red-100 backdrop-blur-xl rounded-2xl rounded-bl-md"
                              : "bg-gradient-to-br from-gray-900/90 via-slate-800/95 to-gray-900/90 border border-gray-600/30 text-gray-50 backdrop-blur-xl rounded-2xl rounded-bl-md relative overflow-hidden"
                        }`}>
                          {/* Subtle gradient overlay for AI messages */}
                          {msg.role !== "user" && !msg.isError && (
                            <>
                              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/3 via-transparent to-purple-500/3 pointer-events-none" />
                              <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-blue-400/20 to-transparent" />
                              <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-purple-400/15 to-transparent" />
                            </>
                          )}
                          
                          {msg.statusMessage && (
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-2">
                            <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse" />
                            <span className="text-xs text-blue-300/90">{msg.statusMessage}</span>
                          </div>
                        </div>
                      )}
                      
                      {/* Structured Message Display */}
                      <div className="structured-message space-y-4">
                        {/* 1. Intro Text - Always shown first */}
                        {msg.introText && (
                          <div className="intro-section">
                            <div className="text-sm leading-6 font-normal text-gray-100 text-left">
                              {msg.introText.split('\n').map((line, lineIndex) => {
                                if (line.trim() === '') return <div key={lineIndex} className="h-3" />;
                                return (
                                  <div key={lineIndex} className="mb-1 last:mb-0 text-left">
                                    {line}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                        
                        {/* Legacy text fallback for compatibility */}
                        {!msg.introText && !msg.conclusionText && msg.text && (
                          <div className="text-sm leading-6 font-normal text-gray-100 text-left">
                            {msg.text.split('\n').map((line, lineIndex) => {
                              // Handle empty lines
                              if (line.trim() === '') {
                                return <div key={lineIndex} className="h-3" />;
                              }
                              
                              // Handle bullet points and lists
                              if (line.trim().startsWith('- ') || line.trim().startsWith('• ')) {
                                return (
                                  <div key={lineIndex} className="flex items-start space-x-2 mb-1 text-left">
                                    <span className="text-orange-400 mt-1 text-xs">•</span>
                                    <span className="flex-1 text-left">{line.replace(/^[\s]*[-•]\s*/, '')}</span>
                                  </div>
                                );
                              }
                              
                              // Handle numbered lists
                              const numberedMatch = line.match(/^\s*(\d+\.)\s*(.*)$/);
                              if (numberedMatch) {
                                return (
                                  <div key={lineIndex} className="flex items-start space-x-2 mb-1 text-left">
                                    <span className="text-orange-400 font-medium text-sm min-w-[1.5rem]">{numberedMatch[1]}</span>
                                    <span className="flex-1 text-left">{numberedMatch[2]}</span>
                                  </div>
                                );
                              }
                              
                              // Handle headers (lines that end with :)
                              if (line.trim().endsWith(':') && line.trim().length > 1) {
                                return (
                                  <div key={lineIndex} className="font-medium text-gray-50 mb-2 mt-3 first:mt-0 text-left">
                                    {line}
                                  </div>
                                );
                              }
                              
                              // Regular paragraphs
                              return (
                                <div key={lineIndex} className="mb-1 last:mb-0 text-left">
                                  {line}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                      
                      {/* Premium Processing Steps */}
                      {msg.processingSteps && msg.processingSteps.length > 0 && (
                        <div className="mt-4">
                          {/* Professional Progress Header */}
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center space-x-2">
                              <div className="w-1 h-4 bg-gradient-to-b from-orange-500 to-red-500 rounded-full" />
                              <span className="text-xs font-medium text-orange-300">Building Your App</span>
                            </div>
                            <button
                              onClick={() => setCollapsedOps(prev => { const n = new Set(prev); if (n.has(msg.id)) { n.delete(msg.id); } else { n.add(msg.id); } return n; })}
                              className="text-xs text-gray-400 hover:text-gray-300 transition-colors inline-flex items-center space-x-1"
                              title="Toggle operations"
                            >
                              <span className="font-mono">{msg.processingSteps.length} operations</span>
                              <svg className={`w-3 h-3 transform transition-transform ${collapsedOps.has(msg.id) ? '' : 'rotate-180'}`} fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.19l3.71-3.96a.75.75 0 011.08 1.04l-4.25 4.53a.75.75 0 01-1.08 0L5.21 8.27a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                              </svg>
                            </button>
                          </div>
                          
                          {!collapsedOps.has(msg.id) && (
                            <>
                              {/* Premium Progress Bar */}
                              <div className="mb-4">
                                <div className="h-1 bg-gray-800 rounded-full overflow-hidden">
                                  <motion.div 
                                    className="h-full bg-gradient-to-r from-orange-500 via-red-500 to-orange-600 rounded-full"
                                    initial={{ width: '0%' }}
                                    animate={{ width: msg.isComplete ? '100%' : `${(msg.processingSteps.length / (msg.processingSteps.length + 2)) * 100}%` }}
                                    transition={{ duration: 0.5, ease: "easeInOut" }}
                                  />
                                </div>
                              </div>
                              
                              {/* Elegant Processing Timeline */}
                              <div className="space-y-3">
                                {msg.processingSteps.map((step, stepIndex) => (
                                  <motion.div
                                key={step.id}
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                transition={{ 
                                  delay: stepIndex * 0.15,
                                  duration: 0.4,
                                  ease: "easeOut"
                                }}
                                className="group relative"
                              >
                                {/* Timeline Connector */}
                                {stepIndex < msg.processingSteps.length - 1 && (
                                  <div className="absolute left-4 top-8 w-px h-6 bg-gradient-to-b from-orange-500/50 to-transparent" />
                                )}
                                
                                <div className="flex items-start space-x-3 p-3 rounded-xl bg-gradient-to-br from-white/3 to-white/1 border border-white/5 hover:border-orange-500/20 transition-all duration-300 group-hover:shadow-lg group-hover:shadow-orange-500/5">
                                  {/* Professional Icons */}
                                  <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center shadow-lg border transition-all duration-300 ${
                                    step.type === 'folder' 
                                      ? 'bg-gradient-to-br from-amber-500/20 to-yellow-600/20 border-amber-400/30 group-hover:border-amber-400/50' 
                                      : step.type === 'file'
                                        ? 'bg-gradient-to-br from-emerald-500/20 to-green-600/20 border-emerald-400/30 group-hover:border-emerald-400/50'
                                        : step.type === 'shell'
                                          ? 'bg-gradient-to-br from-violet-500/20 to-purple-600/20 border-violet-400/30 group-hover:border-violet-400/50'
                                          : 'bg-gradient-to-br from-blue-500/20 to-indigo-600/20 border-blue-400/30 group-hover:border-blue-400/50'
                                  }`}>
                                    {step.type === 'folder' && (
                                      <svg className="w-4 h-4 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                                        <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
                                      </svg>
                                    )}
                                    {step.type === 'file' && (
                                      <svg className="w-4 h-4 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                                      </svg>
                                    )}
                                    {step.type === 'shell' && (
                                      <svg className="w-4 h-4 text-violet-400" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M2 5a2 2 0 012-2h12a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V5zm3.293 1.293a1 1 0 011.414 0l3 3a1 1 0 010 1.414l-3 3a1 1 0 01-1.414-1.414L7.586 10 5.293 7.707a1 1 0 010-1.414zM11 12a1 1 0 100 2h3a1 1 0 100-2h-3z" clipRule="evenodd" />
                                      </svg>
                                    )}
                                    {step.type !== 'folder' && step.type !== 'file' && step.type !== 'shell' && (
                                      <svg className="w-4 h-4 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                                      </svg>
                                    )}
                                  </div>
                                  
                                  {/* Enhanced Content */}
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between">
                                      <p className="text-sm font-medium text-gray-200 group-hover:text-white transition-colors duration-200">
                                        {step.message.replace(/^[📁📄⚡🔧]\s*/, '')}
                                      </p>
                                      <div className="flex items-center space-x-2">
                                        {/* Pulse Animation for Active Step */}
                                        <div className={`w-2 h-2 rounded-full ${
                                          stepIndex === msg.processingSteps.length - 1 && !msg.isComplete
                                            ? 'bg-orange-400 animate-pulse'
                                            : 'bg-green-400'
                                        }`} />
                                        <span className="text-xs text-gray-500 font-mono">
                                          {new Date(step.timestamp).toLocaleTimeString('en-US', { 
                                            hour12: false, 
                                            timeStyle: 'medium' 
                                          }).split(':').slice(0, 2).join(':')}
                                        </span>
                                      </div>
                                    </div>
                                    
                                    {/* Operation Type Badge */}
                                    <div className="mt-1">
                                      <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${
                                        step.type === 'folder'
                                          ? 'bg-amber-500/10 border-amber-400/20 text-amber-300'
                                          : step.type === 'file'
                                            ? 'bg-emerald-500/10 border-emerald-400/20 text-emerald-300'
                                            : step.type === 'shell'
                                              ? 'bg-violet-500/10 border-violet-400/20 text-violet-300'
                                              : 'bg-blue-500/10 border-blue-400/20 text-blue-300'
                                      }`}>
                                        {step.type === 'folder' ? 'Directory' :
                                         step.type === 'file' ? 'File Creation' :
                                         step.type === 'shell' ? 'Command' : 'Process'}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                            ))}
                          </div>
                            </>
                          )}
                        </div>
                      )}
                      
                      {/* 3. Conclusion Text - Shown after operations */}
                      {msg.conclusionText && (
                        <div className="conclusion-section mt-4">
                          <div className="flex items-center space-x-2 mb-3">
                            <div className="w-1 h-4 bg-gradient-to-b from-green-500 to-emerald-500 rounded-full" />
                            <span className="text-xs font-medium text-green-300">Summary</span>
                          </div>
                          <div className="text-sm leading-6 font-normal text-gray-100 text-left bg-gradient-to-br from-green-500/5 to-emerald-500/5 border border-green-500/20 rounded-lg p-3">
                            {msg.conclusionText.split('\n').map((line, lineIndex) => {
                              if (line.trim() === '') return <div key={lineIndex} className="h-3" />;
                              
                              // Handle bullet points for conclusion
                              if (line.trim().startsWith('- ') || line.trim().startsWith('• ')) {
                                return (
                                  <div key={lineIndex} className="flex items-start space-x-2 mb-1 text-left">
                                    <span className="text-green-400 mt-1 text-xs">•</span>
                                    <span className="flex-1 text-left">{line.replace(/^[\s]*[-•]\s*/, '')}</span>
                                  </div>
                                );
                              }
                              
                              return (
                                <div key={lineIndex} className="mb-1 last:mb-0 text-left">
                                  {line}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      
                      {/* Premium Streaming Indicator */}
                      {msg.isStreaming && (
                        <div className="mt-4 pt-4">
                          <div className="relative">
                            {/* Animated Background Gradient */}
                            <div className="absolute inset-0 bg-gradient-to-r from-orange-500/5 via-red-500/10 to-orange-500/5 rounded-lg animate-pulse" />
                            
                            <div className="relative p-3 border border-orange-500/20 rounded-lg backdrop-blur-sm">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                  {/* Sophisticated Loading Animation */}
                                  <div className="relative w-6 h-6">
                                    <div className="absolute inset-0">
                                      <div className="w-full h-full border-2 border-orange-500/20 rounded-full" />
                                      <div className="absolute inset-0 w-full h-full border-2 border-transparent border-t-orange-500 rounded-full animate-spin" />
                                    </div>
                                    <div className="absolute inset-1">
                                      <div className="w-full h-full border border-orange-400/30 rounded-full" />
                                      <div className="absolute inset-0 w-full h-full border border-transparent border-b-orange-400 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }} />
                                    </div>
                                  </div>
                                  
                                  <div>
                                    <div className="flex items-center space-x-2 mb-1">
                                      <span className="text-sm font-medium text-orange-300">AI Processing</span>
                                      <div className="flex space-x-1">
                                        <div className="w-1 h-1 bg-orange-400 rounded-full animate-pulse" style={{ animationDelay: '0s' }} />
                                        <div className="w-1 h-1 bg-orange-400 rounded-full animate-pulse" style={{ animationDelay: '0.3s' }} />
                                        <div className="w-1 h-1 bg-orange-400 rounded-full animate-pulse" style={{ animationDelay: '0.6s' }} />
                                      </div>
                                    </div>
                                    <p className="text-xs text-gray-400 font-mono">Generating response...</p>
                                  </div>
                                </div>
                                
                                {/* Neural Network Visualization */}
                                <div className="flex items-center space-x-1 opacity-60">
                                  <svg className="w-4 h-4 text-orange-400" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.534-.398-2.654A1 1 0 005.05 6.05 6.981 6.981 0 003 11a7 7 0 1011.95-4.95c-.592-.591-.98-.985-1.348-1.467-.363-.476-.724-1.063-1.207-2.03zM12.12 15.12A3 3 0 017 13s.879.5 2.5.5c0-1 .5-4 1.25-4.5.5 1 .786 1.293 1.371 1.879A2.99 2.99 0 0113 13a2.99 2.99 0 01-.879 2.121z" clipRule="evenodd" />
                                  </svg>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {/* Premium Completion Indicator */}
                      {msg.isComplete && msg.expoUrl && (
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.5, ease: "easeOut" }}
                          className="mt-4 pt-4"
                        >
                          <div className="relative">
                            {/* Success Gradient Background */}
                            <div className="absolute inset-0 bg-gradient-to-r from-green-500/10 via-emerald-500/15 to-green-500/10 rounded-xl" />
                            
                            <div className="relative p-4 border border-green-400/30 rounded-xl backdrop-blur-sm">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                  {/* Success Icon with Animation */}
                                  <div className="relative">
                                    <div className="w-8 h-8 bg-gradient-to-br from-green-500/20 to-emerald-600/20 border border-green-400/40 rounded-lg flex items-center justify-center">
                                      <svg className="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                      </svg>
                                    </div>
                                    <div className="absolute -inset-0.5 bg-green-400 rounded-lg blur opacity-20 animate-pulse" />
                                  </div>
                                  
                                  <div className="flex-1">
                                    <div className="flex items-center space-x-2 mb-1">
                                      <span className="text-sm font-semibold text-green-300">App Ready! 🎉</span>
                                      <div className="px-2 py-0.5 bg-green-500/20 border border-green-400/30 rounded-full text-xs text-green-300 font-medium">
                                        LIVE
                                      </div>
                                    </div>
                                    <p className="text-xs text-gray-400">Your app is now running and ready to preview</p>
                                  </div>
                                </div>
                                
                                {/* Launch Button */}
                                <motion.a
                                  href={msg.expoUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                  className="inline-flex items-center px-3 py-1.5 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white text-xs font-medium rounded-lg shadow-md transition-all duration-200 border border-green-400/20"
                                >
                                  <svg className="w-3 h-3 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                  </svg>
                                  Launch App
                                </motion.a>
                              </div>
                              
                              {/* App URL Display */}
                              <div className="mt-3 pt-3 border-t border-green-400/20">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center space-x-2">
                                    <svg className="w-3 h-3 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                                      <path fillRule="evenodd" d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z" clipRule="evenodd" />
                                    </svg>
                                    <span className="text-xs text-gray-400 font-mono break-all">{msg.expoUrl}</span>
                                  </div>
                                  <button 
                                    onClick={() => navigator.clipboard.writeText(msg.expoUrl)}
                                    className="ml-2 p-1 hover:bg-white/10 rounded text-gray-400 hover:text-gray-300 transition-colors"
                                    title="Copy URL"
                                  >
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                    </svg>
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
              
              {/* Premium Typing Indicator */}
              {isGenerating && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-start mb-4"
                >
                  <div className="relative max-w-[90%] mr-auto">
                    <div className="bg-gradient-to-br from-gray-900/85 via-slate-800/90 to-gray-900/85 border border-gray-600/25 backdrop-blur-xl p-4 rounded-2xl rounded-bl-md shadow-xl relative overflow-hidden">
                      {/* Subtle gradient overlay */}
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/3 via-transparent to-purple-500/3 pointer-events-none" />
                      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-blue-400/20 to-transparent" />
                      <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-purple-400/15 to-transparent" />
                      
                      <div className="relative flex items-center space-x-3">
                        {/* AI Avatar */}
                        <div className="w-6 h-6 bg-gradient-to-br from-blue-500/15 to-purple-500/15 border border-blue-400/30 rounded-lg flex items-center justify-center">
                          <div className="w-2 h-2 bg-blue-400/80 rounded-full animate-pulse" />
                        </div>
                        
                        {/* Typing animation */}
                        <div className="flex space-x-1.5">
                          <div className="w-2 h-2 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                          <div className="w-2 h-2 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                          <div className="w-2 h-2 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
                        </div>
                        
                        <span className="text-xs text-gray-400 font-medium">AI is thinking...</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Professional Input Area */}
            <div className="p-6">
              <div className="relative">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder="Describe your app idea..."
                  rows="4"
                  className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-4 pr-16 text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-400/30 focus:border-blue-400/30 resize-none text-sm leading-relaxed transition-all duration-200"
                  disabled={isGenerating}
                />
                
                {/* Send Button */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSend}
                  disabled={isGenerating || !input.trim()}
                  className="absolute bottom-3 right-3 w-10 h-10 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 flex items-center justify-center text-white transition-all duration-300 shadow-lg disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  {isGenerating ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </motion.button>
                
                {/* Subtle Input Enhancement */}
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-orange-500/5 to-red-500/5 pointer-events-none" />
              </div>
            </div>
            
            {/* Professional Resize Handle */}
            <div 
              ref={resizeRef}
              onMouseDown={handleMouseDown}
              className={`absolute top-0 right-0 bottom-0 w-1.5 bg-gradient-to-b from-transparent via-white/10 to-transparent cursor-col-resize hover:bg-gradient-to-b hover:from-transparent hover:via-orange-500/40 hover:to-transparent transition-all duration-300 group ${
                isResizing ? 'w-2 bg-gradient-to-b from-transparent via-orange-500/60 to-transparent' : ''
              }`}
            >
              {/* Resize indicator */}
              <div className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 transition-all duration-200 ${
                isResizing ? 'opacity-100 scale-110' : 'opacity-0 group-hover:opacity-70'
              }`}>
                <div className="w-1 h-8 bg-white/40 rounded-full" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Center: App Preview */}
      <div className="flex-1 flex items-center justify-center">
        <div className="phone-frame w-[280px] h-[600px] rounded-[2rem] bg-gradient-to-b from-[#1a1d26] to-[#0f1116] shadow-2xl border-2 border-gray-700/30 overflow-hidden relative">
          {/* iPhone side buttons */}
          <div className="absolute left-[-3px] top-[90px] w-[3px] h-[45px] bg-gray-600 rounded-l-sm"></div> {/* Volume buttons */}
          <div className="absolute left-[-3px] top-[145px] w-[3px] h-[45px] bg-gray-600 rounded-l-sm"></div>
          <div className="absolute left-[-3px] top-[60px] w-[3px] h-[25px] bg-gray-600 rounded-l-sm"></div> {/* Mute switch */}
          <div className="absolute right-[-3px] top-[115px] w-[3px] h-[65px] bg-gray-600 rounded-r-sm"></div>
          
          {previewUrl ? (
            <>
              <div className="absolute top-2 left-1/2 transform -translate-x-1/2 w-16 h-5 bg-black rounded-full z-20"></div>
              <div className="absolute top-0 left-0 right-0 h-8 bg-black rounded-t-[2rem] z-10"></div>
              <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 w-24 h-1 bg-black rounded-full z-20"></div>
              <iframe 
                src={previewUrl}
                className="w-full h-full border-none bg-white iframe-phone"
                title="App Preview"
                style={{ 
                  borderRadius: '2rem',
                  marginTop: '8px',
                  marginBottom: '8px',
                  height: 'calc(100% - 16px)'
                }}
                onError={(e) => {
                  console.error('Iframe failed to load:', e);
                }}
              />
            </>
          ) : (
            <div className="flex items-center justify-center h-full">
              <p className="text-gray-400 text-sm font-light tracking-wide text-center px-4">
                {isGenerating ? "Generating your app..." : "App preview will appear here"}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Code Viewer Overlay */}
      <AnimatePresence>
        {showCode && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: "spring", damping: 20 }}
            className="absolute inset-0 bg-[#0b0c0f]/95 backdrop-blur-sm z-30"
          >
            <div className="h-full w-full max-w-7xl mx-auto p-6">
              <div className="h-full bg-[#0e1014] rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
                <CodeViewer 
                  requestId={currentRequestId} 
                  onClose={() => setShowCode(false)}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>


    </div>
  );
}
