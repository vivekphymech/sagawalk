import React, { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Code, MessageSquare, GripVertical, Maximize2, Minimize2 } from "lucide-react";
import axios from "axios";
import CodeViewer from "../components/CodeViewer";

export default function AiAppStudio() {
  const [messages, setMessages] = useState([
    { id: 1, role: "assistant", text: "Welcome! Let's build something beautiful. I'm here to help you create amazing mobile applications with just simple descriptions. What would you like to build today?" }
  ]);
  const [input, setInput] = useState("");
  const [showCode, setShowCode] = useState(false);
  const [currentRequestId, setCurrentRequestId] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  
  // Resize functionality state
  const [chatWidth, setChatWidth] = useState(380);
  const [isResizing, setIsResizing] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const resizeRef = useRef(null);
  const chatRef = useRef(null);
  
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

  const handleSend = () => {
    handleprompt();
  };

  const handleprompt = async () => {
    if (!input.trim() || isGenerating) return;
    
    const userMessage = { id: Date.now(), role: "user", text: input };
    const loadingMessage = { id: Date.now() + 1, role: "assistant", text: "Generating your app..." };
    
    setMessages(prev => [...prev, userMessage, loadingMessage]);
    setIsGenerating(true);
    setInput("");
    
    try {
      const res = await axios.post('http://localhost:5000/api/prompt', {
        'prompt': input
      });
      
      console.log(res);
      console.log(res.data.thexpourl);
      
      // Update the current request ID for the code viewer
      setCurrentRequestId(res.data.requestId);
      
      // Store the preview URL
      setPreviewUrl(res.data.thexpourl);
      
      // Update the loading message with success
      setMessages(prev => prev.map(msg => 
        msg.id === loadingMessage.id 
          ? { ...msg, text: `App generated successfully! Preview: ${res.data.thexpourl}` }
          : msg
      ));
      
    } catch (error) {
      console.error('Error generating app:', error);
      
      // Update the loading message with error
      setMessages(prev => prev.map(msg => 
        msg.id === loadingMessage.id 
          ? { ...msg, text: "Sorry, there was an error generating your app. Please try again." }
          : msg
      ));
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-[#0b0c0f] via-[#12141b] to-[#171b24] text-white relative overflow-hidden">
      {/* Toggle Buttons */}
      <div className="absolute top-5 right-6 flex space-x-3 z-30">
        <button
          onClick={() => setShowCode(false)}
          className={`rounded-full p-2 transition-all shadow-md border border-orange-400/20 ${!showCode ? "bg-[#3a2d26]" : "bg-transparent"} hover:bg-[#4a3a30] text-orange-200`}
        >
          <MessageSquare className="h-4 w-4" />
        </button>
        <button
          onClick={() => setShowCode(true)}
          className={`rounded-full p-2 transition-all shadow-md border border-orange-400/20 ${showCode ? "bg-[#3a2d26]" : "bg-transparent"} hover:bg-[#4a3a30] text-orange-200`}
        >
          <Code className="h-4 w-4" />
        </button>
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
            {/* Messages Container */}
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
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`relative max-w-[90%] group`}>
                    {/* Clean Message Bubble */}
                    <div className={`relative p-5 rounded-3xl shadow-lg backdrop-blur-sm border transition-all duration-300 ${
                      msg.role === "user"
                        ? "bg-gradient-to-br from-orange-500/90 to-red-500/90 border-orange-400/30 text-white ml-auto"
                        : "bg-white/5 border-white/10 text-gray-100 backdrop-blur-xl"
                    }`}>
                      <p className="text-sm leading-relaxed font-normal">
                        {msg.text}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
              
              {/* Clean Typing Indicator */}
              {isGenerating && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-start"
                >
                  <div className="bg-white/5 border border-white/10 backdrop-blur-xl p-4 rounded-3xl shadow-lg">
                    <div className="flex space-x-1.5">
                      <div className="w-2 h-2 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                      <div className="w-2 h-2 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                      <div className="w-2 h-2 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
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
                  className="w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-4 pr-16 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500/50 resize-none text-sm leading-relaxed transition-all duration-200"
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
