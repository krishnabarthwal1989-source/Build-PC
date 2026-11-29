import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Loader2,
  Send,
  Sparkles,
} from 'lucide-react';
import { GeneratedBuild, LanguageCode } from '../types/pc.ts';
import { UI_TRANSLATIONS } from '../data/i18n.ts';
import { safeFetchJson } from '../lib/safeFetchJson.ts';
import { ChatMessage } from './PcBuddyChatDrawer.tsx';

interface PcBuddyInlineCardProps {
  language: LanguageCode;
  build: GeneratedBuild;
  chatHistory?: ChatMessage[];
  onHistoryChange: (messages: ChatMessage[]) => void;
  onOpenFullDrawer: () => void;
  onNotifyToast?: (msg: string) => void;
}

export const PcBuddyInlineCard: React.FC<PcBuddyInlineCardProps> = ({
  language,
  build,
  chatHistory,
  onHistoryChange,
  onOpenFullDrawer,
  onNotifyToast,
}) => {
  const t = UI_TRANSLATIONS[language];
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const messages: ChatMessage[] =
    chatHistory && chatHistory.length > 0
      ? chatHistory
      : [{ role: 'assistant', text: t.pcBuddyGreeting }];

  // Keep greeting synced when language switches and no user messages yet
  useEffect(() => {
    if (chatHistory && chatHistory.length === 1 && chatHistory[0].role === 'assistant') {
      if (chatHistory[0].text !== t.pcBuddyGreeting) {
        onHistoryChange([{ role: 'assistant', text: t.pcBuddyGreeting }]);
      }
    }
  }, [language, t.pcBuddyGreeting, chatHistory, onHistoryChange]);

  const sendMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || loading) return;
    setInput('');
    setExpanded(true);
    const nextHistory: ChatMessage[] = [...messages, { role: 'user', text: clean }];
    onHistoryChange(nextHistory);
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
        const detailedReason = res.error || `HTTP ${res.status} error from PC Buddy AI`;
        onHistoryChange([
          ...nextHistory,
          { role: 'assistant', text: `PC Buddy AI Error (${res.status || 'Network'}): ${detailedReason}` },
        ]);
      } else {
        onHistoryChange([
          ...nextHistory,
          {
            role: 'assistant',
            text: res.data?.reply || 'PC Buddy returned an empty reply. Please try asking again.',
            sources: res.data?.groundingSources || [],
          },
        ]);
      }
    } catch (error: unknown) {
      const reason = error instanceof Error ? error.message : String(error || 'Unknown network failure');
      onHistoryChange([...nextHistory, { role: 'assistant', text: `PC Buddy AI request failed: ${reason}` }]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyLastReply = async () => {
    const lastAssistant = [...messages].reverse().find((m) => m.role === 'assistant');
    if (!lastAssistant) return;
    try {
      await navigator.clipboard.writeText(lastAssistant.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
      onNotifyToast?.('✓ Copied PC Buddy reply');
    } catch {
      // ignore
    }
  };

  const quickPrompts =
    language === 'hinglish'
      ? [
          'Konse games smoothly chalenge?',
          'Koi CPU/GPU bottleneck toh nahi?',
          '2 saal baad kya upgrade karu?',
        ]
      : [
          'Which games will run smoothly?',
          'Any CPU/GPU bottleneck here?',
          'What should I upgrade first later?',
        ];

  const hasConversation = messages.length > 1;
  const cpuName = build.components.find((c) => c.slot === 'cpu')?.name;
  const gpuName = build.components.find((c) => c.slot === 'gpu')?.name;

  return (
    <section
      aria-label="PC Buddy AI Inline Assistant"
      className="cosmic-glass rounded-2xl p-4 sm:p-5 space-y-3.5 no-print overflow-hidden w-full"
    >
      {/* Separate Top Header Row: Icon + Title on Left, Replies + Full Chat on Right */}
      <div className="flex items-center justify-between gap-2 w-full mb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500/35 via-indigo-500/35 to-fuchsia-500/35 border border-indigo-400/35 shadow-[0_0_24px_rgba(99,102,241,0.3)] flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-indigo-100" strokeWidth={2} />
          </div>
          <h2 className="font-display font-extrabold text-sm sm:text-base text-white tracking-tight truncate">
            PC Buddy AI
          </h2>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {hasConversation && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.14] border border-white/15 text-[11px] font-semibold text-slate-100 transition cursor-pointer whitespace-nowrap"
            >
              {expanded ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  <span>Collapse</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  <span>{messages.length - 1} replies</span>
                </>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={onOpenFullDrawer}
            className="px-2.5 py-1.5 rounded-xl bg-white/[0.07] hover:bg-white/[0.14] border border-white/15 text-[11px] font-semibold text-indigo-200 transition cursor-pointer whitespace-nowrap"
          >
            Full Chat
          </button>
        </div>
      </div>

      {/* Full-Width Active Build Pill + Greeting / Message Container */}
      <div className="w-full flex-1 min-w-0 space-y-2">
        {(cpuName || gpuName) && (
          <div className="inline-flex items-center max-w-full text-[11px] font-medium text-indigo-200 bg-indigo-500/15 border border-indigo-400/25 rounded-full px-2.5 py-0.5 truncate">
            {[cpuName, gpuName].filter(Boolean).join(' + ')}
          </div>
        )}
        <p className="w-full text-left text-xs sm:text-sm text-slate-200 leading-relaxed break-words">
          {t.pcBuddyGreeting}
        </p>
      </div>

      {/* Quick Suggestion Chips — Wrap cleanly with zero horizontal overflow */}
      <div className="flex flex-wrap gap-2 w-full">
        {quickPrompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={loading}
            onClick={() => sendMessage(prompt)}
            className="px-3 py-1.5 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/15 text-xs text-slate-100 transition cursor-pointer text-left max-w-full truncate disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Expandable Inline Conversation Stream — Full-Width Message Bubbles */}
      {expanded && hasConversation && (
        <div className="w-full flex-1 min-w-0 max-h-72 overflow-y-auto space-y-2.5 rounded-xl bg-black/30 border border-white/10 p-3">
          {messages.slice(1).map((m, idx) => (
            <div key={idx} className={`flex w-full ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`min-w-0 rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] text-left leading-relaxed whitespace-pre-wrap break-words space-y-1.5 ${
                  m.role === 'user'
                    ? 'max-w-[92%] bg-indigo-500/25 border border-indigo-400/35 text-white font-medium'
                    : 'w-full bg-white/[0.06] border border-white/15 text-slate-100'
                }`}
              >
                <div className="w-full text-left leading-relaxed">{m.text}</div>
                {m.sources && m.sources.length > 0 && (
                  <div className="pt-1.5 border-t border-white/10 flex flex-wrap gap-1.5">
                    {m.sources.map((s, si) => (
                      <a
                        key={si}
                        href={s.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[10px] font-medium text-indigo-300 hover:text-indigo-200 bg-white/[0.06] px-2 py-0.5 rounded-full border border-white/10"
                      >
                        <span className="truncate max-w-[140px]">{s.title}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-2 text-xs text-slate-300 px-1 py-1">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
              <span>PC Buddy is checking your exact build...</span>
            </div>
          )}
        </div>
      )}

      {/* Sleek Bottom Input Bar with Copy + Send Icons */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="flex items-center gap-2 rounded-xl bg-white/[0.05] border border-white/[0.10] focus-within:border-indigo-400/50 focus-within:bg-white/[0.07] px-3 py-1.5 transition"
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
          className="flex-1 min-w-0 bg-transparent py-1.5 text-xs sm:text-sm text-white placeholder:text-slate-400 truncate focus:outline-none"
        />
        <button
          type="button"
          onClick={handleCopyLastReply}
          title="Copy last PC Buddy reply"
          aria-label="Copy last PC Buddy reply"
          className="p-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.12] border border-white/[0.10] text-slate-300 hover:text-white transition shrink-0 cursor-pointer"
        >
          {copied ? (
            <Check className="w-4 h-4 text-emerald-400" strokeWidth={2} />
          ) : (
            <Copy className="w-4 h-4" strokeWidth={2} />
          )}
        </button>
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Send message to PC Buddy"
          className="inline-flex items-center justify-center p-2 rounded-lg bg-indigo-500/30 hover:bg-indigo-500/45 border border-indigo-400/40 text-white transition shrink-0 cursor-pointer disabled:opacity-40"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} />
          ) : (
            <Send className="w-4 h-4" strokeWidth={2} />
          )}
        </button>
      </form>
    </section>
  );
};
