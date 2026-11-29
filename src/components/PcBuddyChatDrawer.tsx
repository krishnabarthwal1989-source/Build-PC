import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, Loader2, Send, Sparkles, X } from 'lucide-react';
import { GeneratedBuild, LanguageCode } from '../types/pc.ts';
import { UI_TRANSLATIONS } from '../data/i18n.ts';
import { safeFetchJson } from '../lib/safeFetchJson.ts';

export interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  sources?: Array<{ title: string; uri: string }>;
}

interface PcBuddyChatDrawerProps {
  open: boolean;
  onClose: () => void;
  language: LanguageCode;
  build: GeneratedBuild;
  pendingQuestion?: string | null;
  onClearPendingQuestion: () => void;
  initialHistory?: ChatMessage[];
  onHistoryChange?: (messages: ChatMessage[]) => void;
}

export const PcBuddyChatDrawer: React.FC<PcBuddyChatDrawerProps> = ({
  open,
  onClose,
  language,
  build,
  pendingQuestion,
  onClearPendingQuestion,
  initialHistory,
  onHistoryChange,
}) => {
  const t = UI_TRANSLATIONS[language];
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    initialHistory && initialHistory.length > 0
      ? initialHistory
      : [{ role: 'assistant', text: t.pcBuddyGreeting }]
  );
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  // Sync starter greeting dynamically whenever language changes
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].role === 'assistant') {
        return [{ role: 'assistant', text: t.pcBuddyGreeting }];
      }
      return prev;
    });
  }, [language, t.pcBuddyGreeting]);

  // Keep synced with external history changes (from inline card or cloud hydration)
  useEffect(() => {
    if (initialHistory && initialHistory.length > 0) {
      setMessages(initialHistory);
    }
  }, [initialHistory]);

  const updateMessages = (updater: (prev: ChatMessage[]) => ChatMessage[]) => {
    setMessages((prev) => {
      const next = updater(prev);
      onHistoryChange?.(next);
      return next;
    });
  };

  const sendMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || loading) return;
    setInput('');
    const nextHistory = [...messages, { role: 'user' as const, text: clean }];
    updateMessages(() => nextHistory);
    setLoading(true);
    try {
      const useCaseNames =
        build.selectedUseCases && build.selectedUseCases.length > 0
          ? build.selectedUseCases.map((u) => u.title).join(' + ')
          : build.useCase.title;

      const res = await safeFetchJson<{
        reply?: string;
        error?: string;
        groundingSources?: Array<{ title: string; uri: string }>;
      }>('/api/ai/pc-buddy-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          language,
          history: nextHistory.slice(-6).map((m) => ({ role: m.role, text: m.text })),
          currentBuildSummary: {
            title: build.title,
            useCases: useCaseNames,
            budgetInr: build.preferences.budgetInr,
            totalOnlinePrice: build.totalOnlinePrice,
            totalOfflineLow: build.totalOfflineLow,
            totalOfflineHigh: build.totalOfflineHigh,
            totalWattage: build.totalWattage,
            components: build.components.map((c) => ({
              slot: c.slot,
              slotLabel: c.slotLabel,
              name: c.name,
              sku: c.modelCode,
              price: c.onlineBestPrice,
            })),
          },
        }),
      });

      if (!res.ok) {
        const detailedReason = res.error || `HTTP ${res.status} error from PC Buddy AI endpoint`;
        console.error('PC Buddy AI API error:', { status: res.status, reason: detailedReason, data: res.data });
        updateMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text: `PC Buddy AI Error (${res.status || 'Network'}): ${detailedReason}`,
          },
        ]);
      } else {
        updateMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text: res.data?.reply || 'PC Buddy returned an empty reply. Please try asking again.',
            sources: res.data?.groundingSources || [],
          },
        ]);
      }
    } catch (error: unknown) {
      console.error('PC Buddy AI unexpected client error:', error);
      const exactReason = error instanceof Error ? error.message : String(error || 'Unknown network failure');
      updateMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `PC Buddy AI request failed: ${exactReason}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && pendingQuestion) {
      sendMessage(pendingQuestion);
      onClearPendingQuestion();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, pendingQuestion]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  if (!open) return null;

  const quickPrompts =
    language === 'hinglish'
      ? [
          'Konse game smoothly chalenge?',
          'Koi bottleneck toh nahi?',
          '1440p gaming ke liye GPU enough hai?',
        ]
      : [
          'Which games run well on this build?',
          'Any CPU/GPU bottleneck here?',
          'What should I upgrade in 2 years?',
        ];

  const handleCopyText = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1600);
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-md">
      <div className="w-full max-w-md bg-[#0B0D16]/95 backdrop-blur-2xl h-full shadow-[0_0_60px_rgba(0,0,0,0.75)] border-l border-white/[0.10] flex flex-col">
        {/* Drawer Header */}
        <div className="px-4 py-3.5 border-b border-white/[0.08] bg-white/[0.03] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500/35 via-indigo-500/35 to-fuchsia-500/35 border border-indigo-400/35 shadow-[0_0_20px_rgba(99,102,241,0.3)] flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-indigo-200" strokeWidth={2} />
            </div>
            <div className="min-w-0">
              <div className="font-display font-extrabold text-base text-white truncate">
                PC Buddy AI
              </div>
              <div className="text-[11px] font-medium text-slate-400 truncate">
                Build-Aware RigMitra Assistant
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.06] hover:bg-white/[0.14] border border-white/[0.10] text-slate-200 transition cursor-pointer shrink-0"
            aria-label="Close PC Buddy chat"
          >
            <X className="w-5 h-5" strokeWidth={2} />
          </button>
        </div>

        {/* Active Build Context Strip */}
        <div className="px-4 py-2 bg-indigo-500/10 border-b border-white/[0.08] text-[11px] font-medium text-indigo-200 truncate">
          Analyzing: {build.components.find((c) => c.slot === 'cpu')?.name} +{' '}
          {build.components.find((c) => c.slot === 'gpu')?.name}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap space-y-2 ${
                  m.role === 'user'
                    ? 'bg-indigo-500/30 border border-indigo-400/40 text-white font-medium'
                    : 'bg-white/[0.06] border border-white/[0.10] text-slate-100'
                }`}
              >
                <div>{m.text}</div>
                {m.role === 'assistant' && (
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/[0.06]">
                    <div className="flex flex-wrap gap-1.5 min-w-0">
                      {m.sources?.map((s, si) => (
                        <a
                          key={si}
                          href={s.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] font-medium text-indigo-300 hover:text-indigo-200 bg-white/[0.05] px-2 py-0.5 rounded-full border border-white/[0.10]"
                        >
                          <span className="truncate max-w-[130px]">{s.title}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" strokeWidth={2} />
                        </a>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyText(m.text, idx)}
                      className="inline-flex items-center gap-1 text-[10px] text-slate-400 hover:text-white transition shrink-0 cursor-pointer"
                      title="Copy reply"
                    >
                      {copiedIdx === idx ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-400" strokeWidth={2} />
              <span>PC Buddy is checking your exact build...</span>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Quick Prompts — Cleanly wrapped with zero horizontal overflow */}
        <div className="px-3 py-2.5 border-t border-white/[0.08] bg-white/[0.02] flex flex-wrap gap-1.5">
          {quickPrompts.map((q) => (
            <button
              key={q}
              type="button"
              disabled={loading}
              onClick={() => sendMessage(q)}
              className="px-3 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] text-[11px] font-medium text-slate-200 transition cursor-pointer max-w-full truncate disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="p-3 border-t border-white/[0.08] bg-black/30 flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              language === 'hinglish'
                ? 'Apne build ke baare mein kuch bhi puchh...'
                : 'Ask PC Buddy anything about your build...'
            }
            className="flex-1 min-w-0 rounded-xl border border-white/[0.12] bg-white/[0.06] px-3 py-2.5 text-xs font-medium text-white placeholder:text-slate-400 truncate focus:border-indigo-400/50 focus:bg-white/[0.09] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send message"
            className="px-3.5 py-2.5 rounded-xl bg-indigo-500/35 hover:bg-indigo-500/50 border border-indigo-400/40 text-white text-xs font-bold inline-flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-40 transition"
          >
            <Send className="w-4 h-4" strokeWidth={2} />
          </button>
        </form>
      </div>
    </div>
  );
};
