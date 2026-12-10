'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiSend, FiMic, FiCpu, FiUser, FiArrowLeft } from 'react-icons/fi';
import { useAuth } from '@/hooks/useAuth';

interface ChatMessage {
  id: string;
  text: string;
  isUser: boolean;
  isTyping?: boolean;
  timestamp: string;
}

interface AiAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToRoute?: (src: string, dest: string) => void;
}

export const AiAssistantModal: React.FC<AiAssistantModalProps> = ({
  isOpen,
  onClose,
  onNavigateToRoute,
}) => {
  const router = useRouter();
  const { user } = useAuth();
  const [input, setInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const userName =
    user?.displayName || (user?.email ? user.email.split('@')[0] : 'Eco Traveler');

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([
        {
          id: 'welcome-1',
          text: `Hello ${userName}!\nI'm GreenRoute AI.\n\nI can help you:\n• Open app screens\n• Find green routes\n• Show history\n• Open settings\n• Show Eco Analytics\n• Give eco tips`,
          isUser: false,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }
  }, [isOpen, messages.length, userName]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!isOpen) return null;

  const handleSendPrompt = async (promptText: string) => {
    if (!promptText.trim()) return;

    const trimmedPrompt = promptText.trim();

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      text: trimmedPrompt,
      isUser: true,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const thinkingMsg: ChatMessage = {
      id: `ai-thinking-${Date.now()}`,
      text: 'GreenRoute AI is thinking...',
      isUser: false,
      isTyping: true,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg, thinkingMsg]);
    setInput('');

    let actionToRun: (() => void) | null = null;
    let responseText = '';

    try {
      // Send secure request to server API route calling Gemini
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: trimmedPrompt,
          history: messages,
        }),
      });

      const data = await res.json();

      if (data && data.text) {
        responseText = data.text;

        // Check returned action
        if (data.action === 'OPEN_ANALYTICS') actionToRun = () => router.push('/analytics');
        else if (data.action === 'OPEN_HISTORY') actionToRun = () => router.push('/history');
        else if (data.action === 'OPEN_SETTINGS') actionToRun = () => router.push('/settings');
        else if (data.action === 'OPEN_PROFILE') actionToRun = () => router.push('/profile');
        else if (data.action === 'OPEN_NAVIGATION' && data.destination) {
          actionToRun = () => {
            if (onNavigateToRoute) onNavigateToRoute('Current Location', data.destination);
            else router.push('/dashboard');
          };
        }
      } else {
        responseText = data?.error || "Sorry, I'm unable to connect to Gemini right now. Please try again.";
      }
    } catch {
      responseText = "Sorry, I'm unable to connect to Gemini right now. Please try again.";
    }

    // Keyword Fallback for Navigation Actions
    const lower = trimmedPrompt.toLowerCase();
    if (!actionToRun) {
      if (lower.includes('analytics') || lower.includes('chart') || lower.includes('badge')) {
        actionToRun = () => router.push('/analytics');
      } else if (lower.includes('history') || lower.includes('recent trip')) {
        actionToRun = () => router.push('/history');
      } else if (lower.includes('setting') || lower.includes('dark mode')) {
        actionToRun = () => router.push('/settings');
      } else if (lower.includes('profile') || lower.includes('account')) {
        actionToRun = () => router.push('/profile');
      } else if (lower.includes('navigate to') || lower.includes('route to')) {
        const dest = trimmedPrompt.replace(/navigate to|route to|find route to/i, '').trim() || 'Eco Park';
        actionToRun = () => {
          if (onNavigateToRoute) onNavigateToRoute('Current Location', dest);
          else router.push('/dashboard');
        };
      }
    }

    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === thinkingMsg.id
          ? {
              ...msg,
              text: responseText,
              isTyping: false,
            }
          : msg
      )
    );

    if (actionToRun) {
      setTimeout(() => {
        onClose();
        actionToRun!();
      }, 1300);
    }
  };

  const handleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Speech recognition is not supported in this browser.');
      return;
    }

    setIsListening(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      setIsListening(false);
      handleSendPrompt(transcript);
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const quickActionChips = [
    'Show Eco Analytics',
    'Show History',
    'Settings',
    'Open Profile',
    'Navigate to Chennai',
    'Eco Tips',
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 select-none">
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="bg-white dark:bg-zinc-900 rounded-[28px] max-w-lg w-full h-[85vh] shadow-2xl border border-[#C8E6C9] dark:border-emerald-900/50 flex flex-col overflow-hidden"
        >
          {/* Header matching activity_ai_assistant.xml */}
          <div className="p-4 bg-gradient-to-r from-[#2E7D32] to-[#1B5E20] text-white flex items-center justify-between shadow-md">
            <div className="flex items-center gap-3">
              <button
                onClick={onClose}
                className="p-1.5 rounded-full hover:bg-white/20 transition-colors"
                aria-label="Back"
              >
                <FiArrowLeft className="w-5 h-5" />
              </button>
              <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-xl">
                🤖
              </div>
              <div>
                <h2 className="text-base font-black tracking-tight">
                  GreenRoute AI Assistant
                </h2>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[11px] font-bold text-emerald-100">
                    Online AI Engine 🟢
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-white/20 transition-colors text-white"
              aria-label="Close AI Assistant"
            >
              <FiX className="w-6 h-6" />
            </button>
          </div>

          {/* Quick Action Chips Bar */}
          <div className="p-2.5 bg-slate-100 dark:bg-zinc-800/80 border-b border-gray-200 dark:border-zinc-700/60 overflow-x-auto flex items-center gap-2 no-scrollbar">
            {quickActionChips.map((chip) => (
              <button
                key={chip}
                onClick={() => handleSendPrompt(chip)}
                className="px-3 py-1.5 rounded-full bg-white dark:bg-zinc-900 text-xs font-bold text-[#2E7D32] dark:text-emerald-400 border border-[#C8E6C9] dark:border-emerald-900/60 hover:bg-[#E8F5E9] dark:hover:bg-emerald-950 transition-colors whitespace-nowrap shadow-sm"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Chat Messages Body */}
          <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-3 bg-slate-50 dark:bg-zinc-950">
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex items-start gap-2.5 ${
                  msg.isUser ? 'flex-row-reverse self-end' : 'self-start'
                } max-w-[85%]`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold shadow-sm ${
                    msg.isUser
                      ? 'bg-emerald-600 text-white'
                      : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                  }`}
                >
                  {msg.isUser ? <FiUser /> : <FiCpu />}
                </div>

                <div
                  className={`p-3.5 rounded-[20px] text-sm font-medium leading-relaxed shadow-sm whitespace-pre-line ${
                    msg.isUser
                      ? 'bg-[#2E7D32] text-white rounded-tr-none'
                      : 'bg-white dark:bg-zinc-900 text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-zinc-800 rounded-tl-none'
                  }`}
                >
                  {msg.isTyping ? (
                    <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                      <span>{msg.text}</span>
                    </div>
                  ) : (
                    msg.text
                  )}
                  <span
                    className={`block text-[10px] mt-1 font-semibold text-right ${
                      msg.isUser ? 'text-emerald-200' : 'text-gray-400'
                    }`}
                  >
                    {msg.timestamp}
                  </span>
                </div>
              </motion.div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input & Action Controls matching activity_ai_assistant.xml */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendPrompt(input);
            }}
            className="p-3 bg-white dark:bg-zinc-900 border-t border-gray-200 dark:border-zinc-800 flex items-center gap-2"
          >
            <button
              type="button"
              onClick={handleVoiceInput}
              className={`p-3 rounded-full transition-all ${
                isListening
                  ? 'bg-rose-600 text-white animate-pulse'
                  : 'bg-emerald-100 dark:bg-zinc-800 text-[#2E7D32] dark:text-emerald-400 hover:bg-emerald-200'
              }`}
              title="Voice Assistant Input"
            >
              <FiMic className="w-5 h-5" />
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask GreenRoute AI..."
              className="flex-1 h-12 px-4 bg-slate-100 dark:bg-zinc-800 rounded-full text-sm font-semibold text-gray-900 dark:text-white outline-none border border-transparent focus:border-[#2E7D32]"
            />

            <button
              type="submit"
              disabled={!input.trim()}
              className="w-12 h-12 rounded-full bg-[#2E7D32] hover:bg-[#1B5E20] disabled:opacity-50 text-white flex items-center justify-center shadow-md transition-transform active:scale-95"
            >
              <FiSend className="w-5 h-5 ml-0.5" />
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
