import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X, Send, Bot, User, Sparkles } from "lucide-react";
import apiService from "@/services/api";

export default function AIChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { id: "1", role: "assistant", content: "Hello! I'm your CivicConnect AI assistant. How can I help you today?", timestamp: "10:00 AM", actions: ["Report an issue", "Check issue status", "Find nearby events"] }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    const trimmedInput = input.trim();
    if (!trimmedInput) return;

    const userMsg = {
      id: Date.now().toString(),
      role: "user",
      content: trimmedInput,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    try {
      // Map previous messages to format expected by API history context
      const chatHistory = messages.map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await apiService.ai.chat(trimmedInput, chatHistory);
      
      if (res.success && res.data) {
        const assistantMsg = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: res.data.content,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          actions: res.data.actions || []
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } else {
        // Response received but missing data
        throw new Error("Invalid response from AI");
      }
    } catch (err) {
      console.error("AI Chat failed:", err);
      // Provide a context-aware fallback response
      const lowerMsg = trimmedInput.toLowerCase();
      let fallbackContent = "I'm your CivicConnect AI assistant! I can help you report issues, track complaints, find nearby events, or answer questions about our platform. What would you like to do?";
      let fallbackActions = ["Report an issue", "Check issue status", "Find nearby events"];

      if (lowerMsg.includes("report") || lowerMsg.includes("issue") || lowerMsg.includes("complaint")) {
        fallbackContent = "I can help you report an issue! Navigate to the 'Report Issue' page from the sidebar. Upload an image, and our AI will auto-categorize the issue for you.";
        fallbackActions = ["Report an issue", "View my issues", "Go to Dashboard"];
      } else if (lowerMsg.includes("status") || lowerMsg.includes("track") || lowerMsg.includes("progress")) {
        fallbackContent = "You can track all your reported issues from the Dashboard. Each issue shows its current status: Reported → Under Review → Assigned → In Progress → Resolved.";
        fallbackActions = ["Go to Dashboard", "View live map"];
      } else if (lowerMsg.includes("event") || lowerMsg.includes("volunteer")) {
        fallbackContent = "Check out upcoming community events on the Events page! You can join as a volunteer and earn community points.";
        fallbackActions = ["View events", "Go to Dashboard"];
      } else if (lowerMsg.includes("hello") || lowerMsg.includes("hi") || lowerMsg.includes("hey")) {
        fallbackContent = "Hello! 👋 I'm your CivicConnect AI assistant. I can help you report infrastructure issues, check complaint statuses, find community events, or answer questions about the platform.";
        fallbackActions = ["Report an issue", "Check issue status", "Find nearby events"];
      }

      const fallbackMsg = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: fallbackContent,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        actions: fallbackActions
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleAction = (action) => {
    setInput(action);
  };

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-primary text-white shadow-glow flex items-center justify-center cursor-pointer ai-chat-button"
      >
        <AnimatePresence mode="wait">
          {isOpen ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
        </AnimatePresence>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-24 right-6 z-50 w-96 max-w-[calc(100vw-3rem)] h-[500px] bg-white/80 backdrop-blur-2xl rounded-3xl border border-white/40 shadow-2xl flex flex-col overflow-hidden ai-chat-panel"
          >
            <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100">
              <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center animate-pulse">
                <Bot className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-display font-semibold text-sm text-slate-800">Civic AI Assistant</h3>
                <div className="flex items-center gap-1 text-xs text-emerald-600 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  Online
                </div>
              </div>
              <Sparkles className="w-4 h-4 text-primary ml-auto" />
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-2 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
                >
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                    msg.role === "assistant" ? "bg-primary/10" : "bg-slate-100"
                  }`}>
                    {msg.role === "assistant" ? <Bot className="w-4 h-4 text-primary" /> : <User className="w-4 h-4 text-slate-500" />}
                  </div>
                  <div className={`max-w-[80%] flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}>
                    <div className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                      msg.role === "assistant" ? "bg-slate-100 text-slate-700 rounded-tl-sm" : "bg-primary text-white rounded-tr-sm"
                    }`}>
                      {msg.content}
                    </div>
                    {msg.actions && msg.actions.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {msg.actions.map((action) => (
                          <button
                            key={action}
                            onClick={() => handleAction(action)}
                            className="px-3 py-1.5 text-xs rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-colors cursor-pointer font-semibold"
                          >
                            {action}
                          </button>
                        ))}
                      </div>
                    )}
                    <span className="text-[10px] text-slate-400 mt-1 px-1 font-semibold">{msg.timestamp}</span>
                  </div>
                </motion.div>
              ))}
              {isTyping && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-2">
                  <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
                    <Bot className="w-4 h-4 text-primary" />
                  </div>
                  <div className="bg-slate-100 rounded-2xl rounded-tl-sm px-4 py-3">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-3 border-t border-slate-100 bg-white">
              <div className="flex items-center gap-2 bg-slate-50 rounded-full px-4 py-2 border border-slate-100">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  placeholder="Ask me anything..."
                  className="flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400 text-slate-700"
                />
                <button
                  onClick={handleSend}
                  className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center hover:bg-primary-dark transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
