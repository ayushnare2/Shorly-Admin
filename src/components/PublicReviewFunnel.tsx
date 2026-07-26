import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../context/AppContext';
import { supabase } from '../lib/supabaseClient';
import {
  Star,
  Sparkles,
  Copy,
  ExternalLink,
  RefreshCw,
  Check,
  ShieldCheck,
  ArrowRight,
  MessageSquare,
  User,
  MapPin,
  Smile,
  Frown,
  Heart,
  Briefcase,
  AlertCircle,
} from 'lucide-react';

interface PublicReviewFunnelProps {
  businessSlug?: string;
  businessId?: string;
  onClosePreview?: () => void;
}

type FunnelStep =
  | 'rating'
  | 'feedback_form'
  | 'feedback_success'
  | 'positive_options'
  | 'ai_config'
  | 'ai_generation'
  | 'ai_result';

const BRAND = '#F5C518';

// Slim, public-safe shape — only what an anonymous visitor's funnel screen needs.
// Deliberately excludes private admin fields (contact info, health/SEO scores, etc.)
interface FunnelBusiness {
  id: string;
  name: string;
  logo: string | null;
  category: string | null;
  funnelPhotoUrl: string | null;
  funnelServiceOptions: string[];
  funnelHighlightOptions: string[];
  googleReviewLink: string | null;
  address: string | null;
  location: string | null;
}

export const PublicReviewFunnel: React.FC<PublicReviewFunnelProps> = ({
  businessSlug,
  businessId,
  onClosePreview,
}) => {
  const { businesses, addToast } = useApp();

  const [business, setBusiness] = useState<FunnelBusiness | null>(null);
  const [businessLoading, setBusinessLoading] = useState<boolean>(true);
  const [businessNotFound, setBusinessNotFound] = useState<boolean>(false);

  useEffect(() => {
    // Admin preview mode (logged-in admin viewing via BusinessesPage/ReviewFunnelPage):
    // reuse the already-loaded admin business list, no need for a network call.
    if (businessId) {
      const match = businesses.find((b) => b.id === businessId);
      if (match) {
        setBusiness({
          id: match.id,
          name: match.name,
          logo: match.logo,
          category: match.category,
          funnelPhotoUrl: match.funnelPhotoUrl || null,
          funnelServiceOptions: match.funnelServiceOptions || [],
          funnelHighlightOptions: match.funnelHighlightOptions || [],
          googleReviewLink: match.googleReviewLink,
          address: match.address,
          location: match.location || null,
        });
      } else {
        setBusinessNotFound(true);
      }
      setBusinessLoading(false);
      return;
    }

    // Real public route (/f/:slug): anonymous visitor, no session.
    // Uses a SECURITY DEFINER RPC so only safe, public columns of an Active
    // business are ever exposed — the raw `businesses` table stays admin-only.
    if (businessSlug) {
      setBusinessLoading(true);
      supabase
        .rpc('get_business_for_funnel', { p_slug: businessSlug })
        .then(({ data, error }) => {
          if (error || !data || data.length === 0) {
            setBusinessNotFound(true);
            setBusinessLoading(false);
            return;
          }
          const row = data[0];
          setBusiness({
            id: row.id,
            name: row.name,
            logo: row.logo,
            category: row.category,
            funnelPhotoUrl: row.funnel_photo_url,
            funnelServiceOptions: row.funnel_service_options || [],
            funnelHighlightOptions: row.funnel_highlight_options || [],
            googleReviewLink: row.google_review_link,
            address: row.address,
            location: row.location,
          });
          setBusinessLoading(false);
        });
      return;
    }

    setBusinessNotFound(true);
    setBusinessLoading(false);
  }, [businessSlug, businessId, businesses]);

  const serviceOptions =
    business?.funnelServiceOptions && business.funnelServiceOptions.length > 0
      ? business.funnelServiceOptions
      : ['General Service', 'Support & Advice', 'Consultation', 'Express Service'];

  const highlightOptions =
    business?.funnelHighlightOptions && business.funnelHighlightOptions.length > 0
      ? business.funnelHighlightOptions
      : ['Cozy Atmosphere', 'Friendly & Fast Staff', 'Delicious Quality', 'Great Customer Service'];

  const [step, setStep] = useState<FunnelStep>('rating');

  // Screen: rating
  const [rating, setRating] = useState<number>(0);
  const [hoveredRating, setHoveredRating] = useState<number>(0);

  // Screen: feedback_form (private feedback, 1-3★)
  const [wrongCategory, setWrongCategory] = useState<string>('Service');
  const [privateComment, setPrivateComment] = useState('');
  const [privateName, setPrivateName] = useState('');
  const [privatePhone, setPrivatePhone] = useState('');
  const [honeypot, setHoneypot] = useState(''); // Spam protection - bots fill hidden fields
  const [isSubmittingPrivate, setIsSubmittingPrivate] = useState(false);
  const [feedbackError, setFeedbackError] = useState('');

  // Screen: ai_config (personalize review, 4-5★)
  const [reviewStyle, setReviewStyle] = useState<'Friendly' | 'Detailed' | 'Short' | 'Professional' | 'Local'>('Friendly');
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [selectedHighlights, setSelectedHighlights] = useState<string[]>([]);
  const [staffName, setStaffName] = useState('');
  const [additionalComments, setAdditionalComments] = useState('');

  // Screen: ai_result
  const [generatedReviewText, setGeneratedReviewText] = useState('');
  const [copied, setCopied] = useState(false);
  const [variantIndex, setVariantIndex] = useState(0);

  // Handle initial star rating tap — short delay lets the fill animation register before navigating
  const handleRatingSelect = (selectedRating: number) => {
    setRating(selectedRating);
    setTimeout(() => {
      setStep(selectedRating >= 4 ? 'positive_options' : 'feedback_form');
    }, 450);
  };

  const toggleService = (srv: string) => {
    setSelectedServices((prev) =>
      prev.includes(srv) ? prev.filter((s) => s !== srv) : [...prev, srv]
    );
  };

  const toggleHighlight = (hl: string) => {
    setSelectedHighlights((prev) =>
      prev.includes(hl) ? prev.filter((h) => h !== hl) : [...prev, hl]
    );
  };

// Submit private feedback (1-3★)
  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!privateComment.trim()) {
      setFeedbackError('Feedback message is required.');
      return;
    }

    // Honeypot triggered — silently pretend success so bots move on
    if (honeypot) {
      setStep('feedback_success');
      return;
    }

    if (!business) return;

    setFeedbackError('');
    setIsSubmittingPrivate(true);

    const { error } = await supabase.rpc('submit_public_feedback', {
      p_business_id: business.id,
      p_rating: rating,
      p_comment: `[Category: ${wrongCategory}] ${privateComment.trim()}`,
      p_customer_name: privateName.trim(),
      p_customer_contact: privatePhone.trim(),
    });

    setIsSubmittingPrivate(false);

    if (error) {
      setFeedbackError('Something went wrong submitting your feedback. Please try again.');
      return;
    }

    setStep('feedback_success');
    addToast('Private feedback submitted to owner.', 'success');
  };

  // Trigger AI review generation -> loading screen -> result screen
  const triggerGenerateAI = (offset = 0) => {
    if (!business) return;
    setStep('ai_generation');

    setTimeout(() => {
      const bizName = business.name;
      const bizLoc = business.location || business.address || 'our city';
      const servicesText =
        selectedServices.length > 0 ? selectedServices.join(' and ') : 'their excellent service';
      const highlightsText =
        selectedHighlights.length > 0
          ? selectedHighlights.join(', ')
          : 'the fantastic ambience and quick response';

      const staffText = staffName.trim() ? ` Shoutout to ${staffName.trim()} for being super helpful!` : '';
      const customUserText = additionalComments.trim() ? ` ${additionalComments.trim()}` : '';

      const currentVariant = (variantIndex + offset) % 3;

      let review = '';

      if (reviewStyle === 'Friendly') {
        const friendTemplates = [
          `Had such an awesome visit to ${bizName} in ${bizLoc}! ${
            selectedServices.length > 0 ? `Tried their ${servicesText} and loved it.` : ''
          } What really stood out was ${highlightsText}.${staffText}${customUserText} Definitely 5 stars!`,
          `Highly recommend ${bizName} in ${bizLoc}! The team does a great job with ${servicesText}. Loved ${highlightsText}.${staffText}${customUserText} Will be back again soon!`,
          `5 stars for ${bizName}! Fantastic ${servicesText} in ${bizLoc}. Really enjoyed ${highlightsText}.${staffText}${customUserText} Thanks for the great experience!`,
        ];
        review = friendTemplates[currentVariant];
      } else if (reviewStyle === 'Detailed') {
        review = `I recently visited ${bizName} located in ${bizLoc} and was extremely pleased with the outcome. Their expertise in ${servicesText} is evident. Key highlights included ${highlightsText}.${staffText}${customUserText} Professional, reliable, and well worth visiting!`;
      } else if (reviewStyle === 'Short') {
        review = `Great experience at ${bizName} in ${bizLoc}! ${servicesText} was top quality. ${highlightsText}.${staffText}${customUserText} 10/10!`;
      } else if (reviewStyle === 'Professional') {
        review = `Top-notch professionalism at ${bizName}, ${bizLoc}. The quality of ${servicesText} exceeded expectations, complemented by ${highlightsText}.${staffText}${customUserText} Exemplary service overall.`;
      } else {
        review = `Easily one of the best local spots in ${bizLoc}! ${bizName} killed it with ${servicesText}. Love ${highlightsText}.${staffText}${customUserText} Proud to support local!`;
      }

      setGeneratedReviewText(review);
      try {
        navigator.clipboard.writeText(review);
        setCopied(true);
      } catch (err) {
        setCopied(false);
      }

      setStep('ai_result');
    }, 1500);
  };

  const handleCopyReviewOnly = () => {
    if (!generatedReviewText) return;
    navigator.clipboard.writeText(generatedReviewText);
    setCopied(true);
    addToast('Review copied to clipboard!', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

// Shared "open Google Reviews" action for both the direct path and the AI path
  const handleContinueToGoogle = (reviewType: 'ai' | 'direct') => {
    if (!business) return;

    if (reviewType === 'ai' && generatedReviewText) {
      navigator.clipboard.writeText(generatedReviewText);
    }

    // Fire-and-forget: don't block the redirect on this, and don't let a
    // failure here stop the visitor from reaching Google Reviews.
    supabase.rpc('record_funnel_review_submit', { p_business_id: business.id });

    addToast('Opening Google Reviews...', 'info');

    const link = business.googleReviewLink || 'https://g.page/r/review';
    window.open(link, '_blank', 'noopener,noreferrer');
  };

  const handleRegenerate = () => {
    const nextIdx = variantIndex + 1;
    setVariantIndex(nextIdx);
    triggerGenerateAI(1);
  };

  const resetFunnel = () => {
    setStep('rating');
    setRating(0);
    setHoveredRating(0);
    setPrivateComment('');
    setPrivateName('');
    setPrivatePhone('');
    setFeedbackError('');
  };

 if (businessLoading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#F5C518] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (businessNotFound || !business) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] flex flex-col items-center justify-center text-center p-6 text-white">
        <AlertCircle className="w-10 h-10 text-gray-500 mb-3" />
        <h2 className="text-lg font-bold">This review page isn't available</h2>
        <p className="text-sm text-gray-400 mt-1 max-w-xs">
          The link may be incorrect, or this business account is currently inactive.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex flex-col justify-between p-3 sm:p-6 md:p-8 select-none font-sans antialiased text-white">
      {/* Top floating logo & controls */}
      <div className="w-full max-w-md mx-auto flex items-center justify-between pb-3 sm:pb-6">
        <div className="flex items-center">
          <img
            src="/assets/shorly-logo.png"
            alt="Shorly"
            className="h-5 sm:h-7 w-auto object-contain"
            style={{ filter: 'brightness(0) invert(1)' }}
          />
        </div>

        <button
          onClick={() => {
            if (onClosePreview) {
              onClosePreview();
            } else {
              window.location.href = '/';
            }
          }}
          className="text-[9px] sm:text-[10px] uppercase tracking-wider font-mono px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10 transition-all font-medium flex items-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap shrink-0"
        >
          Exit Preview
        </button>
      </div>

      {/* Main glass funnel card */}
      <div className="flex-grow flex items-center justify-center py-2 sm:py-4">
        <div className="w-full max-w-md bg-[#121214]/60 border border-white/10 backdrop-blur-xl rounded-2xl sm:rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.4)] overflow-hidden relative flex flex-col sm:min-h-[500px] justify-between">
          <AnimatePresence mode="wait">
            {/* STEP: RATING */}
            {step === 'rating' && (
              <motion.div
                key="step-rating"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="p-5 sm:p-8 flex-grow flex flex-col justify-center items-center text-center space-y-6 sm:space-y-8"
              >
                <div className="space-y-3 sm:space-y-4">
                  <img
                    src={
                      business.funnelPhotoUrl ||
                      business.logo ||
                      'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=400&auto=format&fit=crop&q=80'
                    }
                    alt={business.name}
                    className="w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-2xl object-cover border border-white/10 shadow-sm bg-neutral-900"
                    referrerPolicy="no-referrer"
                  />
                  <div className="space-y-1">
                    <span
                      className="text-[9px] sm:text-[10px] font-mono tracking-widest uppercase font-bold"
                      style={{ color: BRAND }}
                    >
                      {business.category || 'LOCAL BUSINESS'}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white px-2 sm:px-4">
                      {business.name}
                    </h2>
                    {(business.location || business.address) && (
                      <div className="flex items-center justify-center text-[11px] sm:text-xs text-gray-400 gap-1 mt-1">
                        <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-gray-500 shrink-0" />
                        <span className="truncate">{business.location || business.address}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-3 sm:space-y-4 w-full">
                  <div className="space-y-1 sm:space-y-1.5">
                    <p className="text-xs sm:text-sm font-medium text-gray-400">How was your experience today?</p>
                    <p className="text-base sm:text-lg font-bold text-white">Rate your experience</p>
                  </div>

                  <div className="flex items-center justify-center gap-1 sm:gap-1.5 py-2 sm:py-3">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => handleRatingSelect(star)}
                        onMouseEnter={() => setHoveredRating(star)}
                        onMouseLeave={() => setHoveredRating(0)}
                        className="p-1 focus:outline-none focus:scale-110 active:scale-95 transition-all transform hover:scale-110 duration-150 cursor-pointer"
                        aria-label={`Rate ${star} star`}
                      >
                        <Star
                          className="w-8 h-8 sm:w-10 sm:h-10 text-white/20 transition-colors duration-200"
                          style={
                            star <= (hoveredRating || rating)
                              ? {
                                  fill: BRAND,
                                  color: BRAND,
                                  filter: 'drop-shadow(0 0 12px rgba(245,197,24,0.6))',
                                }
                              : undefined
                          }
                        />
                      </button>
                    ))}
                  </div>

                  <div className="h-4 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-gray-400">
                    {(hoveredRating === 5 || rating === 5) && (
                      <span className="flex items-center justify-center gap-1" style={{ color: BRAND }}>
                        <Smile className="w-3.5 h-3.5" /> Perfect Experience!
                      </span>
                    )}
                    {(hoveredRating === 4 || rating === 4) && (
                      <span className="flex items-center justify-center gap-1" style={{ color: BRAND }}>
                        <Smile className="w-3.5 h-3.5" /> Good Experience
                      </span>
                    )}
                    {(hoveredRating === 3 || rating === 3) && (
                      <span className="text-gray-400 flex items-center justify-center gap-1">
                        <Frown className="w-3.5 h-3.5 text-gray-400" /> Average
                      </span>
                    )}
                    {(hoveredRating === 2 || rating === 2) && (
                      <span className="text-red-400 flex items-center justify-center gap-1">
                        <Frown className="w-3.5 h-3.5 text-red-400" /> Disappointed
                      </span>
                    )}
                    {(hoveredRating === 1 || rating === 1) && (
                      <span className="text-red-400 flex items-center justify-center gap-1">
                        <Frown className="w-3.5 h-3.5 text-red-400" /> Terrible experience
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* STEP: PRIVATE FEEDBACK FORM (1-3★) */}
            {step === 'feedback_form' && (
              <motion.div
                key="step-feedback"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="p-5 sm:p-8 flex-grow flex flex-col justify-between"
              >
                <div className="space-y-4 sm:space-y-6">
                  <div className="space-y-1.5 sm:space-y-2">
                    <span className="text-[9px] sm:text-[10px] font-mono tracking-widest uppercase font-bold px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-full bg-white/10 text-gray-300 inline-block">
                      Private Feedback Channel
                    </span>
                    <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                      We are sorry your experience wasn't great.
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
                      Your message will go directly to the owner privately so we can immediately address and
                      resolve the issue.
                    </p>
                  </div>

                  <form onSubmit={handleFeedbackSubmit} className="space-y-3 sm:space-y-4">
                    <div className="space-y-1.5 sm:space-y-2">
                      <label className="text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-widest text-gray-400">
                        What went wrong?
                      </label>
                      <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                        {['Service', 'Staff', 'Product', 'Cleanliness', 'Pricing', 'Other'].map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setWrongCategory(cat)}
                            className="py-1.5 sm:py-2 px-1 text-[11px] sm:text-xs font-semibold rounded-xl border transition-all text-center cursor-pointer"
                            style={
                              wrongCategory === cat
                                ? {
                                    background: BRAND,
                                    borderColor: BRAND,
                                    color: '#000',
                                    boxShadow: '0 0 10px rgba(245,197,24,0.25)',
                                  }
                                : undefined
                            }
                          >
                            <span className={wrongCategory === cat ? '' : 'text-gray-300'}>{cat}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1 sm:space-y-1.5">
                      <label className="text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-widest text-gray-400">
                        Your Feedback <span style={{ color: BRAND }}>*</span>
                      </label>
                      <textarea
                        rows={3}
                        required
                        placeholder="Tell us what happened so we can make it right..."
                        value={privateComment}
                        onChange={(e) => setPrivateComment(e.target.value)}
                        className="w-full text-[16px] sm:text-sm p-2.5 sm:p-3 rounded-2xl border border-white/10 focus:outline-none focus:ring-1 focus:ring-[#F5C518] focus:border-[#F5C518] bg-white/5 resize-none font-medium text-white placeholder-gray-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                      <div className="space-y-1">
                        <label className="text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-widest text-gray-400">
                          Name (Optional)
                        </label>
                        <input
                          type="text"
                          placeholder="Your Name"
                          value={privateName}
                          onChange={(e) => setPrivateName(e.target.value)}
                          className="w-full text-[16px] sm:text-xs p-2.5 sm:p-3 rounded-xl border border-white/10 focus:outline-none focus:ring-1 focus:ring-[#F5C518] focus:border-[#F5C518] bg-white/5 font-medium text-white placeholder-gray-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-widest text-gray-400">
                          Phone (Optional)
                        </label>
                        <input
                          type="tel"
                          placeholder="Your Phone"
                          value={privatePhone}
                          onChange={(e) => setPrivatePhone(e.target.value)}
                          className="w-full text-[16px] sm:text-xs p-2.5 sm:p-3 rounded-xl border border-white/10 focus:outline-none focus:ring-1 focus:ring-[#F5C518] focus:border-[#F5C518] bg-white/5 font-medium text-white placeholder-gray-500"
                        />
                      </div>
                    </div>

                    {/* Honeypot — hidden from real users, catches bots */}
                    <input
                      type="text"
                      name="website"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                      className="hidden"
                      tabIndex={-1}
                      autoComplete="off"
                    />

                    {feedbackError && (
                      <div className="p-2.5 sm:p-3 rounded-xl bg-red-500/10 text-red-400 text-[11px] sm:text-xs font-medium flex items-center gap-2 border border-red-500/20">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{feedbackError}</span>
                      </div>
                    )}
                  </form>
                </div>

                <div className="pt-4 sm:pt-6 flex gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => setStep('rating')}
                    className="flex-1 py-3 sm:py-3.5 text-xs sm:text-sm font-semibold rounded-2xl border border-white/10 text-gray-300 hover:bg-white/10 active:scale-95 transition-all cursor-pointer bg-white/5 whitespace-nowrap"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleFeedbackSubmit}
                    disabled={isSubmittingPrivate}
                    className="flex-1 py-3 sm:py-3.5 text-xs sm:text-sm font-semibold rounded-2xl text-black hover:opacity-90 active:scale-95 transition-all disabled:opacity-50 flex justify-center items-center gap-1.5 shadow-[0_0_15px_rgba(245,197,24,0.25)] cursor-pointer whitespace-nowrap px-2"
                    style={{ background: BRAND }}
                  >
                    {isSubmittingPrivate ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin text-black shrink-0" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        <span>Submit Feedback</span>
                        <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-black stroke-[3px] shrink-0" />
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP: FEEDBACK SUCCESS */}
            {step === 'feedback_success' && (
              <motion.div
                key="step-feedback-success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="p-6 sm:p-8 flex-grow flex flex-col justify-center items-center text-center space-y-4 sm:space-y-6"
              >
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-green-500/10 flex items-center justify-center text-green-400 border border-green-500/20 shadow-[0_0_15px_rgba(34,197,94,0.15)]">
                  <ShieldCheck className="w-7 h-7 sm:w-8 sm:h-8" />
                </div>
                <div className="space-y-1.5 sm:space-y-2">
                  <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                    Thank you — we'll be in touch
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-400 leading-relaxed max-w-[280px] mx-auto">
                    Your private feedback has been sent directly to the owner of{' '}
                    <strong className="text-white">{business.name}</strong>.
                  </p>
                </div>

                <div className="pt-2 sm:pt-4 w-full">
                  <button
                    onClick={resetFunnel}
                    className="w-full py-3 sm:py-3.5 text-xs sm:text-sm font-semibold rounded-2xl bg-white/5 hover:bg-white/10 text-white border border-white/10 transition-colors shadow-sm cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP: POSITIVE OPTIONS (4-5★) */}
            {step === 'positive_options' && (
              <motion.div
                key="step-positive-options"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="p-5 sm:p-8 flex-grow flex flex-col justify-center space-y-4 sm:space-y-6"
              >
                <div className="space-y-1.5 sm:space-y-2 text-center pb-2 sm:pb-4">
                  <span
                    className="text-[9px] sm:text-[10px] font-mono tracking-widest font-bold uppercase px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-full inline-block"
                    style={{
                      background: 'rgba(245,197,24,0.1)',
                      color: BRAND,
                      border: '1px solid rgba(245,197,24,0.2)',
                    }}
                  >
                    Awesome Experience!
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                    We are glad you enjoyed your experience!
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-400 leading-relaxed px-2 sm:px-4">
                    Your support helps other local customers find us. Choose how you want to leave a review:
                  </p>
                </div>

                <div className="space-y-2.5 sm:space-y-3">
                  <button
                    onClick={() => setStep('ai_config')}
                    className="w-full p-3.5 sm:p-4 rounded-2xl bg-white/5 border border-white/10 text-white hover:bg-white/10 active:scale-95 transition-all flex items-center justify-between group shadow-sm cursor-pointer text-left backdrop-blur-md"
                  >
                    <div className="flex items-center space-x-3 sm:space-x-3.5 min-w-0">
                      <div
                        className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shadow-[0_0_10px_rgba(245,197,24,0.1)] shrink-0"
                        style={{ background: 'rgba(245,197,24,0.1)', border: '1px solid rgba(245,197,24,0.2)', color: BRAND }}
                      >
                        <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold tracking-tight text-white">Generate AI Review</p>
                        <p className="text-[11px] sm:text-xs text-gray-400 font-medium">
                          Auto-detects language and builds a custom review
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400 group-hover:translate-x-1 transition-transform shrink-0 ml-2" />
                  </button>

                  <button
                    onClick={() => handleContinueToGoogle('direct')}
                    className="w-full p-3.5 sm:p-4 rounded-2xl bg-white/5 border border-white/10 text-white hover:bg-white/10 active:scale-95 transition-all flex items-center justify-between group cursor-pointer text-left backdrop-blur-md"
                  >
                    <div className="flex items-center space-x-3 sm:space-x-3.5 min-w-0">
                      <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 shrink-0">
                        <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold tracking-tight text-white">Write My Own Review</p>
                        <p className="text-[11px] sm:text-xs text-gray-400 font-medium">
                          Open Google directly to write your comments
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400 group-hover:translate-x-1 transition-transform shrink-0 ml-2" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('rating')}
                  className="w-full py-2.5 sm:py-3 text-[11px] sm:text-xs font-semibold text-gray-500 hover:text-gray-300 transition-colors pt-3 sm:pt-4 text-center cursor-pointer font-mono uppercase tracking-widest"
                >
                  Change Rating
                </button>
              </motion.div>
            )}

            {/* STEP: PERSONALIZE / AI CONFIG */}
            {step === 'ai_config' && (
              <motion.div
                key="step-ai-config"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="p-4 sm:p-8 flex-grow flex flex-col justify-between overflow-y-auto max-h-[82vh] sm:max-h-[580px]"
              >
                <div className="space-y-3 sm:space-y-5">
                  <div className="space-y-1">
                    <span
                      className="text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-widest flex items-center gap-1"
                      style={{ color: BRAND }}
                    >
                      <Sparkles className="w-3 h-3 shrink-0" style={{ fill: BRAND }} /> Shorly AI review assistant
                    </span>
                    <h3 className="text-lg sm:text-xl font-bold tracking-tight text-white">Personalize Your Review</h3>
                    <p className="text-[11px] sm:text-xs text-gray-400 leading-relaxed">
                      Fill in any details (all optional) to make your generated review highly unique and perfect.
                    </p>
                  </div>

                  <div className="space-y-2.5 sm:space-y-3 text-left">
                    {/* Review style */}
                    <div className="space-y-1 sm:space-y-1.5">
                      <label className="text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-widest text-gray-500">
                        Review Style
                      </label>
                      <div className="grid grid-cols-5 gap-1 sm:gap-1.5">
                        {(
                          [
                            { id: 'Friendly', label: 'Friendly', icon: Smile },
                            { id: 'Detailed', label: 'Detailed', icon: Heart },
                            { id: 'Short', label: 'Short', icon: MessageSquare },
                            { id: 'Professional', label: 'Professional', icon: Briefcase },
                            { id: 'Local', label: 'Local', icon: MapPin },
                          ] as const
                        ).map((st) => {
                          const isSelected = reviewStyle === st.id;
                          return (
                            <button
                              key={st.id}
                              type="button"
                              onClick={() => setReviewStyle(st.id)}
                              className="py-1.5 sm:py-2 px-0.5 text-[9px] sm:text-[10px] font-bold rounded-lg border transition-all text-center flex flex-col items-center justify-center gap-0.5 sm:gap-1 cursor-pointer leading-tight"
                              style={
                                isSelected
                                  ? { background: BRAND, borderColor: BRAND, color: '#000', boxShadow: '0 0 10px rgba(245,197,24,0.25)' }
                                  : undefined
                              }
                            >
                              <st.icon className={`w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 ${isSelected ? '' : 'text-gray-400'}`} />
                              <span className={isSelected ? '' : 'text-gray-400'}>{st.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Service selection */}
                    <div className="space-y-1">
                      <label className="text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-widest text-gray-500">
                        What service did you get?
                      </label>
                      <div className="flex flex-wrap gap-1 sm:gap-1.5 py-1">
                        {serviceOptions.map((srv, idx) => {
                          const isSelected = selectedServices.includes(srv);
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => toggleService(srv)}
                              className={`py-1 sm:py-1.5 px-2 sm:px-3 text-[10px] sm:text-xs rounded-full border transition-all cursor-pointer whitespace-nowrap ${
                                isSelected
                                  ? 'border-transparent font-bold'
                                  : 'bg-white/10 border-white/10 text-gray-300 hover:bg-white/15'
                              }`}
                              style={
                                isSelected
                                  ? { background: BRAND, color: '#000', boxShadow: '0 0 10px rgba(245,197,24,0.25)' }
                                  : undefined
                              }
                            >
                              {srv}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Highlight selection */}
                    <div className="space-y-1">
                      <label className="text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-widest text-gray-500">
                        What did you like most?
                      </label>
                      <div className="flex flex-wrap gap-1 sm:gap-1.5 py-1">
                        {highlightOptions.map((hl, idx) => {
                          const isSelected = selectedHighlights.includes(hl);
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => toggleHighlight(hl)}
                              className={`py-1 sm:py-1.5 px-2 sm:px-3 text-[10px] sm:text-xs rounded-full border transition-all cursor-pointer whitespace-nowrap ${
                                isSelected
                                  ? 'border-transparent font-bold'
                                  : 'bg-white/10 border-white/10 text-gray-300 hover:bg-white/15'
                              }`}
                              style={
                                isSelected
                                  ? { background: BRAND, color: '#000', boxShadow: '0 0 10px rgba(245,197,24,0.25)' }
                                  : undefined
                              }
                            >
                              {hl}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Staff name */}
                    <div className="space-y-1">
                      <label className="text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-widest text-gray-500">
                        Staff Member Name (Optional)
                      </label>
                      <div className="relative">
                        <User className="absolute left-2.5 sm:left-3 top-2.5 w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-500" />
                        <input
                          type="text"
                          placeholder="e.g. Rahul, Priya, David"
                          value={staffName}
                          onChange={(e) => setStaffName(e.target.value)}
                          className="w-full text-[16px] sm:text-xs p-2 sm:p-2.5 pl-8 sm:pl-9 rounded-xl border border-white/10 focus:outline-none focus:ring-1 focus:ring-[#F5C518] focus:border-[#F5C518] bg-white/5 font-medium text-white placeholder-gray-500"
                        />
                      </div>
                    </div>

                    {/* Additional comments */}
                    <div className="space-y-1">
                      <label className="text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-widest text-gray-500 block leading-snug">
                        Additional Comments & Language{' '}
                        <span style={{ color: BRAND }} className="font-semibold">
                          (Hinglish, Marathi, Hindi or English)
                        </span>
                      </label>
                      <textarea
                        rows={2}
                        placeholder="e.g. 'Haircut bohot badhiya kiya!' or 'सेवा उत्तम होती'"
                        value={additionalComments}
                        onChange={(e) => setAdditionalComments(e.target.value)}
                        className="w-full text-[16px] sm:text-xs p-2 sm:p-2.5 rounded-xl border border-white/10 focus:outline-none focus:ring-1 focus:ring-[#F5C518] focus:border-[#F5C518] bg-white/5 resize-none font-medium text-white placeholder-gray-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Bottom action buttons — nowrap + shrink-0 icons fix the mobile text-wrapping bug */}
                <div className="pt-3 sm:pt-4 flex gap-2 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => setStep('positive_options')}
                    className="flex-1 py-3 sm:py-3.5 text-xs sm:text-sm font-semibold rounded-2xl border border-white/10 text-gray-300 hover:bg-white/10 active:scale-95 transition-all cursor-pointer bg-white/5 whitespace-nowrap"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerGenerateAI(0)}
                    className="flex-1 py-3 sm:py-3.5 text-xs sm:text-sm font-semibold rounded-2xl text-black hover:opacity-90 active:scale-95 transition-all flex justify-center items-center gap-1.5 shadow-[0_0_15px_rgba(245,197,24,0.25)] cursor-pointer whitespace-nowrap px-2"
                    style={{ background: BRAND }}
                  >
                    <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-black shrink-0" />
                    <span>Generate Review</span>
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP: AI GENERATING (LOADING) */}
            {step === 'ai_generation' && (
              <motion.div
                key="step-ai-generation"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="p-6 sm:p-8 flex-grow flex flex-col justify-center items-center text-center space-y-4 sm:space-y-6"
              >
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center relative" style={{ color: BRAND }}>
                  <RefreshCw className="w-5 h-5 sm:w-6 sm:h-6 animate-spin" />
                  <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 absolute top-1 right-1 animate-pulse" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-base sm:text-lg font-bold tracking-tight text-white">Shorly AI is thinking...</h4>
                  <p className="text-[11px] sm:text-xs text-gray-400 max-w-[220px] mx-auto">
                    Detecting input language & assembling your unique Google review.
                  </p>
                </div>

                <div className="w-full space-y-2 max-w-[260px] pt-2 sm:pt-4">
                  <div className="h-3.5 sm:h-4 bg-white/5 border border-white/5 rounded-full w-full animate-pulse" />
                  <div className="h-3.5 sm:h-4 bg-white/5 border border-white/5 rounded-full w-5/6 animate-pulse" />
                  <div className="h-3.5 sm:h-4 bg-white/5 border border-white/5 rounded-full w-4/6 animate-pulse" />
                </div>
              </motion.div>
            )}

            {/* STEP: AI RESULT */}
            {step === 'ai_result' && (
              <motion.div
                key="step-ai-result"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="p-5 sm:p-8 flex-grow flex flex-col justify-between"
              >
                <div className="space-y-3 sm:space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-[11px] sm:text-xs px-2 sm:px-2.5 py-1 rounded-full font-bold flex items-center gap-1.5 shadow-sm shrink-0"
                      style={{ background: 'rgba(245,197,24,0.1)', color: BRAND, border: '1px solid rgba(245,197,24,0.2)' }}
                    >
                      <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" style={{ fill: BRAND }} /> Generated Review
                    </span>
                    <span className="text-[9px] sm:text-[10px] text-gray-500 font-mono shrink-0">Via Shorly AI</span>
                  </div>

                  <div className="bg-white/5 rounded-2xl border border-white/10 p-4 sm:p-5 relative min-h-[120px] sm:min-h-[140px] flex flex-col justify-between">
                    <p className="text-xs sm:text-sm text-gray-200 font-medium leading-relaxed italic text-left select-text whitespace-pre-wrap">
                      "{generatedReviewText}"
                    </p>
                    <div className="pt-3 sm:pt-4 flex justify-end">
                      <button
                        onClick={handleCopyReviewOnly}
                        className="py-1.5 px-2.5 sm:px-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 active:scale-95 transition-all text-[11px] sm:text-xs font-semibold flex items-center gap-1.5 text-gray-300 shadow-sm cursor-pointer whitespace-nowrap"
                      >
                        {copied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-green-400 shrink-0" />
                            <span className="text-green-400">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                            <span>Copy Review</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div
                    className="p-2.5 sm:p-3 rounded-xl flex items-start gap-2 text-left shadow-[0_0_15px_rgba(245,197,24,0.05)]"
                    style={{ background: 'rgba(245,197,24,0.1)', border: '1px solid rgba(245,197,24,0.2)' }}
                  >
                    <Check className="w-4 h-4 shrink-0 mt-0.5" style={{ color: BRAND }} />
                    <p className="text-[10px] sm:text-[11px] font-semibold leading-normal" style={{ color: BRAND }}>
                      We've automatically copied this to your clipboard! Now click below to open Google Reviews
                      and simply paste it!
                    </p>
                  </div>
                </div>

                <div className="pt-4 sm:pt-6 space-y-2 sm:space-y-2.5">
                  <button
                    onClick={() => handleContinueToGoogle('ai')}
                    className="w-full py-3.5 sm:py-4 rounded-2xl text-black hover:opacity-90 active:scale-95 transition-all font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(245,197,24,0.25)] cursor-pointer whitespace-nowrap"
                    style={{ background: BRAND }}
                  >
                    <span>Continue to Google Reviews</span>
                    <ExternalLink className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-black shrink-0" />
                  </button>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setStep('ai_config')}
                      className="flex-1 py-2.5 sm:py-3 text-[11px] sm:text-xs font-semibold rounded-xl border border-white/10 text-gray-300 hover:bg-white/10 transition-all flex items-center justify-center gap-1 cursor-pointer bg-white/5 whitespace-nowrap px-1"
                    >
                      Customize Style
                    </button>
                    <button
                      type="button"
                      onClick={handleRegenerate}
                      className="flex-1 py-2.5 sm:py-3 text-[11px] sm:text-xs font-semibold rounded-xl border border-white/10 text-gray-300 hover:bg-white/10 transition-all flex items-center justify-center gap-1 cursor-pointer bg-white/5 whitespace-nowrap px-1"
                    >
                      <RefreshCw className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                      <span>Regenerate</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Secure footer */}
          <div className="py-2.5 sm:py-3 px-4 sm:px-6 bg-black/40 border-t border-white/5 flex justify-between items-center text-[9px] sm:text-[10px] text-gray-500 font-mono gap-2">
            <span className="flex items-center gap-1 whitespace-nowrap">
              <ShieldCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-green-500 shrink-0" />
              <span className="truncate">100% Secure Privacy Funnel</span>
            </span>
            <span className="shrink-0">SHORLY © 2026</span>
          </div>
        </div>
      </div>
    </div>
  );
};
