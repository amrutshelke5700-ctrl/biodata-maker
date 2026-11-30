export interface UserReview {
  id: string;
  rating: number;
  toolId: string;
  toolName: string;
  reviewerName: string;
  city: string;
  comment: string;
  createdAt: string;
  isUserSubmitted?: boolean;
}

const REVIEWS_STORAGE_KEY = 'sadhanbox_user_reviews_v1';
export const FEEDBACK_EMAIL_TO = 'sadhanboxtool@gmail.com';
export const FEEDBACK_MODAL_EVENT = 'sadhanbox:open-feedback';

export function requestOpenFeedbackModal(toolId?: string): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<{ toolId?: string }>(FEEDBACK_MODAL_EVENT, {
      detail: { toolId },
    })
  );
}

export const SEED_REVIEWS: UserReview[] = [
  {
    id: 'seed-rohan-pune',
    rating: 5,
    toolId: 'biodata-maker',
    toolName: 'Biodata Maker',
    reviewerName: 'Rohan Kulkarni',
    city: 'Pune',
    comment:
      'Made my Marathi marriage biodata with a traditional Paithani border in just 4 minutes. Clean A4 PDF with zero sign-up or server upload.',
    createdAt: '2026-02-14T10:30:00.000Z',
  },
  {
    id: 'seed-sneha-jaipur',
    rating: 5,
    toolId: 'resume-maker',
    toolName: 'Resume Maker',
    reviewerName: 'Sneha Sharma',
    city: 'Jaipur',
    comment:
      'Updated my job resume directly on my phone with live A4 preview. The typography looks crisp and it downloaded cleanly in seconds.',
    createdAt: '2026-02-19T14:15:00.000Z',
  },
  {
    id: 'seed-rajesh-ahmedabad',
    rating: 5,
    toolId: 'pdf-compressor',
    toolName: 'PDF Compressor',
    reviewerName: 'Rajesh Patel',
    city: 'Ahmedabad',
    comment:
      'Needed to shrink a 6 MB scanned document below 500 KB for an online portal form. Worked fast right inside Chrome without uploading my file.',
    createdAt: '2026-02-24T09:05:00.000Z',
  },
];

function isValidReview(item: unknown): item is UserReview {
  if (!item || typeof item !== 'object') return false;
  const r = item as Record<string, unknown>;
  return (
    typeof r.id === 'string' &&
    typeof r.rating === 'number' &&
    r.rating >= 1 &&
    r.rating <= 5 &&
    typeof r.toolName === 'string' &&
    typeof r.comment === 'string' &&
    r.comment.trim().length > 0
  );
}

export function loadSavedUserReviews(): UserReview[] {
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidReview).map((r) => ({
      ...r,
      isUserSubmitted: true,
    }));
  } catch {
    return [];
  }
}

export function saveUserReview(input: {
  rating: number;
  toolId: string;
  toolName: string;
  reviewerName?: string;
  city?: string;
  comment: string;
}): { savedReview: UserReview; allUserReviews: UserReview[] } {
  const clampedRating = Math.min(5, Math.max(1, Math.round(input.rating)));
  const cleanName = input.reviewerName?.trim() || 'SadhanBox User';
  const cleanCity = input.city?.trim() || '';
  const cleanComment = input.comment.trim();
  const cleanToolName = input.toolName.trim() || 'General Website';

  const savedReview: UserReview = {
    id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    rating: clampedRating,
    toolId: input.toolId || 'general',
    toolName: cleanToolName,
    reviewerName: cleanName,
    city: cleanCity,
    comment: cleanComment,
    createdAt: new Date().toISOString(),
    isUserSubmitted: true,
  };

  const existing = loadSavedUserReviews();
  const updated = [savedReview, ...existing].slice(0, 20);
  try {
    localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota issues while returning in-memory state
  }

  return {
    savedReview,
    allUserReviews: updated,
  };
}

export function buildFeedbackMailtoUrl(review: {
  rating: number;
  toolName: string;
  reviewerName?: string;
  city?: string;
  comment: string;
}): string {
  const cleanName = review.reviewerName?.trim() || 'Anonymous';
  const cleanCity = review.city?.trim();
  const starsText = `${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)} (${review.rating}/5)`;

  const subject = `SadhanBox Review: ${review.rating}/5 Stars - ${review.toolName}`;
  const bodyLines = [
    'Hello SadhanBox Team,',
    '',
    'Here is my review & feedback for SadhanBox:',
    '',
    `Rating: ${starsText}`,
    `Tool: ${review.toolName}`,
    `Name: ${cleanName}`,
    ...(cleanCity ? [`City: ${cleanCity}`] : []),
    '',
    'Feedback / Review:',
    review.comment.trim(),
    '',
    'Sent via sadhanbox.in',
  ];

  return `mailto:${FEEDBACK_EMAIL_TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    bodyLines.join('\n')
  )}`;
}
