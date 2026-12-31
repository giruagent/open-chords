import { t } from '../lib/i18n';

export const WAKE_LOCK_STORAGE_KEY = 'open-chords-keep-awake';

interface NavigatorWithStandalone extends Navigator {
  standalone?: boolean;
}

let sentinel: WakeLockSentinel | null = null;
let requestInFlight: Promise<boolean> | null = null;
let gestureRetryArmed = false;
let initialized = false;
const activeHolds = new Set<string>();

export function isStandalonePwa(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = navigator as NavigatorWithStandalone;
  return (
    window.matchMedia?.('(display-mode: standalone)').matches === true ||
    window.matchMedia?.('(display-mode: fullscreen)').matches === true ||
    nav.standalone === true
  );
}

export function isWakeLockSupported(): boolean {
  if (typeof navigator === 'undefined') return false;
  return 'wakeLock' in navigator && typeof navigator.wakeLock?.request === 'function';
}

export function getStoredWakeLockPref(): 'on' | 'off' | null {
  try {
    const val = localStorage.getItem(WAKE_LOCK_STORAGE_KEY);
    return val === 'on' || val === 'off' ? val : null;
  } catch {
    return null;
  }
}

/**
 * In installed PWA (standalone) mode, keep-awake defaults to ON unless the user
 * explicitly turns it off. In a regular browser tab it defaults to OFF until enabled.
 */
export function getUserWakeLockPref(): boolean {
  const stored = getStoredWakeLockPref();
  if (stored === 'on') return true;
  if (stored === 'off') return false;
  return isStandalonePwa();
}

export function isWakeLockDesired(): boolean {
  return getUserWakeLockPref() || activeHolds.size > 0;
}

export function isWakeLockActive(): boolean {
  return Boolean(sentinel && !sentinel.released);
}

function syncUi() {
  if (typeof document === 'undefined') return;
  const supported = isWakeLockSupported();
  const userEnabled = getUserWakeLockPref();
  const desired = isWakeLockDesired();
  const active = isWakeLockActive();

  document.documentElement.dataset.wakeLock = active
    ? 'active'
    : desired
      ? 'armed'
      : 'off';

  const toggles = document.querySelectorAll<HTMLButtonElement>('[data-wake-toggle]');
  for (const btn of toggles) {
    btn.hidden = !supported;
    if (!supported) continue;

    btn.setAttribute('aria-pressed', String(desired));
    btn.classList.toggle('is-active', desired);
    btn.classList.toggle('is-held', active);

    const titleText = desired ? t('wake.titleOn') : t('wake.titleOff');
    btn.title = titleText;
    btn.setAttribute('aria-label', titleText);

    const statePill = btn.querySelector<HTMLElement>('[data-wake-state]');
    if (statePill) {
      statePill.textContent = desired ? t('wake.on') : t('wake.off');
    }
  }

  window.dispatchEvent(
    new CustomEvent('open-chords:wake-change', {
      detail: {
        supported,
        standalone: isStandalonePwa(),
        userEnabled,
        desired,
        active,
        holds: Array.from(activeHolds),
      },
    }),
  );
}

function armGestureRetry() {
  if (gestureRetryArmed || typeof document === 'undefined') return;
  gestureRetryArmed = true;

  const retry = () => {
    gestureRetryArmed = false;
    window.removeEventListener('pointerdown', retry);
    window.removeEventListener('keydown', retry);
    if (isWakeLockDesired() && !isWakeLockActive()) {
      void syncWakeLock();
    }
  };

  window.addEventListener('pointerdown', retry, { passive: true, once: true });
  window.addEventListener('keydown', retry, { passive: true, once: true });
}

async function acquireSentinel(): Promise<boolean> {
  if (!isWakeLockSupported()) return false;
  if (document.visibilityState !== 'visible') return false;
  if (sentinel && !sentinel.released) return true;
  if (requestInFlight) return requestInFlight;

  requestInFlight = (async () => {
    try {
      const next = await navigator.wakeLock.request('screen');
      sentinel = next;
      next.addEventListener('release', () => {
        if (sentinel === next) {
          sentinel = null;
        }
        syncUi();
      });
      syncUi();
      return true;
    } catch {
      // Browser may require a user gesture or Low Power Mode may deny the lock.
      armGestureRetry();
      syncUi();
      return false;
    } finally {
      requestInFlight = null;
    }
  })();

  return requestInFlight;
}

async function releaseSentinel(): Promise<void> {
  if (!sentinel) {
    syncUi();
    return;
  }
  const current = sentinel;
  sentinel = null;
  try {
    if (!current.released) {
      await current.release();
    }
  } catch {
    // Ignore release errors when already released by OS
  }
  syncUi();
}

export async function syncWakeLock(): Promise<boolean> {
  if (!isWakeLockSupported()) {
    syncUi();
    return false;
  }
  if (isWakeLockDesired()) {
    return acquireSentinel();
  }
  await releaseSentinel();
  return false;
}

export async function setUserWakeLockPref(enabled: boolean): Promise<boolean> {
  try {
    localStorage.setItem(WAKE_LOCK_STORAGE_KEY, enabled ? 'on' : 'off');
  } catch {
    // Ignore storage errors in restricted contexts
  }
  return syncWakeLock();
}

export async function toggleUserWakeLock(): Promise<boolean> {
  const next = !getUserWakeLockPref();
  return setUserWakeLockPref(next);
}

export async function acquireWakeLockHold(source: string): Promise<void> {
  activeHolds.add(source);
  await syncWakeLock();
}

export async function releaseWakeLockHold(source: string): Promise<void> {
  activeHolds.delete(source);
  await syncWakeLock();
}

export function initWakeLock(): void {
  if (initialized || typeof window === 'undefined') {
    syncUi();
    return;
  }
  initialized = true;

  // Bind all toggle buttons (header, mobile menu, chart dock)
  for (const btn of document.querySelectorAll<HTMLButtonElement>('[data-wake-toggle]')) {
    btn.addEventListener('click', () => {
      const next = !isWakeLockDesired();
      if (!next) {
        activeHolds.clear();
        void setUserWakeLockPref(false);
      } else {
        void setUserWakeLockPref(true);
      }
    });
  }

  // Re-acquire lock automatically whenever returning to the app/tab
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && isWakeLockDesired()) {
      void syncWakeLock();
    }
  });

  window.addEventListener('pageshow', () => {
    if (isWakeLockDesired()) {
      void syncWakeLock();
    }
  });

  window.addEventListener('focus', () => {
    if (isWakeLockDesired() && !isWakeLockActive()) {
      void syncWakeLock();
    }
  });

  // Sync across tabs/windows when preference changes
  window.addEventListener('storage', (event) => {
    if (event.key === WAKE_LOCK_STORAGE_KEY) {
      void syncWakeLock();
    }
  });

  // Re-render localized button titles/states when language changes
  window.addEventListener('open-chords:lang-change', () => {
    syncUi();
  });

  // Initial sync & auto-acquire (defaults to ON when running as installed PWA)
  syncUi();
  if (isWakeLockDesired()) {
    void syncWakeLock();
  }
}
