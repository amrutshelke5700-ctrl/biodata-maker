import React from 'react';
import { PenLine, Star } from 'lucide-react';
import { TOOL_CATALOG } from '../utils/routes';
import { PartialUiMap, UiLang, pickLocalized } from '../utils/siteI18n';
import { SEED_REVIEWS, UserReview } from '../utils/userReviews';

interface UserReviewsSectionProps {
  uiLang: UiLang;
  userReviews: UserReview[];
  onOpenFeedbackModal: () => void;
}

interface ReviewsSectionCopy {
  heading: string;
  subtitle: string;
  rateButtonLabel: string;
  yourReviewLabel: string;
}

const REVIEWS_SECTION_COPY: PartialUiMap<ReviewsSectionCopy> = {
  en: {
    heading: 'User Reviews & Feedback',
    subtitle: 'Trusted by students, job seekers, families, and small businesses across India.',
    rateButtonLabel: '✍️ Rate & Give Feedback',
    yourReviewLabel: 'Your Review',
  },
  mr: {
    heading: 'वापरकर्त्यांचे अनुभव आणि अभिप्राय',
    subtitle: 'महाराष्ट्र व भारतभरातील विद्यार्थी, नोकरीइच्छुक, कुटुंबे व व्यावसायिकांचा विश्वास.',
    rateButtonLabel: '✍️ Rate & Give Feedback',
    yourReviewLabel: 'तुमचा अभिप्राय',
  },
  hi: {
    heading: 'उपयोगकर्ता समीक्षाएं और फीडबैक',
    subtitle: 'पूरे भारत के छात्रों, नौकरी तलाशने वालों, परिवारों और छोटे व्यवसायों का भरोसा।',
    rateButtonLabel: '✍️ Rate & Give Feedback',
    yourReviewLabel: 'आपकी समीक्षा',
  },
  gu: {
    heading: 'વપરાશકર્તા સમીક્ષાઓ અને પ્રતિસાદ',
    subtitle: 'સમગ્ર ભારતના વિદ્યાર્થીઓ, નોકરી શોધનારાઓ અને પરિવારોનો વિશ્વાસ.',
    rateButtonLabel: '✍️ Rate & Give Feedback',
    yourReviewLabel: 'તમારો રિવ્યૂ',
  },
  bn: {
    heading: 'ব্যবহারকারীদের রিভিউ ও মতামত',
    subtitle: 'ভারতজুড়ে শিক্ষার্থী, চাকরিপ্রার্থী, পরিবার এবং ছোট ব্যবসার আস্থাভাজন।',
    rateButtonLabel: '✍️ Rate & Give Feedback',
    yourReviewLabel: 'আপনার রিভিউ',
  },
  ta: {
    heading: 'பயனர் மதிப்புரைகள் & கருத்துகள்',
    subtitle: 'இந்தியா முழுவதும் உள்ள மாணவர்கள், வேலை தேடுபவர்கள் மற்றும் குடும்பங்களின் நம்பிக்கை.',
    rateButtonLabel: '✍️ Rate & Give Feedback',
    yourReviewLabel: 'உங்கள் கருத்து',
  },
  te: {
    heading: 'వినియోగదారుల రివ్యూలు & అభిప్రాయాలు',
    subtitle: 'భారతదేశం అంతటా విద్యార్థులు, ఉద్యోగార్థులు మరియు కుటుంబాల నమ్మకం.',
    rateButtonLabel: '✍️ Rate & Give Feedback',
    yourReviewLabel: 'మీ రివ్యూ',
  },
  kn: {
    heading: 'ಬಳಕೆದಾರರ ವಿಮರ್ಶೆಗಳು ಮತ್ತು ಪ್ರತಿಕ್ರಿಯೆ',
    subtitle: 'ಭಾರತದಾದ್ಯಂತ ವಿದ್ಯಾರ್ಥಿಗಳು, ಉದ್ಯೋಗಾಕಾಂಕ್ಷಿಗಳು ಮತ್ತು ಕುಟುಂಬಗಳ ವಿಶ್ವಾಸ.',
    rateButtonLabel: '✍️ Rate & Give Feedback',
    yourReviewLabel: 'ನಿಮ್ಮ ವಿಮರ್ಶೆ',
  },
  ml: {
    heading: 'ഉപയോക്തൃ അവലോകനങ്ങളും അഭിപ്രായങ്ങളും',
    subtitle: 'ഇന്ത്യയിലുടനീളമുള്ള വിദ്യാർത്ഥികളും ജോലി അന്വേഷിക്കുന്നവരും കുടുംബങ്ങളും വിശ്വസിക്കുന്നു.',
    rateButtonLabel: '✍️ Rate & Give Feedback',
    yourReviewLabel: 'നിങ്ങളുടെ അഭിപ്രായം',
  },
  pa: {
    heading: 'ਉਪਭੋਗਤਾ ਸਮੀਖਿਆਵਾਂ ਅਤੇ ਫੀਡਬੈਕ',
    subtitle: 'ਪੂਰੇ ਭਾਰਤ ਦੇ ਵਿਦਿਆਰਥੀਆਂ, ਨੌਕਰੀ ਲੱਭਣ ਵਾਲਿਆਂ ਅਤੇ ਪਰਿਵਾਰਾਂ ਦਾ ਭਰੋਸਾ।',
    rateButtonLabel: '✍️ Rate & Give Feedback',
    yourReviewLabel: 'ਤੁਹਾਡਾ ਰਿਵਿਊ',
  },
  or: {
    heading: 'ବ୍ୟବହାରକାରୀଙ୍କ ସମୀକ୍ଷା ଏବଂ ମତାମତ',
    subtitle: 'ସମଗ୍ର ଭାରତର ଛାତ୍ରଛାତ୍ରୀ, ଚାକିରି ଆଶାୟୀ ଏବଂ ପରିବାରର ବିଶ୍ୱାସ।',
    rateButtonLabel: '✍️ Rate & Give Feedback',
    yourReviewLabel: 'ଆପଣଙ୍କ ସମୀକ୍ଷା',
  },
};

function getDisplayToolName(review: UserReview, uiLang: UiLang): string {
  if (review.toolId === 'general') {
    return review.toolName || 'General Website';
  }
  const matchedTool = TOOL_CATALOG.find((t) => t.id === review.toolId);
  if (matchedTool) {
    return matchedTool.title[uiLang];
  }
  return review.toolName;
}

export const UserReviewsSection: React.FC<UserReviewsSectionProps> = ({
  uiLang,
  userReviews,
  onOpenFeedbackModal,
}) => {
  const copy = pickLocalized(REVIEWS_SECTION_COPY, uiLang);
  const combinedReviews = [...userReviews, ...SEED_REVIEWS];

  return (
    <section
      aria-labelledby="sadhanbox-user-reviews-heading"
      className="w-full max-w-full box-border bg-white dark:bg-[#151B2E]/90 border border-indigo-200/80 dark:border-white/10 rounded-3xl p-4 sm:p-6 space-y-5 shadow-2xs"
    >
      {/* Header Row + Primary CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2
              id="sadhanbox-user-reviews-heading"
              className="text-lg sm:text-xl font-extrabold text-[#0F172A] dark:text-white break-words"
            >
              {copy.heading}
            </h2>
            <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm">
              <span className="inline-flex items-center gap-0.5" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className="w-4 h-4 fill-amber-400 text-amber-500" />
                ))}
              </span>
              <span className="font-extrabold text-[#0F172A] dark:text-white tabular-nums">
                4.8 ★ (28 Verified Reviews)
              </span>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 break-words">
            {copy.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenFeedbackModal}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-cyan-500 hover:brightness-110 rounded-xl transition-all cursor-pointer shadow-sm shrink-0"
        >
          <PenLine className="w-4 h-4 shrink-0 hidden sm:inline" aria-hidden="true" />
          <span>{copy.rateButtonLabel}</span>
        </button>
      </div>

      {/* 3-Column Responsive Testimonials Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        {combinedReviews.map((review) => {
          const toolLabel = getDisplayToolName(review, uiLang);
          return (
            <article
              key={review.id}
              className="min-w-0 box-border bg-indigo-50/45 dark:bg-[#0B0F19]/75 border border-indigo-200/75 dark:border-white/10 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div
                    className="flex items-center gap-0.5"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        aria-hidden="true"
                        className={`w-4 h-4 ${
                          star <= review.rating
                            ? 'fill-amber-400 text-amber-500'
                            : 'text-slate-300 dark:text-slate-600'
                        }`}
                      />
                    ))}
                  </div>
                  {review.isUserSubmitted && (
                    <span className="text-[11px] font-bold text-[#15803D] dark:text-emerald-400">
                      {copy.yourReviewLabel}
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed break-words">
                  “{review.comment}”
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200/80 dark:border-white/10 min-w-0">
                <div className="text-sm font-bold text-[#0F172A] dark:text-white break-words">
                  {review.reviewerName}
                </div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5 break-words">
                  <span>{toolLabel}</span>
                  {review.city ? (
                    <>
                      <span className="mx-1.5 text-slate-300 dark:text-slate-600" aria-hidden="true">
                        ·
                      </span>
                      <span>{review.city}</span>
                    </>
                  ) : null}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
