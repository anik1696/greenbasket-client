'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bot, Loader2, Send, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '@/lib/api';
import { effectivePrice, extractErrorMessage, formatBDT } from '@/lib/utils';
import type { Product } from '@/types';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  suggestedProducts?: Partial<Product>[];
  isError?: boolean;
}

const STARTER_PROMPTS = [
  'Suggest a weekly grocery list for 4 people',
  'What do I need to cook chicken biryani?',
  'Recommend alternatives for spinach',
  'Explain grocery units like kg vs g vs dozen',
];

function renderInlineMarkdown(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function FormattedReply({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1">
      {lines.map((raw, idx) => {
        const line = raw.trim();
        if (!line) return <div key={idx} className="h-1" />;
        if (line === '---') {
          return <hr key={idx} className="my-2 border-[var(--border)]" />;
        }
        if (/^[\*\-]\s+/.test(line)) {
          const itemText = line.replace(/^[\*\-]\s+/, '');
          const isSub = /^\s{2,}[\*\-]/.test(raw);
          return (
            <div key={idx} className={`flex items-start gap-2 ${isSub ? 'pl-4 text-xs' : ''}`}>
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand)]" />
              <span>{renderInlineMarkdown(itemText)}</span>
            </div>
          );
        }
        return <p key={idx}>{renderInlineMarkdown(line)}</p>;
      })}
    </div>
  );
}

export function GroceryAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: "Hi! I'm your GreenBasket grocery helper. Ask me for weekly shopping lists, meal ingredients, unit quantities, or substitutes from our store catalog.",
    },
  ]);

  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, open]);

  const sendMessage = async (textOverride?: string) => {
    const content = (textOverride ?? input).trim();
    if (!content || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: content,
    };

    const nextHistory = [...messages, userMsg].slice(-6).map((m) => ({
      role: m.role,
      text: m.text,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const { data } = await api.post<{
        reply: string;
        suggestedProducts?: Partial<Product>[];
      }>('/api/ai/assistant', {
        message: content,
        history: nextHistory,
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply,
          suggestedProducts: data.suggestedProducts || [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: extractErrorMessage(err, 'Unable to reach the assistant right now. Please try again.'),
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="card-surface mb-3 flex h-[500px] w-[min(92vw,380px)] flex-col overflow-hidden shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-[var(--brand)] px-4 py-3 text-white dark:text-[#052e16]">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/20">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-display text-sm font-bold leading-tight">Grocery Assistant</p>
                  <p className="text-[11px] opacity-85">Powered by Gemini AI</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 hover:bg-white/20 cursor-pointer"
                aria-label="Close assistant"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[var(--brand)] text-white dark:text-[#052e16] whitespace-pre-wrap'
                        : msg.isError
                        ? 'border border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300'
                        : 'bg-[var(--surface-muted)] text-[var(--text)]'
                    }`}
                  >
                    {msg.role === 'assistant' && !msg.isError ? (
                      <FormattedReply text={msg.text} />
                    ) : (
                      msg.text
                    )}
                  </div>

                  {msg.suggestedProducts && msg.suggestedProducts.length > 0 && (
                    <div className="mt-2 grid w-full grid-cols-1 gap-1.5">
                      {msg.suggestedProducts.map((p) => (
                        <Link
                          key={p._id}
                          href={`/product/${p._id}`}
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2 transition hover:border-[var(--accent)]"
                        >
                          <img
                            src={p.imageUrl}
                            alt={p.name || 'Product'}
                            className="h-10 w-10 rounded-lg object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-[var(--text)]">{p.name}</p>
                            <p className="text-[11px] text-[var(--text-muted)]">
                              {p.unit} • {formatBDT(effectivePrice(Number(p.price) || 0, p.discountPrice))}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {messages.length === 1 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-left text-xs text-[var(--text-muted)] transition hover:border-[var(--accent)] hover:text-[var(--brand)] cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}

              {loading && (
                <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                  <Loader2 className="h-4 w-4 animate-spin text-[var(--brand)]" />
                  Checking store catalog...
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex items-center gap-2 border-t border-[var(--border)] bg-[var(--surface)] p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about groceries, meals, units..."
                className="input-field !py-2 !text-sm"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="btn-primary !p-2.5 shrink-0"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="ml-auto flex h-13 items-center gap-2 rounded-full bg-[var(--brand)] px-5 text-sm font-semibold text-white dark:text-[#052e16] shadow-lg transition hover:scale-105 hover:bg-[var(--brand-hover)] cursor-pointer"
        aria-label="Open AI Grocery Assistant"
      >
        <Bot className="h-5 w-5" />
        <span className="hidden sm:inline">{open ? 'Close Helper' : 'Grocery AI'}</span>
      </button>
    </div>
  );
}
