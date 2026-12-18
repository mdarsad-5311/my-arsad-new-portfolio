"use client";

import React, { useState, useRef, useEffect } from "react";
import { Sparkles, X, Send, Trash2, AlertCircle } from "lucide-react";
import { DEVELOPER_INFO } from "@/data/portfolioData";
import { usePortfolio } from "@/context/PortfolioContext";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const QUICK_QUESTIONS = [
  "Who is Arsad?",
  "What are Arsad's technical skills?",
  "Show me Arsad's projects.",
  "What services does Arsad offer?",
  "What is Arsad's work experience?",
  "How can I hire or contact Arsad?",
];

const INITIAL_GREETING_EN =
  "Hi! I'm Arsad AI 👋\n\nI'm here to help you learn about Arsad's professional background, technical skills, projects and services.\n\nWhat would you like to know?";
const INITIAL_GREETING_HI =
  "नमस्ते! मैं Arsad AI हूँ 👋\n\nमैं आपको Arsad के professional background, technical skills, projects और services के बारे में जानने में मदद करने के लिए यहाँ हूँ।\n\nआप क्या जानना चाहेंगे?";

function renderSafeContent(text: string): React.ReactNode[] {
  const tokenRegex = /(https?:\/\/[^\s)]+|mdarsadkgn5311@gmail\.com)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (part.startsWith("http://") || part.startsWith("https://")) {
      return (
        <a
          key={idx}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="underline text-[#38BDF8] hover:text-white break-all"
        >
          {part}
        </a>
      );
    }
    if (part === "mdarsadkgn5311@gmail.com") {
      return (
        <a
          key={idx}
          href={`mailto:${part}`}
          className="underline text-[#38BDF8] hover:text-white break-all"
        >
          {part}
        </a>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export default function ArsadAI() {
  const { language } = usePortfolio();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "greeting",
      role: "assistant",
      content: language === "hi" ? INITIAL_GREETING_HI : INITIAL_GREETING_EN,
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const listEndRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);
  const msgCounterRef = useRef(0);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    } else if (wasOpenRef.current) {
      triggerRef.current?.focus();
    }
    wasOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      listEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  const sendMessage = async (rawText?: string) => {
    const text = (rawText ?? input).trim();
    if (!text || isLoading) return;

    setErrorMsg("");
    msgCounterRef.current += 1;
    const userMessage: Message = {
      id: `u-${msgCounterRef.current}`,
      role: "user",
      content: text,
    };

    const nextHistory = [...messages, userMessage];
    setMessages(nextHistory);
    if (!rawText) setInput("");
    setIsLoading(true);

    try {
      const apiMessages = nextHistory
        .filter((m) => m.id !== "greeting")
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await fetch("/api/arsad-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages }),
      });

      const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string };

      if (!res.ok || !data.reply) {
        throw new Error(
          data.error || "Arsad AI is temporarily unavailable. Please reach out directly."
        );
      }

      msgCounterRef.current += 1;
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${msgCounterRef.current}`,
          role: "assistant",
          content: data.reply as string,
        },
      ]);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Unable to connect to Arsad AI. Please contact Arsad directly.";
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    setErrorMsg("");
    setMessages([
      {
        id: "greeting",
        role: "assistant",
        content: language === "hi" ? INITIAL_GREETING_HI : INITIAL_GREETING_EN,
      },
    ]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendMessage();
    }
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40">
      <div
        role="dialog"
        aria-modal="false"
        aria-label="Arsad AI Portfolio Assistant"
        aria-hidden={!isOpen}
        inert={!isOpen ? true : undefined}
        className={`w-[calc(100vw-2rem)] max-w-[calc(100vw-2rem)] sm:w-[390px] sm:max-w-[390px] max-h-[min(560px,calc(100vh-5.5rem))] flex flex-col rounded-2xl bg-[#00081C]/95 backdrop-blur-xl border border-[#1E3A5F] shadow-[0_12px_40px_rgba(0,0,0,0.65),0_0_24px_rgba(56,189,248,0.16)] text-white overflow-hidden origin-bottom-right transition-all duration-200 ease-out motion-reduce:transition-none ${
          isOpen
            ? "opacity-100 scale-100 translate-y-0 pointer-events-auto visible"
            : "opacity-0 scale-95 translate-y-3 pointer-events-none invisible absolute bottom-0 right-0"
        }`}
      >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-[#07152F] border-b border-[#1E3A5F]">
            <div className="flex items-center gap-2">
              <span className="size-7 rounded-lg bg-[#0067FE]/20 border border-[#38BDF8]/40 flex items-center justify-center text-[#38BDF8]">
                <Sparkles className="w-4 h-4" />
              </span>
              <div className="flex flex-col">
                <span className="font-mono text-xs font-bold tracking-wider uppercase text-white">
                  Arsad AI
                </span>
                <span className="font-mono text-[10px] text-[#94A3B8]">
                  EN / हिंदी Portfolio Assistant
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear conversation"
                title="Clear conversation"
                className="size-7 rounded-lg inline-flex items-center justify-center text-[#94A3B8] hover:text-white hover:bg-white/10 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close Arsad AI"
                title="Close"
                className="size-7 rounded-lg inline-flex items-center justify-center text-[#94A3B8] hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 min-h-[220px]">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap break-words ${
                    m.role === "user"
                      ? "bg-[#0067FE] text-white"
                      : "bg-[#0D1D3A] border border-[#1E3A5F] text-[#E2E8F0]"
                  }`}
                >
                  {renderSafeContent(m.content)}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start" aria-live="polite" aria-label="Arsad AI is typing">
                <div className="rounded-xl px-3.5 py-2.5 bg-[#0D1D3A] border border-[#1E3A5F] flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] animate-bounce [animation-delay:150ms]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] animate-bounce [animation-delay:300ms]" />
                </div>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="p-2.5 rounded-xl bg-red-950/50 border border-red-800/80 text-red-200 text-xs flex flex-col gap-1.5"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
                <div className="flex items-center gap-3 pl-5 font-mono text-[11px]">
                  <a
                    href={`mailto:${DEVELOPER_INFO.email}`}
                    className="underline text-[#38BDF8] hover:text-white"
                  >
                    Email
                  </a>
                  <a
                    href={DEVELOPER_INFO.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline text-[#25D366] hover:text-white"
                  >
                    WhatsApp
                  </a>
                </div>
              </div>
            )}

            <div ref={listEndRef} />
          </div>

          {/* Quick Questions */}
          <div className="px-3.5 py-2 border-t border-[#1E3A5F]/60 bg-[#07152F]/60 flex flex-wrap gap-1.5">
            {QUICK_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={isLoading}
                onClick={() => void sendMessage(q)}
                className="px-2.5 py-1 rounded-full bg-[#0D1D3A] border border-[#1E3A5F] hover:border-[#38BDF8] text-[11px] font-mono text-[#CBD5E1] hover:text-white transition-colors disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <div className="p-3 bg-[#07152F] border-t border-[#1E3A5F] flex items-end gap-2">
            <label htmlFor="arsad-ai-input" className="sr-only">
              Ask Arsad AI a question
            </label>
            <textarea
              ref={inputRef}
              id="arsad-ai-input"
              rows={1}
              maxLength={600}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask in English or Hindi..."
              className="flex-1 resize-none rounded-xl bg-[#00081C] border border-[#1E3A5F] focus:border-[#38BDF8] px-3 py-2 text-xs sm:text-[13px] text-white placeholder:text-[#64748B] max-h-24"
            />
            <button
              type="button"
              onClick={() => void sendMessage()}
              disabled={isLoading || !input.trim()}
              aria-label="Send message"
              className="size-9 rounded-xl bg-[#0067FE] hover:bg-[#0056EE] text-white inline-flex items-center justify-center transition-colors motion-reduce:transition-none disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>

      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Open Arsad AI chat assistant"
        aria-expanded={isOpen}
        className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#07152F]/95 backdrop-blur-md border border-[#38BDF8]/50 hover:border-[#38BDF8] text-white font-mono text-xs font-semibold tracking-wider uppercase shadow-[0_6px_24px_rgba(0,0,0,0.45),0_0_16px_rgba(56,189,248,0.22)] hover:-translate-y-0.5 transition-all duration-200 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
          isOpen ? "opacity-0 scale-90 pointer-events-none invisible" : "opacity-100 scale-100 pointer-events-auto visible"
        }`}
      >
        <Sparkles className="w-4 h-4 text-[#38BDF8]" />
        <span>Arsad AI</span>
      </button>
    </div>
  );
}
