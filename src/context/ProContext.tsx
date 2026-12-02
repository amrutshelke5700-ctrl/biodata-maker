import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  DEFAULT_PRO_STATUS,
  GlobalProPlan,
  IS_FREE_PROMO_ACTIVE,
  STORAGE_KEY_PRO_PASS_EXPIRY,
  STORAGE_KEY_RECOVERY_KEY,
  SadhanBoxProStatus,
  activateGlobalProPass,
  addSingleProCredit as addSingleCreditInStorage,
  consumeSingleProCredit as consumeSingleCreditInStorage,
  isProStatusActive,
  isValidCouponCode,
  loadProStatus,
  restoreProPassFromRecovery,
  saveProStatus,
  verifyRecoveryKey,
} from '../utils/proState';
import { trackEvent } from '../utils/gtm';

export type ApplyUnlockResult =
  | { ok: true; status: SadhanBoxProStatus; kind: 'coupon' | 'recovery' }
  | { ok: false; reason: 'expired' | 'invalid'; message?: string };

export interface ProContextValue {
  status: SadhanBoxProStatus;
  isPro: boolean;
  plan: GlobalProPlan;
  expiresAt: number | null;
  recoveryKey?: string;
  singleCredits: number;
  unlockProPass: (plan: '49' | '299', paymentRef?: string) => SadhanBoxProStatus;
  applyCouponCode: (rawCode: string, selectedPlan?: string) => ApplyUnlockResult;
  grantSingleCredit: (paymentRef?: string) => SadhanBoxProStatus;
  consumeSingleCredit: () => SadhanBoxProStatus;
  refreshProStatus: () => void;
  setProStatus: (next: SadhanBoxProStatus) => void;
  resetProStatus: () => void;
}

const PRO_STATUS_CHANGED_EVENT = 'sadhanbox:pro-status-changed';

const ProContext = createContext<ProContextValue>({
  status: DEFAULT_PRO_STATUS,
  isPro: false,
  plan: 'free',
  expiresAt: null,
  recoveryKey: undefined,
  singleCredits: 0,
  unlockProPass: (plan, paymentRef) => activateGlobalProPass(plan, { paymentRef }),
  applyCouponCode: () => ({ ok: false, reason: 'invalid' }),
  grantSingleCredit: (paymentRef) => addSingleCreditInStorage(paymentRef),
  consumeSingleCredit: () => consumeSingleCreditInStorage(),
  refreshProStatus: () => undefined,
  setProStatus: () => undefined,
  resetProStatus: () => undefined,
});

export const ProProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [status, setStatus] = useState<SadhanBoxProStatus>(loadProStatus);

  const broadcastUpdate = useCallback((next: SadhanBoxProStatus) => {
    setStatus(next);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(PRO_STATUS_CHANGED_EVENT, { detail: next }));
    }
  }, []);

  const refreshProStatus = useCallback(() => {
    setStatus(loadProStatus());
  }, []);

  // Keep all tabs & components synchronized with sadhanbox_pro_pass_expiry & sadhanbox_recovery_key
  useEffect(() => {
    const syncFromStorage = () => {
      setStatus(loadProStatus());
    };

    const handleStorage = (event: StorageEvent) => {
      if (
        event.key === null ||
        event.key === STORAGE_KEY_PRO_PASS_EXPIRY ||
        event.key === STORAGE_KEY_RECOVERY_KEY
      ) {
        syncFromStorage();
      }
    };

    const handleCustomSync = () => {
      syncFromStorage();
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener(PRO_STATUS_CHANGED_EVENT, handleCustomSync);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener(PRO_STATUS_CHANGED_EVENT, handleCustomSync);
    };
  }, []);

  // Automatically expire Pro status if expiresAt is reached during an active session
  useEffect(() => {
    if (!status.isPro || typeof status.expiresAt !== 'number') return;
    const remainingMs = status.expiresAt - Date.now();
    if (remainingMs <= 0) {
      const expired: SadhanBoxProStatus = {
        ...status,
        isPro: false,
        plan: 'free',
        expiresAt: null,
        recoveryKey: undefined,
      };
      saveProStatus(expired);
      setStatus(expired);
      return;
    }

    const cappedDelay = Math.min(remainingMs, 2_000_000_000);
    const timer = window.setTimeout(() => {
      setStatus(loadProStatus());
    }, cappedDelay);
    return () => window.clearTimeout(timer);
  }, [status]);

  const unlockProPass = useCallback(
    (plan: '49' | '299', paymentRef?: string): SadhanBoxProStatus => {
      const next = activateGlobalProPass(plan, { paymentRef });
      broadcastUpdate(next);
      return next;
    },
    [broadcastUpdate]
  );

  const applyCouponCode = useCallback(
    (rawCode: string, selectedPlan = 'all_tools_pro_pass'): ApplyUnlockResult => {
      const recoveryCheck = verifyRecoveryKey(rawCode);
      if (recoveryCheck.kind === 'expired') {
        return { ok: false, reason: 'expired', message: recoveryCheck.message };
      }
      if (recoveryCheck.kind === 'invalid') {
        return { ok: false, reason: 'invalid' };
      }
      if (recoveryCheck.kind === 'valid') {
        const restored = restoreProPassFromRecovery(
          recoveryCheck.plan,
          recoveryCheck.expiresAt,
          recoveryCheck.recoveryKey
        );
        broadcastUpdate(restored);
        trackEvent('recovery_key_restored', {
          plan_selected: recoveryCheck.plan === '299' ? 'pro_pass_1_year' : 'pro_pass_30_days',
        });
        return { ok: true, status: restored, kind: 'recovery' };
      }

      const normalized = rawCode.trim().toUpperCase();
      if (!isValidCouponCode(normalized)) {
        return { ok: false, reason: 'invalid' };
      }
      const next = activateGlobalProPass('coupon', {
        paymentRef: `CODE-${normalized}`,
        couponCode: normalized,
      });
      broadcastUpdate(next);
      trackEvent('promo_code_used', {
        promo_code: normalized,
        plan_selected: selectedPlan,
      });
      return { ok: true, status: next, kind: 'coupon' };
    },
    [broadcastUpdate]
  );

  const grantSingleCredit = useCallback(
    (paymentRef?: string): SadhanBoxProStatus => {
      const next = addSingleCreditInStorage(paymentRef);
      broadcastUpdate(next);
      return next;
    },
    [broadcastUpdate]
  );

  const consumeSingleCredit = useCallback((): SadhanBoxProStatus => {
    const next = consumeSingleCreditInStorage();
    broadcastUpdate(next);
    return next;
  }, [broadcastUpdate]);

  const setProStatus = useCallback(
    (next: SadhanBoxProStatus) => {
      saveProStatus(next);
      broadcastUpdate(next);
    },
    [broadcastUpdate]
  );

  const resetProStatus = useCallback(() => {
    saveProStatus(DEFAULT_PRO_STATUS);
    broadcastUpdate(DEFAULT_PRO_STATUS);
  }, [broadcastUpdate]);

  const isPro = IS_FREE_PROMO_ACTIVE || isProStatusActive(status);

  const value = useMemo<ProContextValue>(
    () => ({
      status,
      isPro,
      plan: IS_FREE_PROMO_ACTIVE ? 'free' : isPro ? status.plan : 'free',
      expiresAt: IS_FREE_PROMO_ACTIVE ? null : isPro ? status.expiresAt : null,
      recoveryKey: IS_FREE_PROMO_ACTIVE ? undefined : isPro ? status.recoveryKey : undefined,
      singleCredits: status.singleCredits,
      unlockProPass,
      applyCouponCode,
      grantSingleCredit,
      consumeSingleCredit,
      refreshProStatus,
      setProStatus,
      resetProStatus,
    }),
    [
      status,
      isPro,
      unlockProPass,
      applyCouponCode,
      grantSingleCredit,
      consumeSingleCredit,
      refreshProStatus,
      setProStatus,
      resetProStatus,
    ]
  );

  return <ProContext.Provider value={value}>{children}</ProContext.Provider>;
};

export function useProStatus(): ProContextValue {
  return useContext(ProContext);
}
