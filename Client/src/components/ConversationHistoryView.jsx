import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, 
  User, 
  Bot, 
  Clock, 
  Code, 
  FileText,
  ExternalLink,
  Eye,
  Copy,
  MessageSquare,
  ChevronDown,
  Folder,
  File
} from 'lucide-react';
import { auth } from '../firebase/firebaseconfig';
import { messageService } from '../services/firestoreService';
import { parseComplexMessage } from '../utils/messageParser';

const FileArtifact = ({ file }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="bg-gray-800/50 rounded-lg mb-2">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex justify-between items-center p-2 text-left"
      >
        <div className="flex items-center">
          {file.type === 'folder' ? <Folder className="w-4 h-4 mr-2" /> : <File className="w-4 h-4 mr-2" />}
          <span>{file.path}</span>
        </div>
        <ChevronDown className={`w-4 h-4 transform transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="p-2 border-t border-gray-700/50">
              <pre className="whitespace-pre-wrap break-words text-sm">{file.content}</pre>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const MessageContent = ({ content }) => {
  const { introduction, files, commands, conclusion } = parseComplexMessage(content);

  return (
    <div>
      {introduction && <p className="whitespace-pre-wrap break-words">{introduction}</p>}
      
      {files.length > 0 && (
        <div className="my-4">
          <h4 className="font-semibold mb-2">File Artifacts</h4>
          {files.map((file, index) => (
            <FileArtifact key={index} file={file} />
          ))}
        </div>
      )}

      {commands.length > 0 && (
        <div className="my-4">
          <h4 className="font-semibold mb-2">Commands</h4>
          <div className="bg-gray-800/50 rounded-lg p-2">
            <pre className="whitespace-pre-wrap break-words text-sm">{commands.join('\n')}</pre>
          </div>
        </div>
      )}

      {conclusion && <p className="whitespace-pre-wrap break-words">{conclusion}</p>}
    </div>
  );
};

export default function ConversationHistoryView({
  conversation, 
  onBack, 
  onRecreateApp 
}) {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  const messagesEndRef = useRef(null);

  // Listen for user authentication
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setUser(user);
    });
    return unsubscribe;
  }, []);

  // Load conversation messages
  useEffect(() => {
    if (conversation && user) {
      loadConversationMessages();
    }
  }, [conversation, user]);

  // Auto-scroll to bottom when messages load
  useEffect(() => {
    if (messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const loadConversationMessages = async () => {
    if (!conversation || !user) {
      return;
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      const conversationMessages = await messageService.getConversationMessages(conversation.id);
      setMessages(conversationMessages);
    } catch (error) {
      console.error('❌ ConversationView: Error loading conversation messages:', error);
      setError('Failed to load conversation messages');
    } finally {
      setIsLoading(false);
    }
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return 'Unknown time';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-gray-900/95 via-gray-800/95 to-black/95">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-400">Loading conversation...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-gray-900/95 via-gray-800/95 to-black/95">
        <div className="text-center">
          <p className="text-red-400 mb-4">{error}</p>
          <button
            onClick={loadConversationMessages}
            className="px-4 py-2 bg-blue-500/20 border border-blue-400/30 rounded-lg text-blue-400 hover:bg-blue-500/30 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-gradient-to-br from-gray-900/95 via-gray-800/95 to-black/95">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-white/10">
        <div className="flex items-center space-x-4">
          <button
            onClick={onBack}
            className="p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          
          <div>
            <h1 className="text-xl font-semibold text-white">
              {conversation.title}
            </h1>
            <div className="flex items-center space-x-4 text-sm text-gray-400 mt-1">
              <div className="flex items-center space-x-1">
                <Clock className="w-4 h-4" />
                <span>{formatTimestamp(conversation.createdAt)}</span>
              </div>
              <div className="flex items-center space-x-1">
                <MessageSquare className="w-4 h-4" />
                <span>{messages.length} messages</span>
              </div>
              {conversation.hasGeneratedApp && (
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-400 rounded-full" />
                  <span>App Generated</span>
                  {onRecreateApp && (
                    <button
                      onClick={() => onRecreateApp(conversation.id)}
                      className="px-2 py-1 bg-green-500/20 border border-green-400/30 rounded text-green-400 hover:bg-green-500/30 transition-colors text-xs"
                    >
                      <Eye className="w-3 h-3 inline mr-1" />
                      View App
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6">
        {messages.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-center">
            <div>
              <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-400">No messages found in this conversation</p>
            </div>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto space-y-6">
            {messages.map((message, index) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`flex space-x-4 ${
                  message.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                }`}
              >
                {/* Avatar */}
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                  message.role === 'user' 
                    ? 'bg-blue-500/20 border border-blue-400/30' 
                    : 'bg-green-500/20 border border-green-400/30'
                }`}>
                  {message.role === 'user' ? (
                    <User className="w-5 h-5 text-blue-400" />
                  ) : (
                    <Bot className="w-5 h-5 text-green-400" />
                  )}
                </div>

                {/* Message Content */}
                <div className={`flex-1 max-w-3xl ${
                  message.role === 'user' ? 'items-end' : 'items-start'
                } flex flex-col`}>
                  {/* Message Header */}
                  <div className={`flex items-center space-x-2 mb-2 ${
                    message.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                  }`}>
                    <span className={`text-sm font-medium ${
                      message.role === 'user' ? 'text-blue-400' : 'text-green-400'
                    }`}>
                      {message.role === 'user' ? 'You' : 'AI Assistant'}
                    </span>
                    <span className="text-xs text-gray-500">
                      {formatTimestamp(message.timestamp)}
                    </span>
                  </div>

                  {/* Message Bubble */}
                  <div className={`rounded-2xl px-4 py-3 ${
                    message.role === 'user'
                      ? 'bg-blue-500/10 border border-blue-400/20 text-blue-100'
                      : 'bg-gray-800/50 border border-gray-700/50 text-gray-100'
                  }`}>
                    <MessageContent content={message.content} />
                  </div>
                </div>
              </motion.div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>
    </div>
  );
}
