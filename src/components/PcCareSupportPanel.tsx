import React, { useState } from 'react';
import {
  Bot,
  CheckCircle2,
  ExternalLink,
  Headphones,
  HelpCircle,
  Loader2,
  PhoneCall,
  Send,
  ShieldAlert,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { LanguageCode } from '../types/pc.ts';

interface PcCareSupportPanelProps {
  language: LanguageCode;
  onJumpToStoreAudit?: () => void;
}

type SelfServeCategory =
  | 'Price Mismatch'
  | 'Spec Question'
  | 'Wishlist / Save Issue'
  | 'Alerts'
  | 'Shop Verification';

interface SelfServeResolution {
  category: SelfServeCategory;
  summary: string;
  checklist: string[];
  selfFixSteps: string[];
}

const SELF_SERVE_CATEGORIES: SelfServeCategory[] = [
  'Price Mismatch',
  'Spec Question',
  'Wishlist / Save Issue',
  'Alerts',
  'Shop Verification',
];

const SELF_SERVE_CARDS = [
  {
    q: 'How do I recover my saved wishlist or price alerts?',
    a: 'Sign in with the exact same Google account, email, or mobile number you used earlier. Your saved builds and active target-price alerts are backed up in the database and mirrored in your browser storage.',
  },
  {
    q: 'What is included Free Forever vs ₹99 Build Pass?',
    a: 'All core PC-building tools (18 use-cases, 16 controls, 10-part specs, swaps, Shopkeeper checklist, and Daily News Radar) are 100% free. The ₹99 one-time Build Pass unlocks Indian market negotiation cheat-sheets plus unlimited saved wishlists and price alerts.',
  },
  {
    q: 'Why does a local shop price differ from RigMitra estimates?',
    a: 'RigMitra shows approximate reference ranges based on distributor trends. Local prices fluctuate daily with stock, city logistics, and 18% GST billing—always compare 2–3 live quotes before paying.',
  },
  {
    q: 'Does RigMitra sell parts, assemble PCs, or hold payments?',
    a: 'No. RigMitra is strictly an informational hardware guide and zero-escrow platform. You always pay retailers or local stores directly against an official GST invoice.',
  },
];

function buildInstantFallbackResolution(
  category: SelfServeCategory,
  issueText: string,
  language: LanguageCode
): SelfServeResolution {
  const isEn = language === 'en';
  switch (category) {
    case 'Price Mismatch':
      return {
        category,
        summary: isEn
          ? `Instant check for your price mismatch ("${issueText.slice(0, 80)}"): RigMitra shows reference distributor ranges. Local & online store prices shift daily with stock and 18% GST.`
          : `Price mismatch ke liye instant self-fix ("${issueText.slice(0, 80)}"): RigMitra approximate reference range dikhata hai; online/local rates roz stock aur 18% GST ke hisaab se badalte hain.`,
        checklist: [
          'Verify whether the shop quote includes 18% GST or excludes GST.',
          'Match the exact SKU/model code (e.g., 12GB vs 8GB GPU or DDR5 vs DDR4 board).',
          'Compare at least 2 online Indian retailers + 2 local stores before paying.',
        ],
        selfFixSteps: [
          'Open Parts → tap "Specs, Power & Stores" on the part card to compare retailer ranges.',
          'Paste the shopkeeper quote into Slip & Care → "Quote Checker" for an instant line-by-line audit.',
          'Set a Target Price Alert on that part to track drops automatically.',
        ],
      };
    case 'Spec Question':
      return {
        category,
        summary: isEn
          ? `Instant compatibility & spec check for "${issueText.slice(0, 80)}": Always verify CPU socket, RAM generation (DDR4 vs DDR5), GPU length vs cabinet clearance, and PSU wattage headroom.`
          : `Spec question ke liye instant guidance ("${issueText.slice(0, 80)}"): CPU socket, RAM type (DDR4/DDR5), cabinet GPU length clearance aur PSU wattage headroom zaroor verify karein.`,
        checklist: [
          'Confirm motherboard socket matches CPU (AM5 = DDR5 only; AM4 = DDR4).',
          'Check cabinet max GPU length (mm) vs chosen GPU length (mm).',
          'Keep PSU continuous wattage at least 150W–250W above estimated peak draw.',
        ],
        selfFixSteps: [
          'Open Parts → tap "Swap" on any slot to view verified compatible alternatives.',
          'Use PC Buddy AI at the top of the Builder with the exact model number for deep advice.',
          'Cross-check official manufacturer spec sheets before final payment.',
        ],
      };
    case 'Wishlist / Save Issue':
      return {
        category,
        summary: isEn
          ? `Instant wishlist & account recovery for "${issueText.slice(0, 80)}": Saved builds sync automatically to your signed-in account.`
          : `Wishlist/save issue ke liye instant fix ("${issueText.slice(0, 80)}"): Saved builds aapke signed-in account se sync hote hain.`,
        checklist: [
          'Confirm you are signed in with the exact same Google/Email/Mobile account.',
          'Free accounts store 1 active saved build + full Shopkeeper Slip; ₹99 Build Pass unlocks unlimited builds.',
          'Do not clear site storage if relying on offline browser mirrors.',
        ],
        selfFixSteps: [
          'Tap the top-right Account button to verify your active sign-in email/mobile.',
          'Open Slip & Care → "Wishlists & Alerts" to load or manage your saved build.',
          'Use "Copy for WhatsApp" or "Print / Save PDF Sheet" on the Shopkeeper Slip for an offline backup.',
        ],
      };
    case 'Alerts':
      return {
        category,
        summary: isEn
          ? `Instant price-drop alert troubleshooting for "${issueText.slice(0, 80)}": Alerts trigger via the In-App Notification Bell and Browser Web Push.`
          : `Price-drop alerts ke liye instant self-fix ("${issueText.slice(0, 80)}"): Alerts In-App Notification Bell aur Browser Web Push par aate hain.`,
        checklist: [
          'Allow Browser Notifications for this site in browser site settings.',
          'Check the Bell icon in the top header to view active & triggered alerts.',
          'Free accounts include 1 preview alert; ₹99 Build Pass unlocks unlimited instant alerts.',
        ],
        selfFixSteps: [
          'Click the Bell icon in the top bar → tap "Enable Push" if prompted.',
          'Use "Test Drop Check" inside the Bell drawer to test instant alert delivery.',
          'Delete old alerts to free up your free preview slot, or unlock Build Pass for unlimited tracking.',
        ],
      };
    case 'Shop Verification':
    default:
      return {
        category,
        summary: isEn
          ? `Instant store & proof verification guide for "${issueText.slice(0, 80)}": Always verify factory seals, serial numbers on the 18% GST invoice, and live BIOS specs before paying.`
          : `Shop verification ke liye instant self-check ("${issueText.slice(0, 80)}"): Payment se pehle factory-sealed boxes, GST bill par serial numbers aur live BIOS screen zaroor verify karein.`,
        checklist: [
          'Inspect factory seals, serial numbers, internal wiring, GPU cables, rear ports & live BIOS.',
          'Ensure only official Windows trial media / genuine OS and official drivers are installed.',
          'Never pay cash without a GST invoice carrying individual hardware serial numbers.',
        ],
        selfFixSteps: [
          'Vote on the "Coming Soon: Verified Local PC Shops" tab to prioritize your city.',
          'For fraud or GST invoice refusal, contact National Consumer Helpline (1915) or Cyber Crime Portal (1930).',
          'Compare at least 2–3 written local store quotes using your 10-Part Shopkeeper Slip.',
        ],
      };
  }
}

export const PcCareSupportPanel: React.FC<PcCareSupportPanelProps> = ({
  language,
  onJumpToStoreAudit,
}) => {
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    {
      role: 'assistant',
      text:
        language === 'en'
          ? 'Hi! I am PC Care Support AI (100% automated self-serve helpdesk). Ask me about account sign-in, wishlist recovery, ₹99 Build Pass, spec checks, or buyer dispute resources.'
          : 'Hello! Main hoon PC Care Support AI (100% automated self-serve helpdesk). Login, wishlist recovery, ₹99 Build Pass alerts, price mismatch ya shop verification ke baare mein turant on-screen help lein!',
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);

  const [selectedCat, setSelectedCat] = useState<SelfServeCategory>('Price Mismatch');
  const [issueInput, setIssueInput] = useState('');
  const [solving, setSolving] = useState(false);
  const [instantResolution, setInstantResolution] = useState<SelfServeResolution | null>(null);
  const [aiNarrative, setAiNarrative] = useState<string | null>(null);

  const sendCareMessage = async (textOverride?: string) => {
    const query = (textOverride ?? chatInput).trim();
    if (!query || chatLoading) return;
    setChatInput('');
    const nextHistory = [...messages, { role: 'user' as const, text: query }];
    setMessages(nextHistory);
    setChatLoading(true);
    try {
      const res = await fetch('/api/ai/pc-care-support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          language,
          history: nextHistory.slice(-6),
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: data.reply || data.error || 'Could not reach PC Care AI right now.',
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'Temporary connection issue. Use the Instant Self-Serve AI Troubleshooter below for immediate on-screen self-fix steps.',
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleInstantTroubleshoot = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = issueInput.trim();
    if (!cleaned || solving) return;
    setSolving(true);
    setAiNarrative(null);

    const structuredFallback = buildInstantFallbackResolution(selectedCat, cleaned, language);
    setInstantResolution(structuredFallback);

    try {
      const res = await fetch('/api/ai/pc-care-support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `[Self-Serve Troubleshooter | Category: ${selectedCat}] User issue: ${cleaned}. Provide a short, direct, self-serve on-screen answer and 3 actionable steps the user can do right now. Do NOT mention submitting tickets or waiting for human support.`,
          language,
          history: [],
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.reply) {
          setAiNarrative(data.reply);
        }
      }
    } catch {
      // Structured instant resolution already rendered
    } finally {
      setSolving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Zero-Human-Inbox Notice */}
      <div className="rounded-2xl bg-emerald-500/10 backdrop-blur-xl border border-emerald-400/30 px-4 py-3 flex items-center gap-3">
        <Bot className="w-5 h-5 text-[#34D399] shrink-0" />
        <p className="text-xs sm:text-sm font-medium text-emerald-100">
          No human support inbox — PC Care AI handles everything automatically on screen.
        </p>
      </div>

      {/* Instant On-Screen Self-Serve AI Troubleshooter */}
      <section className="cosmic-glass rounded-2xl p-5 space-y-4">
        <div className="space-y-1">
          <h3 className="font-display font-bold text-base sm:text-lg text-white flex items-center gap-2">
            <Wrench className="w-4 h-4 text-indigo-300" />
            <span>Instant On-Screen Self-Serve AI Troubleshooter</span>
          </h3>
          <p className="text-xs text-slate-400">
            Pick a category and describe your issue — PC Care AI immediately generates an on-screen answer, verification checklist, and self-fix steps.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {SELF_SERVE_CATEGORIES.map((cat) => {
            const active = selectedCat === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                  active
                    ? 'bg-indigo-500/25 text-white border-indigo-400/50'
                    : 'bg-white/[0.05] text-slate-300 border-white/[0.10] hover:bg-white/[0.11] hover:text-white'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleInstantTroubleshoot} className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-slate-200 block mb-1.5">
              Describe Your Issue ({selectedCat})
            </label>
            <textarea
              rows={3}
              required
              value={issueInput}
              onChange={(e) => setIssueInput(e.target.value)}
              placeholder={`Example: ${
                selectedCat === 'Price Mismatch'
                  ? 'Local shop quoted ₹34,000 for RTX 4060 while reference shows ₹28,900...'
                  : selectedCat === 'Spec Question'
                  ? 'Will RTX 4070 Super fit in DeepCool Matrexx 40 with a 650W PSU?'
                  : selectedCat === 'Wishlist / Save Issue'
                  ? 'My saved build is not showing after switching browsers...'
                  : selectedCat === 'Alerts'
                  ? 'How do I receive instant push alerts when GPU drops below ₹38,000?'
                  : 'Shopkeeper wants to swap my MSI PSU with another brand...'
              }`}
              className="w-full rounded-xl border border-white/[0.12] bg-white/[0.06] p-3 text-xs text-white placeholder:text-slate-400 focus:border-indigo-400/60 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-[#34D399]">
              100% instant on-screen resolution · Zero waiting
            </span>
            <button
              type="submit"
              disabled={solving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-500/30 hover:bg-indigo-500/45 text-white border border-indigo-400/45 text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
            >
              {solving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{solving ? 'Generating Instant Fix...' : 'Get Instant Self-Fix Steps'}</span>
            </button>
          </div>
        </form>

        {instantResolution && (
          <div className="rounded-2xl bg-indigo-500/15 border border-indigo-400/35 p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-bold uppercase tracking-wider text-indigo-200 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#34D399]" />
                <span>PC Care AI Instant Self-Fix · {instantResolution.category}</span>
              </div>
              {solving && (
                <span className="text-[11px] font-medium text-indigo-200 inline-flex items-center gap-1">
                  <Loader2 className="w-3 h-3 animate-spin" /> Enhancing with live AI...
                </span>
              )}
            </div>

            <div className="rounded-xl bg-black/25 border border-white/[0.08] p-3.5 text-xs text-slate-100 leading-relaxed whitespace-pre-wrap">
              {aiNarrative || instantResolution.summary}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-white/[0.04] border border-white/[0.08] p-3.5 space-y-1.5">
                <div className="font-semibold text-white">Quick Verification Checklist</div>
                <ul className="space-y-1.5 text-slate-300">
                  {instantResolution.checklist.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl bg-white/[0.04] border border-white/[0.08] p-3.5 space-y-1.5">
                <div className="font-semibold text-white">Self-Fix Steps You Can Do Right Now</div>
                <ol className="space-y-1.5 text-slate-300 list-decimal pl-4">
                  {instantResolution.selfFixSteps.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Automated 24/7 PC Care Support AI Chat + Self-Serve FAQ Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 cosmic-glass rounded-2xl flex flex-col h-[440px] overflow-hidden">
          <div className="px-4 py-3.5 border-b border-white/[0.08] bg-white/[0.03] flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-[#34D399]">
              <Headphones className="w-4 h-4" />
            </div>
            <div>
              <div className="font-display font-bold text-sm text-white">
                PC Care Support AI (Live Self-Serve Chat)
              </div>
              <div className="text-[11px] text-slate-400">
                Instant 24/7 automated answers · Account, Build Pass &amp; troubleshooting
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-indigo-500/30 border border-indigo-400/40 text-white font-medium'
                      : 'bg-white/[0.06] border border-white/[0.10] text-slate-100'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="flex items-center gap-1.5 text-xs text-slate-300">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" /> PC Care AI is replying...
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendCareMessage();
            }}
            className="p-3 border-t border-white/[0.08] bg-black/25 flex gap-2"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask about sign-in, Build Pass, wishlist, or compatibility..."
              className="flex-1 min-w-0 rounded-xl border border-white/[0.12] bg-white/[0.06] px-3 py-2 text-xs text-white placeholder:text-slate-400 truncate focus:border-indigo-400/60 focus:outline-none"
            />
            <button
              type="submit"
              disabled={chatLoading}
              className="px-3.5 py-2 rounded-xl bg-indigo-500/30 hover:bg-indigo-500/45 border border-indigo-400/45 text-white text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-50 shrink-0 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" /> Send
            </button>
          </form>
        </section>

        {/* Self-Serve FAQ Cards */}
        <section className="lg:col-span-5 space-y-2.5">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5 px-1">
            <HelpCircle className="w-3.5 h-3.5 text-indigo-300" /> Instant Self-Serve Answers
          </div>
          {SELF_SERVE_CARDS.map((card, i) => (
            <div key={i} className="cosmic-glass rounded-xl p-3.5 space-y-1.5">
              <button
                type="button"
                onClick={() => sendCareMessage(card.q)}
                className="text-left font-semibold text-xs text-white hover:text-indigo-300 underline-offset-2 hover:underline cursor-pointer"
              >
                {card.q}
              </button>
              <p className="text-[11px] text-slate-400 leading-relaxed">{card.a}</p>
            </div>
          ))}
        </section>
      </div>

      {/* Official Indian Buyer Protection & Consumer Help Resource Card */}
      <section className="cosmic-glass rounded-2xl p-5 space-y-3">
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-indigo-300 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="font-display font-bold text-base text-white">
              Official Indian Consumer Help &amp; Dispute Resources
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              RigMitra does not process or hold PC purchase payments. If any independent seller refuses a proper 18% GST invoice, swaps components without written consent, or commits payment fraud, use India’s official government helplines directly:
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl bg-white/[0.04] border border-white/[0.09] p-3.5 space-y-1">
            <div className="font-semibold text-white flex items-center gap-1.5">
              <PhoneCall className="w-3.5 h-3.5 text-indigo-300" /> National Consumer Helpline (NCH)
            </div>
            <div className="text-slate-200 font-mono-num font-bold">Toll-Free: 1915</div>
            <a
              href="https://consumerhelpline.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-indigo-300 font-semibold hover:text-white"
            >
              consumerhelpline.gov.in <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="rounded-xl bg-white/[0.04] border border-white/[0.09] p-3.5 space-y-1">
            <div className="font-semibold text-white flex items-center gap-1.5">
              <PhoneCall className="w-3.5 h-3.5 text-rose-400" /> National Cyber Crime Portal
            </div>
            <div className="text-slate-200 font-mono-num font-bold">Helpline: 1930</div>
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-indigo-300 font-semibold hover:text-white"
            >
              cybercrime.gov.in <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {onJumpToStoreAudit && (
          <div className="pt-1">
            <button
              type="button"
              onClick={onJumpToStoreAudit}
              className="px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] text-xs font-semibold text-slate-200 transition cursor-pointer"
            >
              View Coming Soon: Verified Local PC Shops →
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
