import { useGeneration } from "../context/GenerationContext";
import { useState, useRef, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { Send, X } from "lucide-react";

export default function BuilderChatView({
    messages,
    error,
    setError,
    isLoadingConversation,
    isRestoring,
    isGenerating,
    user
}) {
    const [input, setInput] = useState("");

    const {
        handleprompt
    } = useGeneration();

    // Resize functionality state
    const [chatWidth, setChatWidth] = useState(450);
    const [isResizing, setIsResizing] = useState(false);
    const resizeRef = useRef(null);
    const chatRef = useRef(null);

    // Collapsible state for operations (files/folders/commands)
    const [expandedOps, setExpandedOps] = useState(new Set());
    const messagesEndRef = useRef(null);
    const messagesContainerRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        const container = messagesContainerRef.current;
        if (!container) return;

        const lastMessage = messages[messages.length - 1];

        // Always scroll on new user message
        if (lastMessage?.role === 'user') {
            scrollToBottom();
            return;
        }

        // Auto-scroll if user is near bottom
        const { scrollTop, scrollHeight, clientHeight } = container;
        const isNearBottom = scrollHeight - scrollTop - clientHeight < 150;
        if (isNearBottom) {
            scrollToBottom();
        }
    }, [messages, isGenerating]);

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
        handleprompt(input, user);
        setInput("");
    };

    return (
        <>
            {/* Error Display - TE Style */}
            {error && (
                <motion.div
                    initial={{ opacity: 0, y: -50 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -50 }}
                    className="fixed top-16 left-1/2 transform -translate-x-1/2 z-[60] max-w-md w-full mx-4"
                >
                    <div className="te-pixel-border bg-[#FF6B35] text-white px-6 py-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <div className="w-4 h-4 bg-white" />
                                <p className="text-sm font-bold uppercase tracking-wider">{error}</p>
                            </div>
                            <button
                                onClick={() => setError(null)}
                                className="ml-3 hover:opacity-70 transition-opacity"
                            >
                                <X className="w-5 h-5" strokeWidth={3} />
                            </button>
                        </div>
                    </div>
                </motion.div>
            )}

            {/* Chat Sidebar - Now part of flex layout */}
            <motion.div
                ref={chatRef}
                initial={{ x: -320, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                style={{
                    width: chatWidth,
                    transition: isResizing ? 'none' : 'width 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                }}
                className={`h-full flex flex-col bg-[#FAF8F3] border-r-4 border-black overflow-hidden ${isResizing ? 'select-none' : ''
                    }`}
            >
                {/* Conversation Loading Overlay */}
                {(isLoadingConversation || isRestoring) && (
                    <div className="absolute inset-0 bg-[#FAF8F3]/95 flex items-center justify-center z-50">
                        <div className="te-pixel-border bg-[#1A1A1A] p-8">
                            <div className="flex items-center space-x-4">
                                <div className="w-8 h-8 border-4 border-[#00D9FF] border-t-transparent animate-spin" style={{ borderRadius: 0 }} />
                                <div>
                                    <span className="text-[#00D9FF] text-xs font-bold uppercase tracking-widest block">
                                        {isLoadingConversation ? 'LOADING...' : 'RESTORING...'}
                                    </span>
                                    <span className="text-[#00D9FF] text-[10px] opacity-50 block mt-1">
                                        PLEASE WAIT
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Messages Container */}
                <div
                    ref={messagesContainerRef}
                    className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-[#FAF8F3] relative"
                >
                    {messages.map((msg, index) => (
                        <motion.div
                            key={msg.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                                duration: 0.2,
                                delay: index * 0.05,
                            }}
                            className="flex justify-end"
                        >
                            <div className={`relative ${msg.role === "user" ? "max-w-[80%]" : "max-w-[95%]"}`}>
                                {/* Message Container */}
                                <div className={`te-pixel-border p-4 ${msg.role === "user"
                                    ? "bg-[#FF6B35] text-white"
                                    : msg.isError
                                        ? "bg-[#FF6B35]/10 border-[#FF6B35]"
                                        : "bg-white"
                                    }`}>
                                    {msg.statusMessage && (
                                        <div className="flex items-center space-x-2 mb-3 pb-2 border-b-2 border-current/20">
                                            <div className="w-2 h-2 bg-[#00D9FF] animate-pulse" />
                                            <span className="text-[10px] uppercase tracking-wider">{msg.statusMessage}</span>
                                        </div>
                                    )}

                                    {/* Message Content */}
                                    <div className="text-sm leading-relaxed font-medium">
                                        {msg.introText && (
                                            <div className="mb-3">
                                                {msg.introText.split('\n').map((line, lineIndex) => {
                                                    if (line.trim() === '') return <div key={lineIndex} className="h-2" />;
                                                    return (
                                                        <div key={lineIndex} className="mb-1">
                                                            {line}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}

                                        {!msg.introText && !msg.conclusionText && msg.text && (
                                            <div>
                                                {msg.text.split('\n').map((line, lineIndex) => {
                                                    if (line.trim() === '') return <div key={lineIndex} className="h-2" />;

                                                    if (line.trim().startsWith('- ') || line.trim().startsWith('• ')) {
                                                        return (
                                                            <div key={lineIndex} className="flex items-start space-x-2 mb-1">
                                                                <span className="mt-1">▪</span>
                                                                <span className="flex-1">{line.replace(/^[\s]*[-•]\s*/, '')}</span>
                                                            </div>
                                                        );
                                                    }

                                                    const numberedMatch = line.match(/^\s*(\d+\.)\s*(.*)$/);
                                                    if (numberedMatch) {
                                                        return (
                                                            <div key={lineIndex} className="flex items-start space-x-2 mb-1">
                                                                <span className="font-black">{numberedMatch[1]}</span>
                                                                <span className="flex-1">{numberedMatch[2]}</span>
                                                            </div>
                                                        );
                                                    }

                                                    return (
                                                        <div key={lineIndex} className="mb-1">
                                                            {line}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>

                                    {/* Processing Steps */}
                                    {msg.processingSteps && msg.processingSteps.length > 0 && (
                                        <div className="mt-4 pt-3 border-t-2 border-current/20">
                                            <div className="flex items-center justify-between mb-3">
                                                <div className="flex items-center space-x-2">
                                                    <div className="w-3 h-3 bg-[#FF6B35]" />
                                                    <span className="text-[10px] font-bold uppercase tracking-wider">OPERATIONS</span>
                                                </div>
                                                <button
                                                    onClick={() => setExpandedOps(prev => {
                                                        const n = new Set(prev);
                                                        if (n.has(msg.id)) { n.delete(msg.id); } else { n.add(msg.id); }
                                                        return n;
                                                    })}
                                                    className="text-[10px] font-bold uppercase tracking-wider hover:opacity-70"
                                                >
                                                    [{msg.processingSteps.length}] {(expandedOps.has(msg.id) || msg.isStreaming) ? '▼' : '▶'}
                                                </button>
                                            </div>

                                            {(expandedOps.has(msg.id) || msg.isStreaming) && (
                                                <>
                                                    {/* Progress Bar */}
                                                    <div className="mb-3 border-2 border-black h-3 bg-white relative overflow-hidden">
                                                        <motion.div
                                                            className="h-full bg-[#00D9FF]"
                                                            initial={{ width: '0%' }}
                                                            animate={{
                                                                width: msg.isComplete
                                                                    ? '100%'
                                                                    : `${(msg.processingSteps.length / (msg.processingSteps.length + 2)) * 100}%`
                                                            }}
                                                            transition={{ duration: 0.3 }}
                                                        />
                                                    </div>

                                                    {/* Steps List */}
                                                    <div className="space-y-2">
                                                        {msg.processingSteps.map((step, stepIndex) => (
                                                            <motion.div
                                                                key={step.id}
                                                                initial={{ opacity: 0, x: -10 }}
                                                                animate={{ opacity: 1, x: 0 }}
                                                                transition={{ delay: stepIndex * 0.05 }}
                                                                className="flex items-center space-x-2 bg-white/50 border-2 border-black p-2"
                                                            >
                                                                <div className={`w-4 h-4 border-2 border-black flex-shrink-0 ${step.type === 'folder' ? 'bg-[#FFD700]' :
                                                                    step.type === 'file' ? 'bg-[#00D9FF]' :
                                                                        step.type === 'shell' ? 'bg-[#FF6B35]' :
                                                                            'bg-white'
                                                                    }`} />
                                                                <div className="flex-1 min-w-0">
                                                                    <p className="text-[10px] font-bold truncate">
                                                                        {step.message.replace(/^[📁📄⚡🔧]\s*/, '')}
                                                                    </p>
                                                                    <span className="text-[8px] opacity-50 uppercase tracking-wider">
                                                                        {step.type === 'folder' ? 'DIR' :
                                                                            step.type === 'file' ? 'FILE' :
                                                                                step.type === 'shell' ? 'CMD' : 'PROC'}
                                                                    </span>
                                                                </div>
                                                                <div className={`w-2 h-2 flex-shrink-0 ${stepIndex === msg.processingSteps.length - 1 && !msg.isComplete
                                                                    ? 'bg-[#FF6B35] animate-pulse'
                                                                    : 'bg-[#00D9FF]'
                                                                    }`} />
                                                            </motion.div>
                                                        ))}
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    )}

                                    {/* Conclusion Text */}
                                    {msg.conclusionText && (
                                        <div className="mt-4 pt-3 border-t-2 border-current/20">
                                            <div className="flex items-center space-x-2 mb-2">
                                                <div className="w-3 h-3 bg-[#00D9FF]" />
                                                <span className="text-[10px] font-bold uppercase tracking-wider">SUMMARY</span>
                                            </div>
                                            <div className="text-sm leading-relaxed">
                                                {msg.conclusionText.split('\n').map((line, lineIndex) => {
                                                    if (line.trim() === '') return <div key={lineIndex} className="h-2" />;
                                                    return <div key={lineIndex} className="mb-1">{line}</div>;
                                                })}
                                            </div>
                                        </div>
                                    )}

                                    {/* Streaming Indicator */}
                                    {msg.isStreaming && (
                                        <div className="mt-4 pt-3 border-t-2 border-current/20">
                                            <div className="flex items-center space-x-3">
                                                <div className="flex space-x-1">
                                                    <div className="w-2 h-2 bg-current animate-pulse" style={{ animationDelay: '0s' }} />
                                                    <div className="w-2 h-2 bg-current animate-pulse" style={{ animationDelay: '0.2s' }} />
                                                    <div className="w-2 h-2 bg-current animate-pulse" style={{ animationDelay: '0.4s' }} />
                                                </div>
                                                <span className="text-[10px] font-bold uppercase tracking-wider">PROCESSING...</span>
                                            </div>
                                        </div>
                                    )}

                                    {/* Completion Indicator */}
                                    {msg.isComplete && msg.expoUrl && (
                                        <motion.div
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="mt-4 pt-3 border-t-2 border-current/20"
                                        >
                                            <div className="bg-[#00D9FF] border-2 border-black p-3">
                                                <div className="flex items-center justify-between mb-2">
                                                    <div className="flex items-center space-x-2">
                                                        <div className="w-3 h-3 bg-white" />
                                                        <span className="text-[10px] font-black uppercase tracking-wider text-black">
                                                            APP READY
                                                        </span>
                                                    </div>
                                                    <div className="bg-white px-2 py-1 text-[8px] font-black uppercase border border-black">
                                                        LIVE
                                                    </div>
                                                </div>
                                                <a
                                                    href={msg.expoUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="te-button w-full text-center py-2 text-[10px] font-black bg-white hover:bg-[#FAF8F3] block"
                                                >
                                                    LAUNCH APP →
                                                </a>
                                            </div>
                                        </motion.div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    ))}

                    {/* Typing Indicator */}
                    {isGenerating && !messages.some(msg => msg.role === 'assistant' && msg.isStreaming) && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex justify-start"
                        >
                            <div className="te-pixel-border bg-white p-4">
                                <div className="flex items-center space-x-3">
                                    <div className="w-3 h-3 bg-[#00D9FF]" />
                                    <div className="flex space-x-1">
                                        <div className="w-2 h-2 bg-black animate-bounce" style={{ animationDelay: '0s' }} />
                                        <div className="w-2 h-2 bg-black animate-bounce" style={{ animationDelay: '0.2s' }} />
                                        <div className="w-2 h-2 bg-black animate-bounce" style={{ animationDelay: '0.4s' }} />
                                    </div>
                                    <span className="text-[10px] font-bold uppercase tracking-wider">AI THINKING</span>
                                </div>
                            </div>
                        </motion.div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area - TE Style */}
                <div className="p-4 border-t-4 border-black bg-[#E0DDD5]">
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
                            placeholder="DESCRIBE YOUR APP..."
                            rows="5"
                            className="w-full bg-white border-2 border-black p-3 pr-14 text-xs font-medium placeholder-black/30 focus:outline-none focus:ring-1 focus:ring-[#00D9FF] resize-none"
                            disabled={isGenerating}
                            style={{ fontFamily: 'DM Mono, monospace' }}
                        />

                        {/* Send Button */}
                        <button
                            onClick={handleSend}
                            disabled={isGenerating || !input.trim()}
                            className="absolute bottom-2 right-2 te-button bg-[#FF6B35] text-white px-4 py-2 disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                            {isGenerating ? (
                                <div className="w-4 h-4 border-2 border-white border-t-transparent animate-spin" style={{ borderRadius: 0 }} />
                            ) : (
                                <Send className="h-4 w-4" strokeWidth={3} />
                            )}
                        </button>
                    </div>

                    {/* Input Meter */}
                    <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center space-x-2">
                            <div className={`w-2 h-2 ${input.length > 0 ? 'bg-[#00D9FF]' : 'bg-black/20'}`} />
                            <span className="text-[9px] uppercase tracking-wider opacity-50">
                                {input.length} / 1000
                            </span>
                        </div>
                        <div className="flex space-x-1">
                            {[...Array(5)].map((_, i) => (
                                <div
                                    key={i}
                                    className={`w-1.5 h-3 border border-black ${input.length > (i * 200) ? 'bg-[#00D9FF]' : 'bg-white'
                                        }`}
                                />
                            ))}
                        </div>
                    </div>
                </div>

                {/* Resize Handle */}
                <div
                    ref={resizeRef}
                    onMouseDown={handleMouseDown}
                    className={`absolute top-0 right-0 bottom-0 w-1 cursor-col-resize hover:bg-[#FF6B35] transition-colors ${isResizing ? 'bg-[#FF6B35]' : ''
                        }`}
                />
            </motion.div>
        </>
    );
}
