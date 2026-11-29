import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Loader2,
  RefreshCw,
  Scale,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { BuildVsPrebuiltAnalysis, GeneratedBuild, LanguageCode } from '../types/pc.ts';
import { buildBaselinePrebuiltComparison } from '../data/hardwareCatalog.ts';
import { formatINR } from '../data/i18n.ts';

interface BuildVsPrebuiltAnalyzerProps {
  build: GeneratedBuild;
  language: LanguageCode;
}

export const BuildVsPrebuiltAnalyzer: React.FC<BuildVsPrebuiltAnalyzerProps> = ({
  build,
  language,
}) => {
  const [priority, setPriority] = useState<'performance' | 'budget' | 'ease_of_use'>('performance');
  const [liveAnalysis, setLiveAnalysis] = useState<BuildVsPrebuiltAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const baseline = useMemo(
    () => buildBaselinePrebuiltComparison(build, priority),
    [build, priority]
  );

  const analysis = liveAnalysis || baseline;

  const runLiveResearch = async (nextPriority = priority) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/build-vs-prebuilt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          build,
          priority: nextPriority,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not fetch live Indian pre-built comparison.');
      }
      setLiveAnalysis(data.analysis);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      setError(msg || 'Live research failed — showing baseline reference comparison.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Priority Controls + Live Research Trigger */}
      <section className="cosmic-glass rounded-2xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
              <Scale className="w-4 h-4" /> Build vs. Pre-Built Cost-Benefit Analyzer
            </div>
            <h2 className="font-display font-bold text-lg text-white mt-0.5">
              Custom Rig ({formatINR(build.totalOnlinePrice)}) vs. Indian Market Pre-Built Desktops
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">{analysis.dataStatusLabel}</p>
          </div>

          <button
            type="button"
            onClick={() => runLiveResearch(priority)}
            disabled={loading}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-500/30 hover:bg-indigo-500/45 border border-indigo-400/45 text-white text-xs font-semibold transition whitespace-nowrap shrink-0 disabled:opacity-60 cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            <span>{loading ? 'Researching Indian Listings...' : 'Run Live Web Research'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-400 mr-1">Your Top Priority:</span>
          {[
            { id: 'performance', label: 'Max Performance & Quality' },
            { id: 'budget', label: 'Tightest Budget / Value' },
            { id: 'ease_of_use', label: 'Ease of Use / Plug & Play' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setPriority(opt.id as typeof priority);
                setLiveAnalysis(null);
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                priority === opt.id
                  ? 'bg-indigo-500/25 text-white border-indigo-400/50'
                  : 'bg-white/[0.05] text-slate-300 border-white/[0.10] hover:bg-white/[0.11] hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="rounded-xl bg-amber-950/50 border border-amber-400/35 px-3.5 py-2.5 text-xs text-amber-200">
            {error}
          </div>
        )}
      </section>

      {/* PC Buddy Recommendation Verdict */}
      <section className="rounded-2xl bg-indigo-500/15 backdrop-blur-xl border border-indigo-400/35 p-5 space-y-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/25 border border-indigo-400/40 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-indigo-200" />
          </div>
          <div className="space-y-1">
            <div className="text-xs font-bold text-indigo-200">
              PC Buddy Verdict ({analysis.recommendation.priorityMatch})
            </div>
            <h3 className="font-display font-bold text-base sm:text-lg text-white">
              {analysis.recommendation.headline}
            </h3>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              {analysis.recommendation.buddyVerdict}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-1">
          <div className="rounded-xl bg-black/25 border border-white/[0.09] p-3.5">
            <div className="font-semibold text-[#34D399] mb-1">When Custom Parts Win</div>
            <p className="text-slate-300 leading-relaxed">{analysis.recommendation.whenToPickCustom}</p>
          </div>
          <div className="rounded-xl bg-black/25 border border-white/[0.09] p-3.5">
            <div className="font-semibold text-indigo-300 mb-1">When a Pre-Built Makes Sense</div>
            <p className="text-slate-300 leading-relaxed">{analysis.recommendation.whenToPickPrebuilt}</p>
          </div>
        </div>
      </section>

      {/* Side-by-Side Comparison Table */}
      <section className="cosmic-glass rounded-2xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-white/[0.08] font-display font-bold text-sm text-white">
          Side-by-Side Cost, Quality &amp; Longevity Comparison
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/[0.04] text-slate-400 border-b border-white/[0.08]">
              <tr>
                <th className="px-4 py-3 font-semibold">Factor</th>
                <th className="px-4 py-3 font-semibold">Your Custom Build</th>
                <th className="px-4 py-3 font-semibold">Pre-Built Market Avg.</th>
                <th className="px-4 py-3 font-semibold">Advantage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.07]">
              {analysis.comparisonRows.map((row, idx) => (
                <tr key={idx} className="hover:bg-white/[0.03]">
                  <td className="px-4 py-3 font-semibold text-white">{row.dimension}</td>
                  <td className="px-4 py-3 text-slate-300">{row.customBuild}</td>
                  <td className="px-4 py-3 text-slate-400">{row.prebuiltAverage}</td>
                  <td className="px-4 py-3 font-semibold whitespace-nowrap">
                    {row.winner === 'custom' ? (
                      <span className="text-[#34D399]">Custom Build</span>
                    ) : row.winner === 'prebuilt' ? (
                      <span className="text-indigo-300">Pre-Built</span>
                    ) : (
                      <span className="text-slate-400">Balanced</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Pre-built Candidate Audit Cards */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {analysis.prebuilts.map((pb, idx) => (
          <div key={idx} className="cosmic-glass rounded-2xl p-4 space-y-3">
            <div>
              <div className="text-[11px] font-medium text-slate-400">
                {pb.brand} · {pb.retailer}
              </div>
              <h4 className="font-semibold text-sm text-white mt-0.5">{pb.name}</h4>
              <div className="font-display font-extrabold text-xl text-white font-mono-num mt-1">
                {formatINR(pb.priceInr)}
              </div>
            </div>

            <div className="text-xs text-slate-300 space-y-1 bg-black/25 rounded-xl p-3 border border-white/[0.08]">
              <div><strong className="text-white">CPU:</strong> {pb.cpu}</div>
              <div><strong className="text-white">GPU:</strong> {pb.gpu}</div>
              <div><strong className="text-white">RAM:</strong> {pb.ram}</div>
              <div><strong className="text-white">SSD:</strong> {pb.storage}</div>
              <div><strong className="text-white">PSU Audit:</strong> {pb.psuQuality}</div>
              <div><strong className="text-white">Board Audit:</strong> {pb.motherboardQuality}</div>
              <div><strong className="text-white">Warranty:</strong> {pb.warrantyNotes}</div>
            </div>

            <div className="space-y-1.5 text-[11px]">
              {pb.pros.slice(0, 2).map((pro, i) => (
                <div key={i} className="flex items-start gap-1.5 text-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#34D399] shrink-0 mt-0.5" />
                  <span>{pro}</span>
                </div>
              ))}
              {pb.cons.slice(0, 2).map((con, i) => (
                <div key={i} className="flex items-start gap-1.5 text-rose-200">
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                  <span>{con}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>

      {analysis.groundingSources.length > 0 && (
        <div className="cosmic-glass rounded-xl p-4 space-y-2">
          <div className="text-xs font-semibold text-white">Live Web Grounding Sources</div>
          <div className="flex flex-wrap gap-2">
            {analysis.groundingSources.map((src, i) => (
              <a
                key={i}
                href={src.uri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/[0.12] text-xs text-indigo-300 hover:text-white"
              >
                <span className="truncate max-w-[200px]">{src.title}</span>
                <ExternalLink className="w-3 h-3 shrink-0" />
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
