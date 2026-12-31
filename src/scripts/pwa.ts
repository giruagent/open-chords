export {};

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const base = import.meta.env.BASE_URL;

// 1. Register Service Worker for offline PWA support
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${base}sw.js`, { scope: base }).catch(() => {
      // Ignore registration failure in restricted environments
    });
  });
}

// 2. Install PWA button (native beforeinstallprompt + iOS Safari dialog fallback)
const installBtn = document.querySelector<HTMLButtonElement>('#pwa-install-btn');
const iosDialog = document.querySelector<HTMLDialogElement>('#pwa-ios-dialog');
const isStandalone =
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;
const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);

let deferredPrompt: BeforeInstallPromptEvent | null = null;

if (installBtn && !isStandalone) {
  // Show install hint on iOS Safari even though it does not fire beforeinstallprompt
  if (isIos) {
    installBtn.hidden = false;
  }

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    installBtn.hidden = false;
  });

  installBtn.addEventListener('click', async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        installBtn.hidden = true;
      }
      deferredPrompt = null;
      return;
    }

    if (iosDialog && typeof iosDialog.showModal === 'function') {
      iosDialog.showModal();
    }
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    installBtn.hidden = true;
  });
}

// 3. Theme toggle following Modern Web Guidance dark-mode-toggle semantics
const themeBtn = document.querySelector<HTMLButtonElement>('#theme-toggle');
const schemeMeta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');

function getSystemScheme(): 'light' | 'dark' {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getStoredScheme(): 'light' | 'dark' | null {
  try {
    const val = localStorage.getItem('color-scheme');
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

function applyScheme(stored: 'light' | 'dark' | null) {
  if (schemeMeta) {
    schemeMeta.content = stored ?? 'light dark';
  }
  const effective = stored ?? getSystemScheme();
  const themeColorMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (themeColorMeta) {
    themeColorMeta.content = effective === 'dark' ? '#0d1b20' : '#113946';
  }
}

if (themeBtn) {
  applyScheme(getStoredScheme());

  themeBtn.addEventListener('click', () => {
    const system = getSystemScheme();
    const current = getStoredScheme() ?? system;
    const target: 'light' | 'dark' = current === 'dark' ? 'light' : 'dark';

    try {
      if (target === system) {
        localStorage.removeItem('color-scheme');
        applyScheme(null);
      } else {
        localStorage.setItem('color-scheme', target);
        applyScheme(target);
      }
    } catch {
      applyScheme(target);
    }
  });

  window.addEventListener('storage', (event) => {
    if (event.key === 'color-scheme') {
      applyScheme(getStoredScheme());
    }
  });
}

// 4. Site-wide scroll experience: CSS scroll-timeline fallback + Back-to-top button
const progressBar = document.querySelector<HTMLElement>('#scroll-progress');
const backToTopBtn = document.querySelector<HTMLButtonElement>('#back-to-top');
const supportsScrollTimeline =
  typeof CSS !== 'undefined' && CSS.supports('animation-timeline', 'scroll()');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function updateScrollUi() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const scrolled = window.scrollY;

  if (progressBar && (!supportsScrollTimeline || prefersReducedMotion)) {
    const ratio = scrollable > 0 ? Math.min(1, Math.max(0, scrolled / scrollable)) : 0;
    progressBar.style.transform = `scaleX(${ratio})`;
  }

  if (backToTopBtn) {
    const shouldShow = scrolled > 420;
    backToTopBtn.hidden = !shouldShow;
  }
}

window.addEventListener('scroll', updateScrollUi, { passive: true });
window.addEventListener('resize', updateScrollUi, { passive: true });
updateScrollUi();

backToTopBtn?.addEventListener('click', () => {
  window.scrollTo({
    top: 0,
    behavior: prefersReducedMotion ? 'auto' : 'smooth',
  });
});
