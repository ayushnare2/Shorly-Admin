import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PublicReviewFunnel } from './PublicReviewFunnel';
import {
  Star,
  Sparkles,
  Copy,
  ExternalLink,
  RefreshCw,
  Edit3,
  CheckCircle2,
  ShieldCheck,
  Globe,
  Languages,
  Link,
  Eye,
  Check,
} from 'lucide-react';

type ReviewStyle = 'Friendly' | 'Professional' | 'Detailed' | 'Short';

const mockReviewVariants: Record<ReviewStyle, string[]> = {
  Friendly: [
    'I had such a fantastic experience at {biz}! {staff} was super welcoming and helped me with {service}. The {highlight} made my day. Highly recommend stopping by!',
    'Absolutely love {biz}! You can tell they really care about their customers. {service} was top notch, especially {highlight}. Special shoutout to {staff} for the great service!',
    'Five stars for {biz}! Clean, friendly atmosphere and awesome {service}. {highlight} exceeded my expectations!',
  ],
  Professional: [
    'I am pleased to write a review for {biz}. The team delivered exceptional {service} with high attention to detail. I was particularly impressed by {highlight}. Thank you to {staff} for the seamless coordination.',
    'Highly professional standard of work at {biz}. Their execution of {service} was prompt, thorough, and courteous. Outstanding attention to {highlight}.',
    'Exceptional quality and reliability from {biz}. The staff, including {staff}, demonstrated total professionalism while handling {service}.',
  ],
  Detailed: [
    'Visited {biz} recently for {service} and was thoroughly impressed. From the moment I walked in, {staff} provided attentive guidance. The highlight of the visit was definitely {highlight}. Everything was organized, spotless, and reasonably priced. Will certainly be returning!',
    'If you are looking for top tier {service}, look no further than {biz}. The level of craft and care, specifically around {highlight}, sets them apart from competitors. Kudos to {staff} for making the process effortless.',
    'A comprehensive 5-star experience at {biz}. The staff took time to explain every detail of {service}, making sure {highlight} was executed to perfection.',
  ],
  Short: [
    'Great experience at {biz}! {service} was excellent and {highlight} was incredible. Thanks {staff}!',
    'Fast, friendly, and reliable {service} at {biz}. Loved {highlight}!',
    '5 stars for {biz}! Top quality {service} and great service from {staff}.',
  ],
};

export const ReviewFunnelPage: React.FC = () => {
  const { businesses, addToast } = useApp();

  const [selectedBizId, setSelectedBizId] = useState<string>(businesses[0]?.id || '');
  const [style, setStyle] = useState<ReviewStyle>('Friendly');
  const [serviceUsed, setServiceUsed] = useState('Artisan Coffee & Lunch');
  const [highlight, setHighlight] = useState('caramel latte and fast Wi-Fi');
  const [staffName, setStaffName] = useState('Marcus');
  const [language, setLanguage] = useState('English');

  const [generatedReview, setGeneratedReview] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isManualEdit, setIsManualEdit] = useState(false);
  const [variantIndex, setVariantIndex] = useState(0);

  // Preview Modal State
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const selectedBiz = businesses.find((b) => b.id === selectedBizId) || businesses[0];
  const funnelSlug = selectedBiz?.funnelSlug || selectedBiz?.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'demo';
  const publicFunnelUrl = `shorly.app/f/${funnelSlug}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(`https://${publicFunnelUrl}`);
    setCopiedLink(true);
    addToast('Funnel link copied!', 'success');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleOpenPreview = () => {
    // Update window hash or path to simulate real URL navigation, and open modal preview
    window.history.pushState({}, '', `/f/${funnelSlug}`);
    setIsPreviewOpen(true);
  };

  const handleClosePreview = () => {
    window.history.pushState({}, '', '/');
    setIsPreviewOpen(false);
  };

  const handleGenerate = (nextIndex?: number) => {
    setIsGenerating(true);
    const targetIndex = nextIndex !== undefined ? nextIndex : variantIndex;

    setTimeout(() => {
      const templates = mockReviewVariants[style];
      const template = templates[targetIndex % templates.length];

      const filled = template
        .replace(/{biz}/g, selectedBiz ? selectedBiz.name : 'this business')
        .replace(/{staff}/g, staffName || 'the staff')
        .replace(/{service}/g, serviceUsed || 'service')
        .replace(/{highlight}/g, highlight || 'the attention to detail');

      let prefixLanguage = '';
      if (language === 'Spanish') prefixLanguage = '[En español] ';
      if (language === 'French') prefixLanguage = '[En français] ';
      if (language === 'German') prefixLanguage = '[Auf Deutsch] ';

      setGeneratedReview(prefixLanguage + filled);
      setIsGenerating(false);
      setIsManualEdit(false);
      addToast('AI Review Drafted!', 'success');
    }, 900);
  };

  const handleRegenerate = () => {
    const nextIdx = (variantIndex + 1) % 3;
    setVariantIndex(nextIdx);
    handleGenerate(nextIdx);
  };

  const handleCopyAndOpenGoogle = () => {
    if (!generatedReview) {
      addToast('Please generate a review first.', 'warning');
      return;
    }

    navigator.clipboard.writeText(generatedReview);
    addToast('Review text copied to clipboard!', 'success');

    if (selectedBiz?.googleReviewLink) {
      window.open(selectedBiz.googleReviewLink, '_blank');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <h1 className="text-2xl font-bold text-[#202124] tracking-tight">AI Review Funnel Generator</h1>
        <p className="text-sm text-gray-500 mt-1">
          Manage public review generation links and simulate customer tap interactions.
        </p>
      </div>

      {/* Top Panel: Funnel Link Panel */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-50 text-[#1A73E8] rounded-lg">
              <Link className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#202124]">Public Review Funnel Link</h2>
              <p className="text-xs text-gray-500">
                Share this direct URL or program it into NFC cards & QR standees.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-gray-600 whitespace-nowrap">Select Business:</label>
            <select
              value={selectedBizId}
              onChange={(e) => setSelectedBizId(e.target.value)}
              className="bg-[#F1F3F4] text-xs font-semibold px-3 py-2 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
            >
              {businesses.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="flex-1 w-full bg-[#F1F3F4] rounded-xl p-2.5 border border-gray-200 flex items-center gap-2">
            <Globe className="w-4 h-4 text-gray-400 shrink-0" />
            <input
              type="text"
              readOnly
              value={publicFunnelUrl}
              className="w-full bg-transparent text-xs font-mono font-bold text-gray-800 focus:outline-none"
            />
            {selectedBiz?.brandAccentColor && (
              <span
                className="w-4 h-4 rounded-full shrink-0 border border-black/10 shadow-2xs"
                style={{ backgroundColor: selectedBiz.brandAccentColor }}
                title={`Brand Accent Color: ${selectedBiz.brandAccentColor}`}
              />
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleCopyLink}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-[#1A73E8] hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Link</span>
                </>
              )}
            </button>

            <button
              onClick={handleOpenPreview}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-[#202124] hover:bg-black text-white font-semibold text-xs rounded-xl shadow transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Eye className="w-4 h-4 text-emerald-400" />
              <span>Open Public Preview</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Inputs Panel (7 cols) */}
        <div className="lg:col-span-7 bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-5">
          <h2 className="text-base font-bold text-[#202124] flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#1A73E8]" />
            <span>Customer Interaction Inputs</span>
          </h2>

          <div className="space-y-4 text-xs">
            {/* Target Business */}
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Target Business</label>
              <select
                value={selectedBizId}
                onChange={(e) => {
                  setSelectedBizId(e.target.value);
                  const b = businesses.find((x) => x.id === e.target.value);
                  if (b && b.services.length > 0) {
                    setServiceUsed(b.services[0]);
                  }
                }}
                className="w-full bg-[#F1F3F4] text-sm p-2.5 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
              >
                {businesses.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.brandVoice} Voice)
                  </option>
                ))}
              </select>
            </div>

            {/* Segmented Control for Review Style */}
            <div>
              <label className="block font-semibold text-gray-700 mb-1.5">
                Review Style / Tone
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 bg-[#F1F3F4] rounded-lg">
                {(['Friendly', 'Professional', 'Detailed', 'Short'] as ReviewStyle[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStyle(st)}
                    className={`py-2 px-3 text-xs font-semibold rounded-md transition cursor-pointer ${
                      style === st
                        ? 'bg-white text-[#1A73E8] shadow-xs'
                        : 'text-gray-600 hover:text-[#202124]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Service Used</label>
                <input
                  type="text"
                  value={serviceUsed}
                  onChange={(e) => setServiceUsed(e.target.value)}
                  placeholder="e.g. Teeth Whitening, Coffee"
                  className="w-full bg-[#F1F3F4] p-2.5 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Highlight / Specifics</label>
                <input
                  type="text"
                  value={highlight}
                  onChange={(e) => setHighlight(e.target.value)}
                  placeholder="e.g. gentle whitening, quick service"
                  className="w-full bg-[#F1F3F4] p-2.5 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Staff Name (Optional)</label>
                <input
                  type="text"
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  placeholder="e.g. Dr. Jenkins, Marcus"
                  className="w-full bg-[#F1F3F4] p-2.5 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Language</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full bg-[#F1F3F4] p-2.5 rounded-lg border border-transparent focus:border-[#1A73E8] focus:bg-white focus:outline-none"
                >
                  <option value="English">English</option>
                  <option value="Spanish">Spanish</option>
                  <option value="French">French</option>
                  <option value="German">German</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Japanese">Japanese</option>
                </select>
              </div>
            </div>

            <button
              onClick={() => handleGenerate()}
              disabled={isGenerating}
              className="w-full py-3 bg-[#1A73E8] hover:bg-blue-700 text-white font-semibold rounded-lg shadow transition flex items-center justify-center gap-2 cursor-pointer"
            >
              {isGenerating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>AI Drafting Review...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate AI Review</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Output Panel (5 cols) */}
        <div className="lg:col-span-5 bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#202124]">Generated Output</h2>
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>This review is unique ✓</span>
              </div>
            </div>

            {/* Generated Review Text Area */}
            <div className="relative">
              <textarea
                rows={7}
                readOnly={!isManualEdit}
                value={generatedReview}
                onChange={(e) => setGeneratedReview(e.target.value)}
                placeholder="Click 'Generate AI Review' to see output..."
                className={`w-full p-4 rounded-xl text-sm leading-relaxed transition ${
                  isManualEdit
                    ? 'bg-white border-2 border-[#1A73E8] text-[#202124] focus:outline-none'
                    : 'bg-[#F1F3F4] text-gray-800 border border-transparent'
                }`}
              />

              {generatedReview && (
                <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
                  <button
                    onClick={() => setIsManualEdit(!isManualEdit)}
                    className="text-[#1A73E8] font-semibold hover:underline flex items-center gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{isManualEdit ? 'Lock Output' : 'Manual Edit'}</span>
                  </button>

                  <button
                    onClick={handleRegenerate}
                    disabled={isGenerating}
                    className="text-gray-600 font-semibold hover:text-[#202124] flex items-center gap-1"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-gray-500" />
                    <span>Regenerate Variant</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Action: Copy & Open Google Review */}
          <div className="space-y-2 pt-3 border-t">
            <button
              onClick={handleCopyAndOpenGoogle}
              className="w-full py-3 bg-[#202124] hover:bg-black text-white font-bold text-sm rounded-lg shadow transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Copy className="w-4 h-4 text-emerald-400" />
              <span>Copy Review → Open Google Review Link</span>
            </button>
            <p className="text-[11px] text-gray-400 text-center">
              Copies review text to clipboard and opens {selectedBiz?.name}'s Google page.
            </p>
          </div>
        </div>
      </div>

      {/* Public Review Funnel Modal Preview */}
      {isPreviewOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black">
          <PublicReviewFunnel
            businessId={selectedBizId}
            onClosePreview={handleClosePreview}
          />
        </div>
      )}
    </div>
  );
};
