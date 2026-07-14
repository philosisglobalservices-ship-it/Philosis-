import React, { useState, useRef, useEffect } from "react";
import { 
  Sparkles, 
  Send, 
  TrendingUp, 
  ShieldCheck, 
  BadgeHelp,
  ArrowRight,
  Bot,
  User,
  RefreshCw,
  Info
} from "lucide-react";
import { Message } from "../types";

export default function AiFinancialAdvisor() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "init",
      role: "model",
      content: "Hello! I am your **SwiftPay AI Advisor**, trained to optimize your cross-border currency transfers and financial liquidity. Ask me anything about current Naira (NGN) exchange indexes, transfer rates, or timing your conversions for maximum financial growth!",
      timestamp: new Date().toISOString()
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const quickPrompts = [
    "Is now a good time to convert USD to NGN?",
    "How can I minimize cross-border transfer fees?",
    "Explain SwiftPay's security and licensing",
    "How fast do Naira transfers resolve?"
  ];

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content: text,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue("");
    setIsTyping(true);

    try {
      // Gather chat history to maintain context
      const chatHistory = messages.map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch("/api/ai/advisor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: text,
          chatHistory
        })
      });

      const data = await res.json();
      
      const aiMsg: Message = {
        id: `ai-${Date.now()}`,
        role: "model",
        content: data.response,
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      console.error("AI connection error:", err);
      const errMsg: Message = {
        id: `err-${Date.now()}`,
        role: "model",
        content: "I ran into a temporary connection issue. However, I can report that SwiftPay's Naira rate is highly competitive today at ₦1,500/$. Please retry your query shortly!",
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in" id="ai-advisor-screen">
      
      {/* Left Column: Interactive Chat (8 of 12) */}
      <div className="lg:col-span-8 bg-white rounded-2xl shadow-[0px_4px_20px_rgba(26,26,78,0.03)] border border-slate-100 flex flex-col h-[600px]" id="chat-widget-container">
        
        {/* Chat Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-swift-green/20 text-deep-indigo flex items-center justify-center relative">
              <Bot className="w-5 h-5 text-deep-indigo" />
              <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-swift-green border-2 border-white rounded-full"></div>
            </div>
            <div>
              <h3 className="font-display font-semibold text-sm text-deep-indigo">SwiftPay AI Advisor</h3>
              <p className="text-[10px] text-emerald-600 font-semibold flex items-center gap-0.5">
                <Sparkles className="w-3 h-3 animate-pulse" />
                <span>Active intelligence engine</span>
              </p>
            </div>
          </div>
          
          <button 
            onClick={() => setMessages([
              {
                id: "init",
                role: "model",
                content: "Chat session refreshed. Ask me how to optimize your cash flow, analyze global currencies, or check SwiftPay rates!",
                timestamp: new Date().toISOString()
              }
            ])}
            className="p-2 hover:bg-slate-100 text-slate-400 hover:text-slate-600 rounded-lg transition cursor-pointer"
            title="Reset Conversation"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Chat History Messages */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4 font-sans text-sm scrollbar-thin">
          {messages.map((m) => (
            <div 
              key={m.id} 
              className={`flex gap-3 max-w-[85%] ${m.role === "user" ? "ml-auto flex-row-reverse" : ""}`}
            >
              {/* Avatar Icon */}
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                m.role === "user" ? "bg-slate-200 text-slate-700" : "bg-deep-indigo text-white"
              }`}>
                {m.role === "user" ? <User className="w-4.5 h-4.5" /> : <Bot className="w-4.5 h-4.5" />}
              </div>

              {/* Message Bubble */}
              <div className={`p-4 rounded-2xl text-xs md:text-sm leading-relaxed ${
                m.role === "user" 
                  ? "bg-deep-indigo text-white rounded-tr-none" 
                  : "bg-slate-50 border border-slate-100 text-deep-indigo rounded-tl-none whitespace-pre-line"
              }`}>
                {/* Parse simple bold markdown syntax **text** */}
                {m.content.split("**").map((chunk, index) => {
                  if (index % 2 === 1) {
                    return <strong key={index} className="font-bold text-swift-green">{chunk}</strong>;
                  }
                  return chunk;
                })}
              </div>
            </div>
          ))}

          {/* Typing Loading Indicator */}
          {isTyping && (
            <div className="flex gap-3 max-w-[80%]">
              <div className="w-8 h-8 rounded-full bg-deep-indigo text-white flex items-center justify-center shrink-0">
                <Bot className="w-4.5 h-4.5" />
              </div>
              <div className="p-4 bg-slate-50 border border-slate-100 text-slate-400 rounded-2xl rounded-tl-none flex items-center gap-1.5 py-3">
                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></span>
                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-100"></span>
                <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-200"></span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar Form */}
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputValue);
          }}
          className="p-4 border-t border-slate-100 bg-slate-50/30 flex gap-2"
        >
          <input 
            type="text"
            required
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Type your financial planning question here..."
            className="flex-1 px-4 py-3 rounded-xl border border-slate-200 text-deep-indigo focus:outline-none focus:border-deep-indigo focus:border-2 bg-white text-xs md:text-sm font-medium"
          />
          <button 
            type="submit"
            className="bg-swift-green text-deep-indigo hover:bg-swift-green/90 p-3.5 rounded-xl transition cursor-pointer shrink-0 flex items-center justify-center font-bold"
          >
            <Send className="w-4.5 h-4.5" />
          </button>
        </form>

      </div>

      {/* Right Column: Predefined Quick Prompts & Knowledge (4 of 12) */}
      <div className="lg:col-span-4 space-y-6">
        
        {/* Quick Suggestions Chips */}
        <div className="bg-white p-6 rounded-2xl shadow-[0px_4px_20px_rgba(26,26,78,0.03)] border border-slate-100 space-y-4">
          <h4 className="font-display font-semibold text-sm text-deep-indigo">Quick Questions</h4>
          <p className="text-slate-400 text-xs">Tap a smart shortcut prompt to initiate a quick analysis.</p>
          
          <div className="flex flex-col gap-2.5">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleSendMessage(prompt)}
                className="text-left text-xs bg-slate-50 hover:bg-swift-green/10 hover:border-swift-green/20 border border-slate-100 p-3 rounded-xl font-medium text-deep-indigo transition duration-150 cursor-pointer flex items-center justify-between gap-2"
              >
                <span>{prompt}</span>
                <ArrowRight className="w-3.5 h-3.5 text-swift-green shrink-0" />
              </button>
            ))}
          </div>
        </div>

        {/* AI Insight Advisory card */}
        <div className="bg-white p-6 rounded-2xl border border-white/10 space-y-3 shadow-xl">
          <div className="flex items-center gap-2 font-bold text-xs text-indigo-300 uppercase tracking-wider">
            <Info className="w-4 h-4 text-indigo-300" />
            <span>Advisory Disclaimer</span>
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed">
            SwiftPay AI Advisor synthesizes macro market rates and historical trends to guide optimal liquidity planning. This does not constitute certified banking legal advice or standard public investment proposals. Always verify specific transaction amounts prior to final transfer.
          </p>
        </div>

      </div>

    </div>
  );
}
