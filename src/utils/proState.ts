import { TemplateId } from '../types/biodata';

export type GlobalProPlan = 'free' | '49' | '299' | 'coupon';

export interface SadhanBoxProStatus {
  isPro: boolean;
  plan: GlobalProPlan;
  expiresAt: number | null;
  singleCredits: number;
  unlockedAt: number | null;
  paymentRef?: string;
  couponCode?: string;
}

export const STORAGE_KEY_PRO_STATUS = 'sadhanbox_pro_status';
const LEGACY_STORAGE_KEY_PRO = 'sadhanbox_pro_state_v1';

export const DEFAULT_PRO_STATUS: SadhanBoxProStatus = {
  isPro: false,
  plan: 'free',
  expiresAt: null,
  singleCredits: 0,
  unlockedAt: null,
};

export const ALL_VALID_COUPON_CODES = new Set([
  'FREE100',
  'SINGLE19',
  'SADHANPRO49',
  'PROPASS199',
  'PRO49',
  'PRO299',
  'PROPASS299',
  'SADHANPRO299',
]);

// Retained for backward-compatible exports
export const PRO_UNLOCK_CODES = ALL_VALID_COUPON_CODES;
export const SINGLE_UNLOCK_CODES = new Set(['FREE100', 'SINGLE19']);

export function isValidCouponCode(rawCode: string): boolean {
  const normalized = rawCode.trim().toUpperCase();
  return Boolean(normalized) && ALL_VALID_COUPON_CODES.has(normalized);
}

export function isProStatusActive(status: SadhanBoxProStatus): boolean {
  if (!status.isPro) return false;
  if (typeof status.expiresAt !== 'number' || !Number.isFinite(status.expiresAt)) {
    return false;
  }
  return Date.now() < status.expiresAt;
}

function normalizeStoredStatus(rawObj: Record<string, unknown>): SadhanBoxProStatus {
  const now = Date.now();
  let plan: GlobalProPlan = 'free';
  if (rawObj.plan === '49' || rawObj.plan === '299' || rawObj.plan === 'coupon') {
    plan = rawObj.plan;
  } else if (rawObj.plan === 'pro_monthly') {
    plan = '49';
  } else if (rawObj.plan === 'pro_yearly') {
    plan = '299';
  }

  const expiresAt =
    typeof rawObj.expiresAt === 'number' && Number.isFinite(rawObj.expiresAt)
      ? rawObj.expiresAt
      : null;

  const singleCredits =
    typeof rawObj.singleCredits === 'number' && rawObj.singleCredits > 0
      ? Math.floor(rawObj.singleCredits)
      : 0;

  const unlockedAt =
    typeof rawObj.unlockedAt === 'number' && Number.isFinite(rawObj.unlockedAt)
      ? rawObj.unlockedAt
      : null;

  const paymentRef = typeof rawObj.paymentRef === 'string' ? rawObj.paymentRef : undefined;
  const couponCode = typeof rawObj.couponCode === 'string' ? rawObj.couponCode : undefined;

  const hasUnexpiredPlan =
    plan !== 'free' && expiresAt !== null && now < expiresAt && rawObj.isPro !== false;

  if (!hasUnexpiredPlan) {
    return {
      isPro: false,
      plan: 'free',
      expiresAt: null,
      singleCredits,
      unlockedAt,
      paymentRef,
    };
  }

  return {
    isPro: true,
    plan,
    expiresAt,
    singleCredits,
    unlockedAt,
    paymentRef,
    couponCode,
  };
}

export function loadProStatus(): SadhanBoxProStatus {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PRO_STATUS);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const normalized = normalizeStoredStatus(parsed);
      // Clean up expired pro flag in storage
      if (parsed.isPro && !normalized.isPro) {
        saveProStatus(normalized);
      }
      return normalized;
    }

    // One-time migration from legacy storage key if present
    const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY_PRO);
    if (legacyRaw) {
      const legacyParsed = JSON.parse(legacyRaw) as Record<string, unknown>;
      const migrated = normalizeStoredStatus(legacyParsed);
      if (migrated.isPro || migrated.singleCredits > 0) {
        saveProStatus(migrated);
      }
      return migrated;
    }

    return DEFAULT_PRO_STATUS;
  } catch {
    return DEFAULT_PRO_STATUS;
  }
}

export function saveProStatus(status: SadhanBoxProStatus): void {
  try {
    localStorage.setItem(STORAGE_KEY_PRO_STATUS, JSON.stringify(status));
  } catch {
    // Ignore storage quota errors
  }
}

export function activateGlobalProPass(
  plan: '49' | '299' | 'coupon',
  options?: { paymentRef?: string; couponCode?: string }
): SadhanBoxProStatus {
  const now = Date.now();
  const durationMs =
    plan === '299'
      ? 365 * 24 * 60 * 60 * 1000
      : 30 * 24 * 60 * 60 * 1000;
  const current = loadProStatus();
  const next: SadhanBoxProStatus = {
    ...current,
    isPro: true,
    plan,
    expiresAt: now + durationMs,
    unlockedAt: now,
    paymentRef: options?.paymentRef ?? current.paymentRef,
    couponCode: options?.couponCode ?? current.couponCode,
  };
  saveProStatus(next);
  return next;
}

export function addSingleProCredit(paymentRef?: string): SadhanBoxProStatus {
  const current = loadProStatus();
  const next: SadhanBoxProStatus = {
    ...current,
    singleCredits: current.singleCredits + 1,
    unlockedAt: Date.now(),
    paymentRef,
  };
  saveProStatus(next);
  return next;
}

export function consumeSingleProCredit(): SadhanBoxProStatus {
  const current = loadProStatus();
  const next: SadhanBoxProStatus = {
    ...current,
    singleCredits: Math.max(0, current.singleCredits - 1),
  };
  saveProStatus(next);
  return next;
}

// Royal / Golden & Luxury Pro Templates (unlocked with All-Tools Pro Pass or Coupon)
const PRO_TEMPLATE_IDS = new Set<string>([
  'royal-gold',
  'paithani',
  'emerald-ivory',
  'kumkum-maroon',
  'saffron-maratha',
  'modern-bronze-top-bar',
  'modern-bronze-split-card',
  'modern-obsidian-left-sidebar',
  'modern-sapphire-geometric-corner',
]);

export function isTemplatePro(id: TemplateId): boolean {
  return PRO_TEMPLATE_IDS.has(id);
}

// Legacy aliases so any existing callers compile cleanly
export type ProState = SadhanBoxProStatus;
export const loadProState = loadProStatus;
export const saveProState = saveProStatus;
export const isProActive = isProStatusActive;
