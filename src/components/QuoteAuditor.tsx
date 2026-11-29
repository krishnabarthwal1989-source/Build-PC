import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCopy,
  FileSearch,
  Loader2,
  Upload,
} from 'lucide-react';
import { LanguageCode, QuoteAuditResult } from '../types/pc.ts';
import { formatINR } from '../data/i18n.ts';
import { useAuth } from '../context/AuthContext.tsx';

interface QuoteAuditorProps {
  language: LanguageCode;
}

const SAMPLE_SHOP_QUOTE = `Local PC Store Quotation (18% GST Extra):
1. AMD Ryzen 5 7600 Processor - Rs. 21,800
2. MSI A620M Entry Motherboard - Rs. 9,500
3. 16GB Single Stick DDR5-4800 RAM - Rs. 6,200
4. RTX 4060 8GB Dual Fan - Rs. 33,500
5. Generic 650W Gaming SMPS Power Supply - Rs. 2,800
6. 1TB SATA SSD - Rs. 5,900
7. Glass Front RGB Cabinet - Rs. 4,900
Total Quoted: Rs. 84,600`;

export const QuoteAuditor: React.FC<QuoteAuditorProps> = ({ language }) => {
  const { getAuthHeaders } = useAuth();
  const [shopName, setShopName] = useState('');
  const [quoteText, setQuoteText] = useState('');
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<QuoteAuditResult | null>(null);
  const [copied, setCopied] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setMimeType(file.type);
    const reader = new FileReader();
    reader.onload = () => {
      const str = String(reader.result || '');
      const base64 = str.includes(',') ? str.split(',')[1] : str;
      setImageBase64(base64);
    };
    reader.readAsDataURL(file);
  };

  const runAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoteText.trim() && !imageBase64) {
      setError('Paste a shopkeeper quotation or upload a quote image/PDF first.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/ai/audit-quote', {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shopName: shopName.trim() || 'Local PC Store',
          quoteText: quoteText.trim(),
          imageBase64,
          mimeType,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not audit quotation.');
      setResult(data.audit);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      setError(msg || 'Quote audit failed.');
    } finally {
      setLoading(false);
    }
  };

  const copyScript = () => {
    if (!result?.negotiationScript) return;
    navigator.clipboard.writeText(result.negotiationScript);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-5">
      <div className="cosmic-glass rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
              <FileSearch className="w-5 h-5 text-indigo-300" />
              <span>Automated Shopkeeper Quote Checker</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Paste a local computer shop quotation or upload a photo/PDF. PC Buddy flags overpriced lines, generic PSUs, single-stick RAM, or mismatched boards.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setShopName('Local PC Store (Sample Quote)');
              setQuoteText(SAMPLE_SHOP_QUOTE);
            }}
            className="px-3 py-1.5 rounded-xl border border-indigo-400/35 bg-indigo-500/20 text-indigo-100 text-xs font-semibold hover:bg-indigo-500/35 whitespace-nowrap shrink-0 cursor-pointer transition"
          >
            Load Sample Quote
          </button>
        </div>

        <form onSubmit={runAudit} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Shop Name (Optional)
              </label>
              <input
                type="text"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="e.g. Your Local Computer Shop"
                className="w-full rounded-xl border border-white/[0.12] bg-white/[0.06] px-3.5 py-2 text-xs text-white placeholder:text-slate-400 focus:border-indigo-400/60 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Upload Quote Photo or PDF (Optional)
              </label>
              <label className="flex items-center gap-2 rounded-xl border border-dashed border-white/[0.18] bg-white/[0.04] px-3.5 py-2 text-xs text-slate-300 cursor-pointer hover:bg-white/[0.08] transition">
                <Upload className="w-4 h-4 text-indigo-300 shrink-0" />
                <span className="truncate">{fileName || 'Choose JPG / PNG / PDF quote'}</span>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Paste Quotation Text
            </label>
            <textarea
              rows={5}
              value={quoteText}
              onChange={(e) => setQuoteText(e.target.value)}
              placeholder="Paste component names and quoted ₹ prices here..."
              className="w-full rounded-xl border border-white/[0.12] bg-white/[0.06] p-3 text-xs text-white placeholder:text-slate-400 focus:border-indigo-400/60 focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-xl bg-rose-950/60 border border-rose-400/40 px-3.5 py-2 text-xs text-rose-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600/85 to-indigo-600/85 hover:from-blue-500/95 hover:to-indigo-500/95 border border-indigo-400/45 text-white text-xs font-semibold transition disabled:opacity-60 cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileSearch className="w-4 h-4" />}
            <span>{loading ? 'Auditing Quote Line-by-Line...' : 'Audit Quotation with PC Buddy'}</span>
          </button>
        </form>
      </div>

      {result && (
        <div className="cosmic-glass rounded-2xl p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-white/[0.04] border border-white/[0.09] p-3.5">
              <div className="text-[11px] text-slate-400 font-medium">Quoted Total</div>
              <div className="font-display font-extrabold text-xl font-mono-num text-white">
                {formatINR(result.quotedTotalInr)}
              </div>
            </div>
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/30 p-3.5">
              <div className="text-[11px] text-emerald-300 font-medium">Approx. Fair Reference</div>
              <div className="font-display font-extrabold text-xl font-mono-num text-[#34D399]">
                {formatINR(result.fairMarketTotalInr)}
              </div>
            </div>
            <div className="rounded-xl bg-amber-500/10 border border-amber-400/30 p-3.5">
              <div className="text-[11px] text-amber-300 font-medium">Estimated Margin Gap</div>
              <div className="font-display font-extrabold text-xl font-mono-num text-amber-200">
                {result.overchargeInr > 0 ? `+${formatINR(result.overchargeInr)}` : 'Fair Range'}
              </div>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-200 bg-indigo-500/15 border border-indigo-400/30 rounded-xl p-3.5 leading-relaxed">
            <strong className="text-white">PC Buddy Audit Summary: </strong>
            {result.buddySummary}
          </p>

          {Array.isArray(result.items) && result.items.length > 0 && (
            <div className="space-y-2">
              {result.items.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-white/[0.09] bg-white/[0.04] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="font-semibold text-white flex items-center gap-1.5">
                      {item.status === 'fair' ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399] shrink-0" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      )}
                      <span>{item.partName}</span>
                    </div>
                    <p className="text-slate-400">{item.buddyComment}</p>
                    {item.betterAlternative && (
                      <p className="text-indigo-300 font-medium">
                        Suggested Alternative: {item.betterAlternative}
                      </p>
                    )}
                  </div>
                  <div className="text-right font-mono-num shrink-0">
                    <div className="font-bold text-white">{formatINR(item.quotedPriceInr)}</div>
                    <div className="text-[11px] text-slate-400">
                      Ref: {formatINR(item.fairOfflinePriceInr || item.fairOnlinePriceInr)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {result.negotiationScript && (
            <div className="rounded-xl bg-black/35 border border-white/[0.10] text-white p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-300">Polite Shopkeeper Counter-Script</span>
                <button
                  type="button"
                  onClick={copyScript}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold cursor-pointer"
                >
                  <ClipboardCopy className="w-3.5 h-3.5" />
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{result.negotiationScript}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
