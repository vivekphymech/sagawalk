import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Code, MessageSquare } from "lucide-react";
import axios from "axios";
import CodeViewer from "../components/CodeViewer";

export default function AiAppStudio() {
  const [messages, setMessages] = useState([
    { id: 1, role: "assistant", text: "Welcome! Let's build something beautiful." }
  ]);
  const [input, setInput] = useState("");
  const [showCode, setShowCode] = useState(false);
  const [currentRequestId, setCurrentRequestId] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);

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
            initial={{ x: -320, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -320, opacity: 0 }}
            transition={{ type: "spring", damping: 20 }}
            className="absolute left-0 top-0 bottom-0 w-80 flex flex-col bg-gradient-to-b from-[#10131b] to-[#151922] backdrop-blur-xl border-r border-white/10 shadow-xl z-20"
          >
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {messages.map(msg => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className={`p-4 rounded-2xl shadow-lg ${msg.role === "user" ? "bg-[#2a2d36] ml-10" : "bg-[#1c1f26] mr-10"}`}>
                    <p className="text-sm leading-snug text-gray-200 font-medium">{msg.text}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Chat Input */}
            <div className="p-4 border-t border-white/10 flex items-center space-x-3 bg-[#10131b]/80 backdrop-blur-md">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Describe your app idea..."
                className="flex-1 bg-[#1a1d26] text-white px-4 py-2 rounded-xl focus:ring-2 focus:ring-orange-500/40 placeholder-gray-500 text-sm border border-white/5"
                disabled={isGenerating}
              />
              <button
                onClick={handleSend}
                disabled={isGenerating}
                className="px-3 py-2 rounded-xl bg-orange-500/70 hover:bg-orange-500/90 text-white transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className={`h-4 w-4 ${isGenerating ? 'animate-pulse' : ''}`} />
              </button>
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
