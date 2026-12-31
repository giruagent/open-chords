import {
  applyTranslations,
  getActiveLocale,
  isLocale,
  setLocale,
  STORAGE_KEY as LANG_STORAGE_KEY,
} from '../lib/i18n';
import { initAllSearchableSelects } from './searchable-select';
import { initWakeLock } from './wake-lock';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const base = import.meta.env.BASE_URL;

// 0. Initialize multilingual interface (OS default + manual switcher) & searchable selects
const initialLocale = getActiveLocale();
document.documentElement.lang = initialLocale;
document.documentElement.dataset.i18nReady = '1';
applyTranslations(document, initialLocale);
initAllSearchableSelects(document);
initWakeLock();

// 1. Register Service Worker for offline PWA support
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${base}sw.js`, { scope: base }).catch(() => {
      // Ignore registration failure in restricted environments
    });
  });
}

// 2. Responsive site navigation (single semantic tree: native popover when narrow, inline when wide)
const siteHeader = document.querySelector<HTMLElement>('#site-header');
const headerInner = document.querySelector<HTMLElement>('#header-inner');
const menuBtn = document.querySelector<HTMLButtonElement>('#menu-button');
const menuCloseBtn = document.querySelector<HTMLButtonElement>('#menu-close-btn');
const siteMenu = document.querySelector<HTMLElement>('#site-menu');
const siteNavList = document.querySelector<HTMLElement>('#site-nav-list');
const supportsPopover =
  typeof HTMLElement !== 'undefined' && Object.hasOwn(HTMLElement.prototype, 'popover');

function isSiteMenuOpen(): boolean {
  if (!siteMenu) return false;
  if (supportsPopover) {
    try {
      return siteMenu.matches(':popover-open');
    } catch {
      return false;
    }
  }
  return siteMenu.classList.contains(':popover-open');
}

function closeSiteMenu() {
  if (!siteMenu || !isSiteMenuOpen()) return;
  if (supportsPopover && typeof siteMenu.hidePopover === 'function') {
    try {
      siteMenu.hidePopover();
    } catch {
      // Ignore if not currently a popover
    }
  } else {
    siteMenu.classList.remove(':popover-open');
    menuBtn?.setAttribute('aria-expanded', 'false');
  }
}

if (siteHeader && headerInner && menuBtn && siteMenu) {
  let lastCollapsedWidth = 0;
  let initialized = false;

  const syncNavLayout = (force = false) => {
    const headerWidth = siteHeader.getBoundingClientRect().width;
    const currentlyWide = siteHeader.classList.contains('is-wide');

    // While collapsed, avoid layout thrashing on shrink; remeasure only when growing or forced
    if (initialized && !currentlyWide && !force && headerWidth <= lastCollapsedWidth) {
      return;
    }

    const wasOpen = !currentlyWide && isSiteMenuOpen();

    siteHeader.classList.add('is-measuring');
    siteHeader.classList.add('is-wide');
    siteMenu.removeAttribute('popover');

    const fitsInline = headerInner.scrollWidth <= headerInner.clientWidth + 1;

    if (fitsInline) {
      siteMenu.classList.remove(':popover-open');
      menuBtn.setAttribute('aria-expanded', 'false');
    } else {
      siteHeader.classList.remove('is-wide');
      lastCollapsedWidth = headerWidth;
      if (supportsPopover) {
        siteMenu.setAttribute('popover', 'auto');
        if (wasOpen && typeof siteMenu.showPopover === 'function') {
          try {
            siteMenu.showPopover();
          } catch {
            // Ignore if unable to reopen
          }
        }
      } else if (wasOpen) {
        siteMenu.classList.add(':popover-open');
      }
      menuBtn.setAttribute('aria-expanded', String(isSiteMenuOpen()));
    }

    initialized = true;
    requestAnimationFrame(() => {
      siteHeader.classList.remove('is-measuring');
    });
  };

  if (supportsPopover) {
    siteMenu.addEventListener('toggle', (event) => {
      const toggleEvent = event as ToggleEvent;
      menuBtn.setAttribute('aria-expanded', String(toggleEvent.newState === 'open'));
    });
  } else {
    // Minimal fallback for older browsers without native Popover API
    menuBtn.addEventListener('click', () => {
      const open = !siteMenu.classList.contains(':popover-open');
      siteMenu.classList.toggle(':popover-open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
    });

    menuCloseBtn?.addEventListener('click', () => {
      closeSiteMenu();
      menuBtn.focus();
    });

    document.addEventListener('click', (event) => {
      if (!isSiteMenuOpen()) return;
      const target = event.target as Node | null;
      if (target && !siteMenu.contains(target) && !menuBtn.contains(target)) {
        closeSiteMenu();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isSiteMenuOpen()) {
        closeSiteMenu();
        menuBtn.focus();
      }
    });
  }

  // Close mobile menu when selecting any nav link
  siteMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      closeSiteMenu();
    });
  });

  syncNavLayout(true);

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => syncNavLayout(false));
    ro.observe(siteHeader);
    if (siteNavList) ro.observe(siteNavList);
  } else {
    window.addEventListener('resize', () => syncNavLayout(true), { passive: true });
  }

  if (document.fonts && typeof document.fonts.ready?.then === 'function') {
    document.fonts.ready.then(() => syncNavLayout(true));
  }

  window.addEventListener('open-chords:lang-change', () => {
    syncNavLayout(true);
  });
}

// 2b. Language switcher (desktop popover + mobile drawer pills + cross-tab storage sync)
const langBtn = document.querySelector<HTMLButtonElement>('#lang-button');
const langMenu = document.querySelector<HTMLElement>('#lang-menu');

function closeLangMenu() {
  if (!langMenu) return;
  if (supportsPopover && typeof langMenu.hidePopover === 'function') {
    try {
      if (langMenu.matches(':popover-open')) langMenu.hidePopover();
    } catch {
      // Ignore
    }
  } else {
    langMenu.classList.remove(':popover-open');
    langBtn?.setAttribute('aria-expanded', 'false');
  }
}

if (langBtn && langMenu) {
  if (supportsPopover) {
    langMenu.addEventListener('toggle', (event) => {
      const toggleEvent = event as ToggleEvent;
      langBtn.setAttribute('aria-expanded', String(toggleEvent.newState === 'open'));
    });
  } else {
    langBtn.addEventListener('click', () => {
      const open = !langMenu.classList.contains(':popover-open');
      langMenu.classList.toggle(':popover-open', open);
      langBtn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', (event) => {
      const target = event.target as Node | null;
      if (
        langMenu.classList.contains(':popover-open') &&
        target &&
        !langMenu.contains(target) &&
        !langBtn.contains(target)
      ) {
        closeLangMenu();
      }
    });
  }
}

for (const btn of document.querySelectorAll<HTMLButtonElement>('[data-set-lang]')) {
  btn.addEventListener('click', () => {
    const val = btn.dataset.setLang;
    if (val === 'auto' || isLocale(val)) {
      setLocale(val);
      closeLangMenu();
    }
  });
}

window.addEventListener('storage', (event) => {
  if (event.key === LANG_STORAGE_KEY) {
    const next = getActiveLocale();
    document.documentElement.lang = next;
    applyTranslations(document, next);
    window.dispatchEvent(new CustomEvent('open-chords:lang-change', { detail: { lang: next } }));
  }
});

// 3. Install PWA buttons (desktop header + mobile menu; native prompt + iOS Safari dialog fallback)
const installBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-pwa-install]'));
const iosDialog = document.querySelector<HTMLDialogElement>('#pwa-ios-dialog');
const isStandalone =
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;
const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);

let deferredPrompt: BeforeInstallPromptEvent | null = null;

function setInstallVisible(visible: boolean) {
  for (const btn of installBtns) {
    btn.hidden = !visible;
  }
}

if (installBtns.length > 0 && !isStandalone) {
  // Show install hint on iOS Safari even though it does not fire beforeinstallprompt
  if (isIos) {
    setInstallVisible(true);
  }

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    setInstallVisible(true);
  });

  for (const btn of installBtns) {
    btn.addEventListener('click', async () => {
      closeSiteMenu();

      if (deferredPrompt) {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === 'accepted') {
          setInstallVisible(false);
        }
        deferredPrompt = null;
        return;
      }

      if (iosDialog && typeof iosDialog.showModal === 'function') {
        iosDialog.showModal();
      }
    });
  }

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    setInstallVisible(false);
  });
}

// 4. Theme toggle following Modern Web Guidance dark-mode-toggle semantics
const themeBtn = document.querySelector<HTMLButtonElement>('#theme-toggle');
const schemeMeta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
const darkMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

function getSystemScheme(): 'light' | 'dark' {
  return darkMediaQuery.matches ? 'dark' : 'light';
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
    themeColorMeta.content = effective === 'dark' ? '#0c181d' : '#f4f8f6';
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

  darkMediaQuery.addEventListener('change', () => {
    if (getStoredScheme() === null) {
      applyScheme(null);
    }
  });

  window.addEventListener('storage', (event) => {
    if (event.key === 'color-scheme') {
      applyScheme(getStoredScheme());
    }
  });
}

// 5. Site-wide scroll experience: CSS scroll-timeline fallback + Back-to-top button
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
