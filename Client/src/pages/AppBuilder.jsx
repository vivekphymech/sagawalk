import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Code, MessageSquare } from "lucide-react";

export default function AiAppStudio() {
  const [messages, setMessages] = useState([
    { id: 1, role: "assistant", text: "Welcome! Let's build something beautiful." }
  ]);
  const [input, setInput] = useState("");
  const [showCode, setShowCode] = useState(false);

  const handleSend = () => {
    if (!input.trim()) return;
    setMessages([...messages, { id: Date.now(), role: "user", text: input }]);
    setInput("");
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
                

                placeholder="Describe your app idea..."
                className="flex-1 bg-[#1a1d26] text-white px-4 py-2 rounded-xl focus:ring-2 focus:ring-orange-500/40 placeholder-gray-500 text-sm border border-white/5"
              />
              <button
                onClick={handleSend}
                className="px-3 py-2 rounded-xl bg-orange-500/70 hover:bg-orange-500/90 text-white transition-all shadow-md"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Center: App Preview */}
      <div className="flex-1 flex items-center justify-center">
        <div className="w-80 h-[520px] rounded-[2.5rem] bg-gradient-to-b from-[#1a1d26] to-[#0f1116] shadow-2xl flex items-center justify-center border border-white/10">
          <p className="text-gray-400 text-sm font-light tracking-wide">App preview will appear here</p>
        </div>
      </div>

      {/* Bottom Drawer: Code Editor */}
      <AnimatePresence>
        {showCode && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 80 }}
            className="absolute bottom-0 left-0 right-0 bg-[#0e1014] border-t border-white/10 p-5 h-64 overflow-auto z-30 shadow-inner backdrop-blur-xl"
          >
            <pre className="text-xs text-gray-300 whitespace-pre-wrap font-mono">
{`// Code output will be shown here
function App() {
  return <div>Hello World</div>
}`}
            </pre>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
