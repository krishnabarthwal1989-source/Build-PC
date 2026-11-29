import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Globe,
  HelpCircle,
  Loader2,
  ShieldCheck,
  Store,
} from 'lucide-react';
import { LanguageCode } from '../types/pc.ts';
import { SUPPORTED_LANGUAGES } from '../data/i18n.ts';
import { PARTNER_AGREEMENT_COPY } from '../data/partnerAgreementI18n.ts';
import { useAuth } from '../context/AuthContext.tsx';

interface PartnerStoreRecord {
  id: number;
  shopLegalName: string;
  ownerName: string;
  cityStatePin: string;
  gstinOrLicense: string;
  languageSelected: string;
  shopDetailsHash: string;
  acceptedAt: string;
  strikesCount: number;
  status: string;
}

interface PassResult {
  passNumber: number;
  name: string;
  status: 'clear' | 'concern' | 'uncertain';
  finding: string;
}

interface PartnerStoreTrustHubProps {
  defaultLanguage: LanguageCode;
  activeBuildSummary: string;
}

export const PartnerStoreTrustHub: React.FC<PartnerStoreTrustHubProps> = ({
  defaultLanguage,
  activeBuildSummary,
}) => {
  const { getAuthHeaders } = useAuth();
  const [formLang, setFormLang] = useState<LanguageCode>(defaultLanguage);
  const copy = PARTNER_AGREEMENT_COPY[formLang] || PARTNER_AGREEMENT_COPY.hinglish;

  // Partner onboarding form state
  const [shopLegalName, setShopLegalName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [fullAddress, setFullAddress] = useState('');
  const [cityStatePin, setCityStatePin] = useState('');
  const [phoneWhatsapp, setPhoneWhatsapp] = useState('');
  const [gstinOrLicense, setGstinOrLicense] = useState('');
  const [checkedClauses, setCheckedClauses] = useState<Record<string, boolean>>({});
  const [submittingStore, setSubmittingStore] = useState(false);
  const [storeResult, setStoreResult] = useState<{ ok: boolean; text: string; hash?: string } | null>(null);

  // Registered active stores (silently delisted stores are NEVER exposed)
  const [activeStores, setActiveStores] = useState<PartnerStoreRecord[]>([]);

  // 10-Pass Careful Verification Console state
  const [selectedStoreId, setSelectedStoreId] = useState<string>('');
  const [verifyShopName, setVerifyShopName] = useState('');
  const [verifyCityArea, setVerifyCityArea] = useState('');
  const [submissionType, setSubmissionType] = useState<'7_photo_check' | 'buyer_dispute'>('7_photo_check');
  const [buyerRequestedDowngrade, setBuyerRequestedDowngrade] = useState(false);
  const [evidenceNotes, setEvidenceNotes] = useState('');
  const [photos, setPhotos] = useState<Array<{ name: string; base64: string; mimeType: string }>>([]);
  const [auditing, setAuditing] = useState(false);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [auditOutput, setAuditOutput] = useState<{
    decision: string;
    statusBadgeLabel: string;
    finalExplanation: string;
    passes: PassResult[];
  } | null>(null);

  const loadStores = async () => {
    try {
      const res = await fetch('/api/partner-stores');
      if (res.ok) {
        const data = await res.json();
        setActiveStores(data.stores || []);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadStores();
  }, []);

  const all5Checked = copy.clauses.every((c) => Boolean(checkedClauses[c.id]));
  const allDetailsFilled =
    shopLegalName.trim() &&
    ownerName.trim() &&
    fullAddress.trim() &&
    cityStatePin.trim() &&
    phoneWhatsapp.trim() &&
    gstinOrLicense.trim();

  const handleSubmitPartnerAgreement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!all5Checked || !allDetailsFilled) return;
    setSubmittingStore(true);
    setStoreResult(null);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch('/api/partner-stores', {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shopLegalName,
          ownerName,
          fullAddress,
          cityStatePin,
          phoneWhatsapp,
          gstinOrLicense,
          languageSelected: formLang,
          all5ClausesChecked: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not submit store agreement.');
      setStoreResult({
        ok: true,
        text: data.message || 'Store Partner Agreement recorded cleanly.',
        hash: data.store?.shopDetailsHash,
      });
      setShopLegalName('');
      setOwnerName('');
      setFullAddress('');
      setCityStatePin('');
      setPhoneWhatsapp('');
      setGstinOrLicense('');
      setCheckedClauses({});
      loadStores();
    } catch (err: any) {
      setStoreResult({ ok: false, text: err.message || 'Submission failed.' });
    } finally {
      setSubmittingStore(false);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 7);
    Promise.all(
      files.map(
        (file) =>
          new Promise<{ name: string; base64: string; mimeType: string }>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => {
              const raw = String(reader.result || '');
              resolve({
                name: file.name,
                base64: raw.includes(',') ? raw.split(',')[1] : raw,
                mimeType: file.type || 'image/jpeg',
              });
            };
            reader.readAsDataURL(file);
          })
      )
    ).then((loaded) => setPhotos(loaded));
  };

  const handleRunTenPassAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    const chosenStore = activeStores.find((s) => String(s.id) === selectedStoreId);
    const resolvedName = chosenStore?.shopLegalName || verifyShopName.trim();
    const resolvedCity = chosenStore?.cityStatePin || verifyCityArea.trim();
    if (!resolvedName || !evidenceNotes.trim()) {
      setAuditError('Please provide the shop name and evidence/photo notes.');
      return;
    }

    setAuditing(true);
    setAuditError(null);
    try {
      const res = await fetch('/api/partner-stores/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          partnerStoreId: chosenStore?.id || null,
          shopName: resolvedName,
          cityArea: resolvedCity || 'User Provided',
          submissionType,
          buyerRequestedDowngrade,
          agreedBuildSummary: activeBuildSummary,
          evidenceNotes,
          photos: photos.map((p) => ({ base64: p.base64, mimeType: p.mimeType })),
          language: formLang,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Verification failed.');
      setAuditOutput({
        decision: data.decision,
        statusBadgeLabel: data.statusBadgeLabel,
        finalExplanation: data.finalExplanation,
        passes: data.passes || [],
      });
      loadStores();
    } catch (err: any) {
      setAuditError(err.message || '10-Pass verification failed.');
    } finally {
      setAuditing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* PART 1: Multi-Language Store Partner Onboarding & Honesty Agreement Form */}
      <section className="rounded-2xl bg-white border border-gray-200 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-sky-700 flex items-center gap-1.5">
              <Store className="w-4 h-4" /> Store Partner Onboarding (₹99/month Listing)
            </div>
            <h3 className="font-display font-bold text-lg text-gray-900 mt-0.5">
              {copy.formTitle}
            </h3>
            <p className="text-xs text-gray-600 mt-0.5">{copy.formSubtitle}</p>
          </div>

          <label className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 text-xs font-semibold text-gray-800 shrink-0">
            <Globe className="w-3.5 h-3.5 text-sky-600" />
            <select
              value={formLang}
              onChange={(e) => setFormLang(e.target.value as LanguageCode)}
              className="bg-transparent focus:outline-none cursor-pointer"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label} ({l.nativeLabel})
                </option>
              ))}
            </select>
          </label>
        </div>

        <form onSubmit={handleSubmitPartnerAgreement} className="space-y-4">
          {/* Required Shop Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Shop Legal Name *</label>
              <input
                type="text"
                required
                value={shopLegalName}
                onChange={(e) => setShopLegalName(e.target.value)}
                placeholder="Registered Business / Shop Name"
                className="w-full rounded-xl border border-gray-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Owner Name *</label>
              <input
                type="text"
                required
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="Full Name of Proprietor / Partner"
                className="w-full rounded-xl border border-gray-300 px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-gray-700 block mb-1">Full Shop Address *</label>
              <input
                type="text"
                required
                value={fullAddress}
                onChange={(e) => setFullAddress(e.target.value)}
                placeholder="Shop No., Floor, Building, Street / Market Name"
                className="w-full rounded-xl border border-gray-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">City, State & 6-Digit PIN Code *</label>
              <input
                type="text"
                required
                value={cityStatePin}
                onChange={(e) => setCityStatePin(e.target.value)}
                placeholder="Enter City, State, PIN"
                className="w-full rounded-xl border border-gray-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Working Phone / WhatsApp *</label>
              <input
                type="text"
                required
                value={phoneWhatsapp}
                onChange={(e) => setPhoneWhatsapp(e.target.value)}
                placeholder="+91 10-digit store number"
                className="w-full rounded-xl border border-gray-300 px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-gray-700 block mb-1">GSTIN or Shop Establishment License Number *</label>
              <input
                type="text"
                required
                value={gstinOrLicense}
                onChange={(e) => setGstinOrLicense(e.target.value)}
                placeholder="15-character GSTIN or municipal license number"
                className="w-full rounded-xl border border-gray-300 px-3 py-2 text-xs font-mono"
              />
            </div>
          </div>

          {/* 5 Mandatory Plain-Language Clauses */}
          <div className="space-y-2.5 pt-2">
            {copy.clauses.map((clause) => {
              const checked = Boolean(checkedClauses[clause.id]);
              return (
                <label
                  key={clause.id}
                  className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition ${
                    checked ? 'border-emerald-300 bg-emerald-50/40' : 'border-gray-200 bg-gray-50/50 hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) =>
                      setCheckedClauses((prev) => ({ ...prev, [clause.id]: e.target.checked }))
                    }
                    className="mt-1 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <div className="space-y-1 text-xs">
                    <div className="font-bold text-gray-900">{clause.title}</div>
                    <p className="text-gray-700 leading-relaxed">{clause.text}</p>
                    <div className="text-[11px] font-semibold text-sky-700">
                      {checked ? `✓ ${copy.agreeLabel}` : copy.agreeLabel}
                    </div>
                  </div>
                </label>
              );
            })}
          </div>

          <p className="text-[11px] text-gray-500">{copy.feeNote}</p>

          {storeResult && (
            <div
              className={`rounded-xl px-4 py-3 text-xs border ${
                storeResult.ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              <div className="font-semibold">{storeResult.text}</div>
              {storeResult.hash && (
                <div className="font-mono text-[10px] mt-1 break-all">
                  Tamper-Proof SHA-256 Acceptance Hash: {storeResult.hash}
                </div>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={!all5Checked || !allDetailsFilled || submittingStore}
            className="w-full sm:w-auto px-5 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition disabled:opacity-45 disabled:cursor-not-allowed"
          >
            {submittingStore ? 'Recording Timestamped Agreement...' : copy.submitLabel}
          </button>
        </form>
      </section>

      {/* PART 2: 10-Pass Careful Sequential AI Verification & 3-Strike Ladder (Silent Delisting Only) */}
      <section className="rounded-2xl bg-white border border-gray-200 p-5 sm:p-6 space-y-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-sky-700 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" /> 10-Pass Careful AI Verification & 3-Strike Ladder
          </div>
          <h3 className="font-display font-bold text-lg text-gray-900 mt-0.5">
            7-Photo Pre-Delivery Check & Fair Dispute Review (Silent Delisting Only)
          </h3>
          <p className="text-xs text-gray-600 mt-1 leading-relaxed">
            Every 7-photo check or dispute runs through 10 structured passes (including Buyer Budget Exception, Benefit-of-the-Doubt, and False-Positive Guard). Uncertain proof stays <strong>Pending Clear Proof — No Strike Applied Yet</strong>. Only after 3 verified warnings is a store silently hidden from recommendations—we never publish public shaming lists.
          </p>
        </div>

        <form onSubmit={handleRunTenPassAudit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {activeStores.length > 0 && (
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-gray-700 block mb-1">
                  Select Registered Partner Store (Optional)
                </label>
                <select
                  value={selectedStoreId}
                  onChange={(e) => setSelectedStoreId(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="">-- Or enter store name manually below --</option>
                  {activeStores.map((s) => (
                    <option key={s.id} value={String(s.id)}>
                      {s.shopLegalName} ({s.cityStatePin}) · Prior Warnings: {s.strikesCount}/3
                    </option>
                  ))}
                </select>
              </div>
            )}

            {!selectedStoreId && (
              <>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">Store Name *</label>
                  <input
                    type="text"
                    value={verifyShopName}
                    onChange={(e) => setVerifyShopName(e.target.value)}
                    placeholder="Enter shop name"
                    className="w-full rounded-xl border border-gray-300 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">City / Area</label>
                  <input
                    type="text"
                    value={verifyCityArea}
                    onChange={(e) => setVerifyCityArea(e.target.value)}
                    placeholder="Enter city / area"
                    className="w-full rounded-xl border border-gray-300 px-3 py-2 text-xs"
                  />
                </div>
              </>
            )}

            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">Verification Type</label>
              <select
                value={submissionType}
                onChange={(e) => setSubmissionType(e.target.value as '7_photo_check' | 'buyer_dispute')}
                className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs"
              >
                <option value="7_photo_check">7-Photo Pre-Delivery Verification</option>
                <option value="buyer_dispute">Buyer / Store Compliance Review</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">
                Upload Up to 7 Proof Photos (Optional)
              </label>
              <label className="flex items-center gap-2 rounded-xl border border-dashed border-gray-300 bg-gray-50 px-3 py-2 text-xs text-gray-700 cursor-pointer hover:bg-gray-100">
                <Camera className="w-4 h-4 text-sky-600 shrink-0" />
                <span className="truncate">
                  {photos.length > 0 ? `${photos.length} photo(s) attached` : 'Boxes, Serials, Wiring, GPU Cable, BIOS'}
                </span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <label className="flex items-start gap-2.5 rounded-xl bg-sky-50/70 border border-sky-200 p-3 cursor-pointer text-xs">
            <input
              type="checkbox"
              checked={buyerRequestedDowngrade}
              onChange={(e) => setBuyerRequestedDowngrade(e.target.checked)}
              className="mt-0.5 rounded border-gray-300 text-sky-600"
            />
            <div>
              <span className="font-bold text-sky-950">Tag: &ldquo;Buyer Requested Lower-Cost Alternative&rdquo;</span>
              <p className="text-sky-800 text-[11px] mt-0.5">
                Tick this if the buyer explicitly requested a lower-cost swap due to budget so honest shops are never penalized unfairly.
              </p>
            </div>
          </label>

          <div>
            <label className="text-xs font-semibold text-gray-700 block mb-1">
              Invoice Notes, Chat Context & Visible Part Details *
            </label>
            <textarea
              rows={3}
              value={evidenceNotes}
              onChange={(e) => setEvidenceNotes(e.target.value)}
              placeholder="Describe the 7 photos (sealed boxes, serials, internal cables, BIOS screen) or paste invoice/chat notes..."
              className="w-full rounded-xl border border-gray-300 p-3 text-xs"
            />
          </div>

          {auditError && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-xs text-rose-800">
              {auditError}
            </div>
          )}

          <button
            type="submit"
            disabled={auditing}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold transition disabled:opacity-60"
          >
            {auditing ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
            <span>{auditing ? 'Running 10-Pass Careful Analysis...' : 'Run 10-Pass Careful AI Audit'}</span>
          </button>
        </form>

        {/* 10-Pass Results */}
        {auditOutput && (
          <div className="pt-3 border-t border-gray-100 space-y-3">
            <div className="rounded-xl bg-gray-50 border border-gray-200 p-4 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                  10-Pass Verification Outcome
                </span>
                <span
                  className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                    auditOutput.decision === 'PASS'
                      ? 'bg-emerald-100 text-emerald-900'
                      : auditOutput.decision === 'NEEDS_MORE_PROOF'
                      ? 'bg-sky-100 text-sky-900'
                      : 'bg-amber-100 text-amber-950'
                  }`}
                >
                  {auditOutput.statusBadgeLabel}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-gray-800 leading-relaxed">
                {auditOutput.finalExplanation}
              </p>
            </div>

            {auditOutput.passes.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {auditOutput.passes.map((p) => (
                  <div
                    key={p.passNumber}
                    className="rounded-xl border border-gray-200 p-3 text-xs space-y-1 bg-white"
                  >
                    <div className="flex items-center justify-between gap-2 font-semibold text-gray-900">
                      <span>
                        Pass {p.passNumber} — {p.name}
                      </span>
                      {p.status === 'clear' ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      ) : p.status === 'uncertain' ? (
                        <HelpCircle className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      )}
                    </div>
                    <p className="text-gray-600 leading-relaxed">{p.finding}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
