import { t } from '../lib/i18n';

function normalizeSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[¿¡'".,:;()[\]!?]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

let openCloser: (() => void) | null = null;
let uidCounter = 0;

export function enhanceSearchableSelect(select: HTMLSelectElement): void {
  if (select.dataset.ssEnhanced === '1') return;
  select.dataset.ssEnhanced = '1';

  uidCounter += 1;
  const uid = select.id || `select-${uidCounter}`;
  const panelId = `ss-panel-${uid}`;
  const listId = `ss-list-${uid}`;

  const wrap = document.createElement('div');
  wrap.className = 'ss-wrap';

  select.parentNode?.insertBefore(wrap, select);
  wrap.appendChild(select);

  // Keep native <select> in DOM for form submission & existing JS hooks, hidden visually
  select.classList.add('visually-hidden');
  select.tabIndex = -1;
  select.setAttribute('aria-hidden', 'true');

  // Trigger button
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'ss-trigger';
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-controls', panelId);

  const labelEl = select.id
    ? document.querySelector<HTMLLabelElement>(`label[for="${CSS.escape(select.id)}"]`)
    : null;
  if (labelEl) {
    if (!labelEl.id) labelEl.id = `ss-label-${uid}`;
    trigger.setAttribute('aria-labelledby', `${labelEl.id} ss-val-${uid}`);
    labelEl.addEventListener('click', (event) => {
      event.preventDefault();
      trigger.focus();
      if (!isOpen) openPanel();
    });
  }

  const triggerText = document.createElement('span');
  triggerText.className = 'ss-trigger-text';
  triggerText.id = `ss-val-${uid}`;

  const chevron = document.createElement('span');
  chevron.className = 'ss-chevron';
  chevron.setAttribute('aria-hidden', 'true');
  chevron.innerHTML =
    '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l4 4 4-4"/></svg>';

  trigger.append(triggerText, chevron);

  // Dropdown panel
  const panel = document.createElement('div');
  panel.className = 'ss-panel';
  panel.id = panelId;
  panel.hidden = true;

  const searchWrap = document.createElement('div');
  searchWrap.className = 'ss-search-wrap';

  const searchInput = document.createElement('input');
  searchInput.type = 'search';
  searchInput.className = 'ss-search';
  searchInput.autocomplete = 'off';
  searchInput.setAttribute('autocorrect', 'off');
  searchInput.setAttribute('autocapitalize', 'none');
  searchInput.spellcheck = false;
  searchInput.setAttribute('enterkeyhint', 'search');

  searchWrap.appendChild(searchInput);

  const list = document.createElement('div');
  list.className = 'ss-list';
  list.id = listId;
  list.setAttribute('role', 'listbox');

  const emptyMsg = document.createElement('p');
  emptyMsg.className = 'ss-empty';
  emptyMsg.hidden = true;

  panel.append(searchWrap, list, emptyMsg);
  wrap.append(trigger, panel);

  let isOpen = false;
  let activeIndex = -1;
  let visibleButtons: HTMLButtonElement[] = [];

  function syncLabels() {
    searchInput.placeholder = t('select.searchPlaceholder');
    searchInput.setAttribute('aria-label', t('select.searchAria'));
    emptyMsg.textContent = t('select.noResults');
    const selectedOpt = select.selectedOptions[0] ?? select.options[0];
    triggerText.textContent = selectedOpt ? (selectedOpt.textContent?.trim() ?? '') : '';
  }

  function renderOptions() {
    const tokens = normalizeSearch(searchInput.value).split(' ').filter(Boolean);
    list.replaceChildren();
    visibleButtons = [];

    const currentVal = select.value;
    let selectedBtnIndex = -1;

    for (const opt of Array.from(select.options)) {
      if (opt.hidden || opt.disabled) continue;
      const text = opt.textContent?.trim() ?? '';
      const haystack = normalizeSearch(`${text} ${opt.value}`);
      if (tokens.length > 0 && !tokens.every((tok) => haystack.includes(tok))) continue;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ss-option';
      btn.setAttribute('role', 'option');
      const isSelected = opt.value === currentVal;
      btn.setAttribute('aria-selected', String(isSelected));
      if (isSelected) {
        btn.classList.add('is-selected');
        selectedBtnIndex = visibleButtons.length;
      }

      const txt = document.createElement('span');
      txt.className = 'ss-option-text';
      txt.textContent = text;
      btn.appendChild(txt);

      if (isSelected) {
        const check = document.createElement('span');
        check.className = 'ss-option-check';
        check.setAttribute('aria-hidden', 'true');
        check.textContent = '✓';
        btn.appendChild(check);
      }

      btn.addEventListener('click', () => {
        chooseValue(opt.value);
      });

      list.appendChild(btn);
      visibleButtons.push(btn);
    }

    emptyMsg.hidden = visibleButtons.length > 0;
    activeIndex =
      visibleButtons.length === 0
        ? -1
        : selectedBtnIndex >= 0 && tokens.length === 0
          ? selectedBtnIndex
          : 0;
    highlightActive(false);
  }

  function highlightActive(scrollIntoView = true) {
    visibleButtons.forEach((btn, i) => {
      const active = i === activeIndex;
      btn.classList.toggle('is-active', active);
      if (active && scrollIntoView) {
        btn.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  function chooseValue(value: string) {
    const changed = select.value !== value;
    select.value = value;
    syncLabels();
    closePanel(true);
    if (changed) {
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  function positionPanel() {
    const rect = trigger.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const shouldFlip = spaceBelow < 260 && spaceAbove > spaceBelow;
    panel.classList.toggle('is-flipped', shouldFlip);
  }

  function openPanel() {
    if (openCloser && openCloser !== closePanel) {
      openCloser();
    }
    isOpen = true;
    searchInput.value = '';
    syncLabels();
    renderOptions();
    panel.hidden = false;
    wrap.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
    positionPanel();
    openCloser = () => closePanel(false);

    // Focus search box cleanly without scrolling the whole page
    requestAnimationFrame(() => {
      searchInput.focus({ preventScroll: true });
      const selectedEl = list.querySelector<HTMLElement>('.ss-option.is-selected');
      selectedEl?.scrollIntoView({ block: 'nearest' });
    });
  }

  function closePanel(restoreFocus = false) {
    if (!isOpen) return;
    isOpen = false;
    panel.hidden = true;
    wrap.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
    if (openCloser) openCloser = null;
    if (restoreFocus) {
      trigger.focus({ preventScroll: true });
    }
  }

  trigger.addEventListener('click', () => {
    if (isOpen) {
      closePanel(true);
    } else {
      openPanel();
    }
  });

  trigger.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!isOpen) openPanel();
    }
  });

  searchInput.addEventListener('input', () => {
    renderOptions();
  });

  searchInput.addEventListener('keydown', (event) => {
    if (event.isComposing) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (visibleButtons.length > 0) {
        activeIndex = (activeIndex + 1) % visibleButtons.length;
        highlightActive(true);
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (visibleButtons.length > 0) {
        activeIndex = (activeIndex - 1 + visibleButtons.length) % visibleButtons.length;
        highlightActive(true);
      }
    } else if (event.key === 'Home') {
      event.preventDefault();
      if (visibleButtons.length > 0) {
        activeIndex = 0;
        highlightActive(true);
      }
    } else if (event.key === 'End') {
      event.preventDefault();
      if (visibleButtons.length > 0) {
        activeIndex = visibleButtons.length - 1;
        highlightActive(true);
      }
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (activeIndex >= 0 && visibleButtons[activeIndex]) {
        visibleButtons[activeIndex].click();
      }
    } else if (event.key === 'Escape') {
      event.preventDefault();
      closePanel(true);
    } else if (event.key === 'Tab') {
      closePanel(false);
    }
  });

  document.addEventListener('click', (event) => {
    if (!isOpen) return;
    const target = event.target as Node | null;
    if (target && !wrap.contains(target)) {
      closePanel(false);
    }
  });

  // Stay in sync with programmatic select updates, option filtering, and language switches
  const handleSync = () => {
    syncLabels();
    if (isOpen) renderOptions();
  };

  select.addEventListener('change', handleSync);
  select.addEventListener('ss:sync', handleSync);
  window.addEventListener('open-chords:lang-change', handleSync);

  const mo = new MutationObserver(handleSync);
  mo.observe(select, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['hidden', 'disabled'],
  });

  syncLabels();
}

export function initAllSearchableSelects(root: ParentNode = document): void {
  for (const select of root.querySelectorAll<HTMLSelectElement>('select[data-searchable-select]')) {
    enhanceSearchableSelect(select);
  }
}
