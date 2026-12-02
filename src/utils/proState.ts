import { TemplateId } from '../types/biodata';

export const FREE_PROMO_END_ISO = '2027-01-01T00:00:00';
export const IS_FREE_PROMO_ACTIVE = new Date() < new Date(FREE_PROMO_END_ISO);

export function isFreePromoActive(now: Date = new Date()): boolean {
  return now < new Date(FREE_PROMO_END_ISO);
}

export type GlobalProPlan = 'free' | '49' | '299' | 'coupon';

export interface SadhanBoxProStatus {
  isPro: boolean;
  plan: GlobalProPlan;
  expiresAt: number | null;
  singleCredits: number;
  unlockedAt: number | null;
  paymentRef?: string;
  couponCode?: string;
  recoveryKey?: string;
}

export const STORAGE_KEY_PRO_PASS_EXPIRY = 'sadhanbox_pro_pass_expiry';
export const STORAGE_KEY_RECOVERY_KEY = 'sadhanbox_recovery_key';
export const STORAGE_KEY_PRO_STATUS = STORAGE_KEY_PRO_PASS_EXPIRY;
const LEGACY_STORAGE_KEYS = ['sadhanbox_pro_status', 'sadhanbox_pro_state_v1'];

const MS_PER_DAY = 24 * 60 * 60 * 1000;
export const PLAN_30_DAYS_MS = 30 * MS_PER_DAY;
export const PLAN_365_DAYS_MS = 365 * MS_PER_DAY;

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

export const PRO_UNLOCK_CODES = ALL_VALID_COUPON_CODES;
export const SINGLE_UNLOCK_CODES = new Set(['FREE100', 'SINGLE19']);

const RECOVERY_HASH_SECRET = 'SBX_PRO_2026_9K4M_KOLHAPUR_TAMPER_GUARD';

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

function fnv1aMix(input: string, seed: number): number {
  let hash = seed >>> 0;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b) >>> 0;
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 0xc2b2ae35) >>> 0;
  hash ^= hash >>> 16;
  return hash >>> 0;
}

export function computeRecoveryChecksum(
  prefix: 'SB30' | 'SB365',
  expiryTimestamp: number
): string {
  const payload = `${prefix}:${expiryTimestamp}:${RECOVERY_HASH_SECRET}`;
  const partA = fnv1aMix(payload, 0x811c9dc5).toString(16).toUpperCase().padStart(8, '0');
  const partB = fnv1aMix(`${expiryTimestamp}:${prefix}:${RECOVERY_HASH_SECRET}`, 0x9e3779b1)
    .toString(16)
    .toUpperCase()
    .padStart(8, '0');
  return `${partA.slice(0, 5)}${partB.slice(0, 5)}`;
}

export function generateRecoveryKey(plan: '49' | '299', expiryTimestamp: number): string {
  const prefix: 'SB30' | 'SB365' = plan === '299' ? 'SB365' : 'SB30';
  const checksum = computeRecoveryChecksum(prefix, expiryTimestamp);
  return `${prefix}-${expiryTimestamp}-${checksum}`;
}

export type RecoveryKeyVerification =
  | { kind: 'not_recovery_key' }
  | { kind: 'invalid' }
  | { kind: 'expired'; message: string }
  | {
      kind: 'valid';
      plan: '49' | '299';
      expiresAt: number;
      recoveryKey: string;
    };

export function verifyRecoveryKey(rawCode: string): RecoveryKeyVerification {
  const normalized = rawCode.trim().toUpperCase();
  const match = /^(SB30|SB365)-(\d{10,16})-([A-Z0-9]{6,16})$/.exec(normalized);
  if (!match) {
    return { kind: 'not_recovery_key' };
  }

  const prefix = match[1] as 'SB30' | 'SB365';
  const expiryTimestamp = Number(match[2]);
  const suppliedChecksum = match[3];

  if (!Number.isSafeInteger(expiryTimestamp) || expiryTimestamp <= 0) {
    return { kind: 'invalid' };
  }

  const expectedChecksum = computeRecoveryChecksum(prefix, expiryTimestamp);
  if (suppliedChecksum !== expectedChecksum) {
    return { kind: 'invalid' };
  }

  if (Date.now() >= expiryTimestamp) {
    return {
      kind: 'expired',
      message: 'This recovery key has expired. Please purchase a new pass.',
    };
  }

  return {
    kind: 'valid',
    plan: prefix === 'SB365' ? '299' : '49',
    expiresAt: expiryTimestamp,
    recoveryKey: normalized,
  };
}

function inferPlanFromExpiry(expiryTimestamp: number, recoveryKey?: string): GlobalProPlan {
  if (recoveryKey?.startsWith('SB365-')) return '299';
  if (recoveryKey?.startsWith('SB30-')) return '49';
  const remainingMs = expiryTimestamp - Date.now();
  return remainingMs > PLAN_30_DAYS_MS + MS_PER_DAY ? '299' : '49';
}

function normalizeStoredStatus(
  rawObj: Record<string, unknown>,
  storedRecoveryKey?: string
): SadhanBoxProStatus {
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
  const recoveryKey =
    typeof rawObj.recoveryKey === 'string' && rawObj.recoveryKey.trim()
      ? rawObj.recoveryKey.trim().toUpperCase()
      : storedRecoveryKey;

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
    recoveryKey,
  };
}

function readSavedRecoveryKey(): string | undefined {
  try {
    const rawKey = localStorage.getItem(STORAGE_KEY_RECOVERY_KEY)?.trim().toUpperCase();
    return rawKey || undefined;
  } catch {
    return undefined;
  }
}

function parseRawStoredValue(
  raw: string,
  storedRecoveryKey?: string
): { status: SadhanBoxProStatus; needsNormalizeSave: boolean } {
  const trimmed = raw.trim();
  if (/^\d{10,16}$/.test(trimmed)) {
    const expiry = Number(trimmed);
    if (Number.isFinite(expiry) && Date.now() < expiry) {
      return {
        status: {
          isPro: true,
          plan: inferPlanFromExpiry(expiry, storedRecoveryKey),
          expiresAt: expiry,
          singleCredits: 0,
          unlockedAt: null,
          recoveryKey: storedRecoveryKey,
        },
        needsNormalizeSave: false,
      };
    }
    return { status: DEFAULT_PRO_STATUS, needsNormalizeSave: true };
  }

  const parsed = JSON.parse(trimmed) as Record<string, unknown>;
  return {
    status: normalizeStoredStatus(parsed, storedRecoveryKey),
    needsNormalizeSave: true,
  };
}

export function saveProStatus(status: SadhanBoxProStatus): void {
  try {
    for (const legacyKey of LEGACY_STORAGE_KEYS) {
      localStorage.removeItem(legacyKey);
    }

    const activeExpiry =
      status.isPro && typeof status.expiresAt === 'number' && Date.now() < status.expiresAt
        ? Math.floor(status.expiresAt)
        : null;

    if (activeExpiry === null) {
      localStorage.removeItem(STORAGE_KEY_PRO_PASS_EXPIRY);
      localStorage.removeItem(STORAGE_KEY_RECOVERY_KEY);
      return;
    }

    localStorage.setItem(STORAGE_KEY_PRO_PASS_EXPIRY, String(activeExpiry));

    if (status.recoveryKey?.trim()) {
      localStorage.setItem(STORAGE_KEY_RECOVERY_KEY, status.recoveryKey.trim().toUpperCase());
    } else {
      localStorage.removeItem(STORAGE_KEY_RECOVERY_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function loadProStatus(): SadhanBoxProStatus {
  try {
    const savedRecoveryKey = readSavedRecoveryKey();
    const raw = localStorage.getItem(STORAGE_KEY_PRO_PASS_EXPIRY);
    if (raw) {
      const { status, needsNormalizeSave } = parseRawStoredValue(raw, savedRecoveryKey);
      if (needsNormalizeSave) {
        saveProStatus(status);
      }
      return status;
    }

    for (const legacyKey of LEGACY_STORAGE_KEYS) {
      const legacyRaw = localStorage.getItem(legacyKey);
      if (legacyRaw) {
        const { status } = parseRawStoredValue(legacyRaw, savedRecoveryKey);
        saveProStatus(status);
        return status;
      }
    }

    return DEFAULT_PRO_STATUS;
  } catch {
    return DEFAULT_PRO_STATUS;
  }
}

export function activateGlobalProPass(
  plan: '49' | '299' | 'coupon',
  options?: { paymentRef?: string; couponCode?: string }
): SadhanBoxProStatus {
  const now = Date.now();
  const durationMs = plan === '299' ? PLAN_365_DAYS_MS : PLAN_30_DAYS_MS;
  const expiresAt = now + durationMs;
  const recoveryKey =
    plan === '49' || plan === '299' ? generateRecoveryKey(plan, expiresAt) : undefined;
  const current = loadProStatus();
  const next: SadhanBoxProStatus = {
    ...current,
    isPro: true,
    plan,
    expiresAt,
    unlockedAt: now,
    paymentRef: options?.paymentRef ?? current.paymentRef,
    couponCode: options?.couponCode ?? (plan === 'coupon' ? current.couponCode : undefined),
    recoveryKey,
  };
  saveProStatus(next);
  return next;
}

export function restoreProPassFromRecovery(
  plan: '49' | '299',
  expiresAt: number,
  recoveryKey: string
): SadhanBoxProStatus {
  const current = loadProStatus();
  const next: SadhanBoxProStatus = {
    ...current,
    isPro: true,
    plan,
    expiresAt,
    unlockedAt: Date.now(),
    paymentRef: recoveryKey,
    recoveryKey,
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

export type ProState = SadhanBoxProStatus;
export const loadProState = loadProStatus;
export const saveProState = saveProStatus;
export const isProActive = isProStatusActive;
