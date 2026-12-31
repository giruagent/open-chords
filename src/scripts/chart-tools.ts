import {
  createChordDiagramSvg,
  getGuitarVoicings,
  parseFretString,
  type ChordVoicing,
} from '../lib/chords';
import { t, translateTerm } from '../lib/i18n';

const SHARP_SCALE = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLAT_SCALE = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

const NOTE_INDEX: Record<string, number> = {
  C: 0,
  'B#': 0,
  'C#': 1,
  Db: 1,
  D: 2,
  'D#': 3,
  Eb: 3,
  E: 4,
  Fb: 4,
  F: 5,
  'E#': 5,
  'F#': 6,
  Gb: 6,
  G: 7,
  'G#': 8,
  Ab: 8,
  A: 9,
  'A#': 10,
  Bb: 10,
  B: 11,
  Cb: 11,
};

const CHORD_TOKEN_REGEX =
  /^([A-G](?:#|b)?)(m(?!aj)|maj|min|dim|aug|sus|add)?(\d+)?((?:sus|add|dim|aug|maj|#5|b5|#9|b9|b13|#11)\d*)*(\/[A-G](?:#|b)?)?$/;

function transposeNote(note: string, semitones: number, preferFlats: boolean): string {
  const index = NOTE_INDEX[note];
  if (index === undefined) return note;
  const next = (((index + semitones) % 12) + 12) % 12;
  return preferFlats ? FLAT_SCALE[next] : SHARP_SCALE[next];
}

function transposeChordToken(token: string, semitones: number, preferFlats: boolean): string {
  const match = token.match(CHORD_TOKEN_REGEX);
  if (!match) return token;

  const [, root, quality = '', ext = '', mods = '', bass = ''] = match;
  const newRoot = transposeNote(root, semitones, preferFlats);
  const newBass = bass ? `/${transposeNote(bass.slice(1), semitones, preferFlats)}` : '';
  return `${newRoot}${quality}${ext}${mods}${newBass}`;
}

function isTabLine(line: string): boolean {
  return /^\s*[eBGDAE]\|[-0-9hpb/\\~^xX()|.\s]+\|?\s*$/.test(line);
}

function isStrumLine(line: string): boolean {
  return /[↓↑]/.test(line) && !/[A-G]/.test(line);
}

function isSectionHeader(line: string): boolean {
  return /^\s*\[[^\]]+\]\s*$/.test(line);
}

function isChordLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#') || isSectionHeader(trimmed)) return false;
  // Strip bar dividers, repeat markers (x2), and parentheses to inspect tokens
  const tokens = trimmed
    .replace(/[|]/g, ' ')
    .replace(/\(x\d+\)/gi, ' ')
    .split(/\s+/)
    .filter(Boolean);
  if (tokens.length === 0) return false;
  let chordCount = 0;
  for (const raw of tokens) {
    const clean = raw.replace(/^[(\[]|[)\],.:;-]$/g, '');
    if (CHORD_TOKEN_REGEX.test(clean)) {
      chordCount += 1;
    } else if (/^[x0-9]{6}$/i.test(clean)) {
      // Fret voicing line like "Am  x02210"
      continue;
    } else {
      return false;
    }
  }
  return chordCount > 0;
}

function transposeLine(line: string, semitones: number, preferFlats: boolean): string {
  if (isTabLine(line) || isStrumLine(line) || isSectionHeader(line)) return line;

  // Support inline ChordPro notation such as "[Am]Verso [G]ejemplo"
  if (/\[[A-G](?:#|b)?[^\]]*\]/.test(line)) {
    return line.replace(/\[([^\]]+)\]/g, (full, inner) => {
      if (!CHORD_TOKEN_REGEX.test(inner)) return full;
      return `[${transposeChordToken(inner, semitones, preferFlats)}]`;
    });
  }

  // Only transpose lines made of chords (chord bars, chord-over-lyric lines, or voicing tables)
  if (!isChordLine(line)) return line;

  return line.replace(
    /(^|[\s|(\[-])([A-G](?:#|b)?[a-zA-Z0-9#/+]*)(?=$|[\s|)\],-])/g,
    (full, prefix, candidate) => {
      if (!CHORD_TOKEN_REGEX.test(candidate)) return full;
      return `${prefix}${transposeChordToken(candidate, semitones, preferFlats)}`;
    },
  );
}

function transposeBlockText(original: string, semitones: number, preferFlats: boolean): string {
  if (semitones === 0) return original;
  return original
    .split('\n')
    .map((line) => transposeLine(line, semitones, preferFlats))
    .join('\n');
}

function extractUniqueChords(text: string): string[] {
  const seen = new Set<string>();
  for (const line of text.split('\n')) {
    if (isTabLine(line) || isStrumLine(line) || isSectionHeader(line) || /^\s*#/.test(line)) {
      continue;
    }
    if (/\[[A-G](?:#|b)?[^\]]*\]/.test(line)) {
      for (const match of line.matchAll(/\[([^\]]+)\]/g)) {
        if (CHORD_TOKEN_REGEX.test(match[1])) seen.add(match[1]);
      }
      continue;
    }
    if (!isChordLine(line)) continue;
    const matches = line.matchAll(/(^|[\s|(\[-])([A-G](?:#|b)?[a-zA-Z0-9#/+]*)(?=$|[\s|)\],-])/g);
    for (const match of matches) {
      const candidate = match[2];
      if (CHORD_TOKEN_REGEX.test(candidate)) seen.add(candidate);
    }
  }
  return [...seen];
}

function extractCustomVoicings(blocks: string[]): Map<string, ChordVoicing> {
  const custom = new Map<string, ChordVoicing>();
  for (const block of blocks) {
    for (const line of block.split('\n')) {
      const match = line.trim().match(/^([A-G](?:#|b)?[a-zA-Z0-9#/+]*)\s+([xX0-9]{6})$/);
      if (!match) continue;
      const [, chord, spec] = match;
      if (!CHORD_TOKEN_REGEX.test(chord)) continue;
      const parsed = parseFretString(spec);
      if (parsed && !custom.has(chord)) {
        custom.set(chord, parsed);
      }
    }
  }
  return custom;
}

const prose = document.querySelector<HTMLElement>('.prose');
const chordStrip = document.querySelector<HTMLElement>('#chord-pill-strip');
const diagramsSection = document.querySelector<HTMLElement>('#chord-diagrams-section');
const diagramsGrid = document.querySelector<HTMLElement>('#chord-diagrams-grid');
const diagramsSub = document.querySelector<HTMLElement>('#chord-diagrams-sub');
const diagramsToggleBtn = document.querySelector<HTMLButtonElement>('#chord-diagrams-toggle');
const leftyToggleBtn = document.querySelector<HTMLButtonElement>('#chord-lefty-toggle');
const transposeDownBtn = document.querySelector<HTMLButtonElement>('#transpose-down');
const transposeUpBtn = document.querySelector<HTMLButtonElement>('#transpose-up');
const transposeResetBtn = document.querySelector<HTMLButtonElement>('#transpose-reset');
const transposeReadout = document.querySelector<HTMLElement>('#transpose-readout');
const keyReadout = document.querySelector<HTMLElement>('#current-key');
const fontDownBtn = document.querySelector<HTMLButtonElement>('#font-down');
const fontUpBtn = document.querySelector<HTMLButtonElement>('#font-up');
const printBtn = document.querySelector<HTMLButtonElement>('#print-chart');

// Floating Autoscroll Dock controls
const dock = document.querySelector<HTMLElement>('#scroll-dock');
const scrollToggleBtn = document.querySelector<HTMLButtonElement>('#scroll-toggle');
const scrollToggleLabel = document.querySelector<HTMLElement>('#scroll-toggle-label');
const scrollSpeedInput = document.querySelector<HTMLInputElement>('#scroll-speed');
const scrollSpeedValue = document.querySelector<HTMLElement>('#scroll-speed-value');
const speedDownBtn = document.querySelector<HTMLButtonElement>('#scroll-speed-down');
const speedUpBtn = document.querySelector<HTMLButtonElement>('#scroll-speed-up');
const countdownToggleBtn = document.querySelector<HTMLButtonElement>('#scroll-countdown-toggle');
const dockTopBtn = document.querySelector<HTMLButtonElement>('#dock-top-btn');
const wakeBadge = document.querySelector<HTMLElement>('#wake-lock-badge');

if (prose) {
  const codeBlocks = [...prose.querySelectorAll<HTMLElement>('pre > code')];
  const originals = codeBlocks.map((block) => block.textContent ?? '');
  const customVoicings = extractCustomVoicings(originals);
  const instrument = prose.dataset.instrument ?? 'guitarra';
  const baseKey = keyReadout?.dataset.originalKey ?? '';
  const preferFlats = /b/.test(baseKey);

  // Accessible scrollable code regions
  for (const pre of prose.querySelectorAll<HTMLElement>('pre')) {
    pre.setAttribute('tabindex', '0');
    pre.setAttribute('role', 'region');
    if (!pre.hasAttribute('aria-label')) {
      pre.setAttribute('aria-label', 'Progresión de acordes o tablatura');
    }
  }

  let semitones = 0;
  let diagramsCollapsed = false;
  let leftHanded = false;
  try {
    leftHanded = localStorage.getItem('open-chords-lefty') === '1';
  } catch {
    leftHanded = false;
  }
  const voicingIndexByChord = new Map<string, number>();

  function getVoicingsForChord(chord: string): ChordVoicing[] {
    if (instrument !== 'guitarra') return [];
    const standard = getGuitarVoicings(chord);
    if (semitones !== 0) return standard;

    const custom = customVoicings.get(chord);
    if (!custom) return standard;

    const customKey = custom.frets.join(',');
    const alreadyExists = standard.some((v) => v.frets.join(',') === customKey);
    if (alreadyExists) return standard;
    return [custom, ...standard];
  }

  function updateLeftyUi() {
    if (leftyToggleBtn) {
      leftyToggleBtn.setAttribute('aria-pressed', String(leftHanded));
      leftyToggleBtn.classList.toggle('is-active', leftHanded);
    }
    if (diagramsSub) {
      diagramsSub.textContent = leftHanded ? t('chart.diagramsSubLefty') : t('chart.diagramsSub');
    }
  }

  function highlightChordCard(chord: string) {
    if (!diagramsGrid || !diagramsSection) return;
    if (diagramsCollapsed) {
      diagramsCollapsed = false;
      diagramsGrid.hidden = false;
      if (diagramsToggleBtn) {
        diagramsToggleBtn.setAttribute('aria-expanded', 'true');
        diagramsToggleBtn.textContent = t('chart.hide');
      }
    }
    const cards = [...diagramsGrid.querySelectorAll<HTMLElement>('.chord-card')];
    for (const card of cards) {
      card.classList.remove('is-highlighted');
    }
    const target = cards.find((card) => card.dataset.chord === chord);
    if (target) {
      target.classList.add('is-highlighted');
      target.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
      window.setTimeout(() => target.classList.remove('is-highlighted'), 1600);
    }
  }

  function renderChordCardContent(card: HTMLElement, chord: string, voicings: ChordVoicing[]) {
    const idx = (voicingIndexByChord.get(chord) ?? 0) % voicings.length;
    const voicing = voicings[idx];
    card.replaceChildren();

    const head = document.createElement('div');
    head.className = 'chord-card-head';

    const name = document.createElement('strong');
    name.className = 'chord-card-name';
    name.textContent = chord;
    head.appendChild(name);

    if (voicing.label) {
      const badge = document.createElement('span');
      badge.className = 'chord-card-label';
      badge.textContent = translateTerm(voicing.label);
      head.appendChild(badge);
    }
    card.appendChild(head);

    card.appendChild(createChordDiagramSvg(chord, voicing, { leftHanded }));

    if (voicings.length > 1) {
      const cycleBtn = document.createElement('button');
      cycleBtn.type = 'button';
      cycleBtn.className = 'chord-variant-btn';
      cycleBtn.textContent = t('chart.position', { idx: idx + 1, total: voicings.length });
      cycleBtn.setAttribute('aria-label', `${chord} (${idx + 1}/${voicings.length})`);
      cycleBtn.addEventListener('click', () => {
        voicingIndexByChord.set(chord, (idx + 1) % voicings.length);
        renderChordCardContent(card, chord, voicings);
      });
      card.appendChild(cycleBtn);
    }
  }

  function collectActiveChords(): string[] {
    const merged = new Set<string>();
    for (const orig of originals) {
      const transposed = transposeBlockText(orig, semitones, preferFlats);
      for (const c of extractUniqueChords(transposed)) {
        merged.add(c);
      }
    }
    return [...merged];
  }

  function renderChordStripAndDiagrams() {
    if (codeBlocks.length === 0) return;
    const chords = collectActiveChords();

    if (chordStrip) {
      chordStrip.replaceChildren();
      for (const chord of chords) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chord-pill';
        btn.dataset.chord = chord;
        btn.textContent = chord;
        btn.setAttribute('aria-label', chord);
        btn.addEventListener('click', () => highlightChordCard(chord));
        chordStrip.appendChild(btn);
      }
      chordStrip.hidden = chords.length === 0;
    }

    if (diagramsSection && diagramsGrid) {
      diagramsGrid.replaceChildren();
      let renderedCount = 0;

      for (const chord of chords) {
        const voicings = getVoicingsForChord(chord);
        if (voicings.length === 0) continue;

        const card = document.createElement('div');
        card.className = 'chord-card';
        card.dataset.chord = chord;
        renderChordCardContent(card, chord, voicings);
        diagramsGrid.appendChild(card);
        renderedCount += 1;
      }

      diagramsSection.hidden = renderedCount === 0;
      diagramsGrid.hidden = diagramsCollapsed;
    }
  }

  function renderTransposition() {
    for (let i = 0; i < codeBlocks.length; i += 1) {
      codeBlocks[i].textContent = transposeBlockText(originals[i], semitones, preferFlats);
    }

    if (transposeReadout) {
      const sign = semitones > 0 ? `+${semitones}` : `${semitones}`;
      transposeReadout.textContent = semitones === 0 ? t('chart.original') : `${sign} st`;
    }

    if (keyReadout && baseKey) {
      const transposedKey = CHORD_TOKEN_REGEX.test(baseKey)
        ? transposeChordToken(baseKey, semitones, preferFlats)
        : baseKey;
      keyReadout.textContent = transposedKey;
    }

    renderChordStripAndDiagrams();
  }

  updateLeftyUi();
  renderChordStripAndDiagrams();

  leftyToggleBtn?.addEventListener('click', () => {
    leftHanded = !leftHanded;
    try {
      localStorage.setItem('open-chords-lefty', leftHanded ? '1' : '0');
    } catch {
      // Ignore storage failures
    }
    updateLeftyUi();
    renderChordStripAndDiagrams();
  });

  diagramsToggleBtn?.addEventListener('click', () => {
    if (!diagramsGrid || !diagramsToggleBtn) return;
    diagramsCollapsed = !diagramsCollapsed;
    diagramsGrid.hidden = diagramsCollapsed;
    diagramsToggleBtn.setAttribute('aria-expanded', String(!diagramsCollapsed));
    diagramsToggleBtn.textContent = diagramsCollapsed ? t('chart.show') : t('chart.hide');
  });

  transposeDownBtn?.addEventListener('click', () => {
    semitones = semitones <= -6 ? 6 : semitones - 1;
    renderTransposition();
  });

  transposeUpBtn?.addEventListener('click', () => {
    semitones = semitones >= 6 ? -6 : semitones + 1;
    renderTransposition();
  });

  transposeResetBtn?.addEventListener('click', () => {
    semitones = 0;
    renderTransposition();
  });

  // Font size control
  let fontScale = 1;
  function updateFontScale() {
    prose?.style.setProperty('--chart-font-scale', fontScale.toFixed(2));
  }

  fontDownBtn?.addEventListener('click', () => {
    fontScale = Math.max(0.8, fontScale - 0.1);
    updateFontScale();
  });

  fontUpBtn?.addEventListener('click', () => {
    fontScale = Math.min(1.45, fontScale + 0.1);
    updateFontScale();
  });

  printBtn?.addEventListener('click', () => {
    window.print();
  });

  // =========================================================================
  // iOS-Safe Hands-Free Autoscroll Engine (virtualY + instant scrollTo + WakeLock)
  // =========================================================================
  type ScrollState = 'idle' | 'countdown' | 'playing' | 'paused';
  let state: ScrollState = 'idle';
  let rafId = 0;
  let lastTimestamp = 0;
  let virtualY = 0;
  let countdownTimer = 0;
  let touchResumeTimer = 0;
  let touchPaused = false;
  let useCountdown = false;
  let wakeLock: { release: () => Promise<void> } | null = null;

  const songBpm = Number(dock?.dataset.bpm ?? 0);
  const initialSpeed = songBpm > 0 ? Math.min(56, Math.max(16, Math.round(songBpm * 0.25))) : 28;
  if (scrollSpeedInput) {
    scrollSpeedInput.value = String(initialSpeed);
  }

  function getScrollTop(): number {
    return window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
  }

  function getMaxScroll(): number {
    const viewportHeight = Math.min(
      window.innerHeight || Infinity,
      document.documentElement.clientHeight || Infinity,
    );
    const docHeight = Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight,
    );
    return Math.max(0, docHeight - viewportHeight);
  }

  function setInstantScrollTop(y: number) {
    // Use direct coordinate scrollTo without smooth behavior so iOS Safari/PWA never stalls
    window.scrollTo(0, y);
  }

  function getSpeedPxPerSec(): number {
    return Number(scrollSpeedInput?.value ?? initialSpeed);
  }

  function updateSpeedReadout() {
    const px = getSpeedPxPerSec();
    const mult = (px / 28).toFixed(1);
    if (scrollSpeedValue) {
      scrollSpeedValue.textContent = `${mult}×`;
    }
  }
  updateSpeedReadout();

  async function requestWakeLock() {
    if (!('wakeLock' in navigator)) return;
    try {
      const nav = navigator as Navigator & {
        wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
      };
      wakeLock = (await nav.wakeLock?.request('screen')) ?? null;
      if (wakeBadge && wakeLock) wakeBadge.hidden = false;
    } catch {
      // Ignore if denied or unsupported
    }
  }

  async function releaseWakeLock() {
    if (wakeLock) {
      try {
        await wakeLock.release();
      } catch {
        // Ignore
      }
      wakeLock = null;
    }
    if (wakeBadge) wakeBadge.hidden = true;
  }

  function setDockState(nextState: ScrollState, labelText?: string) {
    state = nextState;
    dock?.setAttribute('data-state', nextState);
    if (scrollToggleBtn) {
      scrollToggleBtn.setAttribute(
        'aria-pressed',
        String(nextState === 'playing' || nextState === 'countdown'),
      );
    }
    if (scrollToggleLabel) {
      if (labelText) {
        scrollToggleLabel.textContent = labelText;
      } else if (nextState === 'playing') {
        scrollToggleLabel.textContent = t('chart.pause');
      } else if (nextState === 'paused') {
        scrollToggleLabel.textContent = t('chart.resume');
      } else {
        scrollToggleLabel.textContent = t('chart.autoscroll');
      }
    }
  }

  function stopAutoScroll(finalState: 'idle' | 'paused' = 'idle') {
    window.cancelAnimationFrame(rafId);
    window.clearInterval(countdownTimer);
    window.clearTimeout(touchResumeTimer);
    touchPaused = false;
    setDockState(finalState);
    void releaseWakeLock();
  }

  function stepScroll(timestamp: number) {
    if (state !== 'playing') return;
    if (touchPaused) {
      lastTimestamp = timestamp;
      virtualY = getScrollTop();
      rafId = window.requestAnimationFrame(stepScroll);
      return;
    }

    if (!lastTimestamp) lastTimestamp = timestamp;
    const elapsed = Math.min(0.1, (timestamp - lastTimestamp) / 1000);
    lastTimestamp = timestamp;

    const maxScroll = getMaxScroll();
    virtualY = Math.min(maxScroll, virtualY + getSpeedPxPerSec() * elapsed);
    const targetY = Math.round(virtualY);

    if (targetY !== Math.round(getScrollTop())) {
      setInstantScrollTop(targetY);
    }

    if (virtualY >= maxScroll - 2) {
      stopAutoScroll('idle');
      return;
    }

    rafId = window.requestAnimationFrame(stepScroll);
  }

  function beginScrolling() {
    const maxScroll = getMaxScroll();
    let currentY = getScrollTop();
    if (maxScroll > 0 && currentY >= maxScroll - 8) {
      setInstantScrollTop(0);
      currentY = 0;
    }
    virtualY = currentY;
    lastTimestamp = 0;
    touchPaused = false;
    setDockState('playing');
    void requestWakeLock();
    rafId = window.requestAnimationFrame(stepScroll);
  }

  function startWithOptionalCountdown() {
    if (!useCountdown) {
      beginScrolling();
      return;
    }
    let remaining = 3;
    setDockState('countdown', t('chart.countdown', { n: remaining }));
    window.clearInterval(countdownTimer);
    countdownTimer = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        window.clearInterval(countdownTimer);
        beginScrolling();
      } else {
        setDockState('countdown', t('chart.countdown', { n: remaining }));
      }
    }, 1000);
  }

  window.addEventListener('open-chords:lang-change', () => {
    updateLeftyUi();
    if (diagramsToggleBtn) {
      diagramsToggleBtn.textContent = diagramsCollapsed ? t('chart.show') : t('chart.hide');
    }
    if (transposeReadout && semitones === 0) {
      transposeReadout.textContent = t('chart.original');
    }
    renderChordStripAndDiagrams();
    if (state !== 'countdown') {
      setDockState(state);
    }
  });

  scrollToggleBtn?.addEventListener('click', () => {
    if (state === 'playing' || state === 'countdown') {
      stopAutoScroll('paused');
    } else {
      startWithOptionalCountdown();
    }
  });

  scrollSpeedInput?.addEventListener('input', updateSpeedReadout);

  speedDownBtn?.addEventListener('click', () => {
    if (!scrollSpeedInput) return;
    const next = Math.max(Number(scrollSpeedInput.min), getSpeedPxPerSec() - 6);
    scrollSpeedInput.value = String(next);
    updateSpeedReadout();
  });

  speedUpBtn?.addEventListener('click', () => {
    if (!scrollSpeedInput) return;
    const next = Math.min(Number(scrollSpeedInput.max), getSpeedPxPerSec() + 6);
    scrollSpeedInput.value = String(next);
    updateSpeedReadout();
  });

  countdownToggleBtn?.addEventListener('click', () => {
    useCountdown = !useCountdown;
    countdownToggleBtn.setAttribute('aria-pressed', String(useCountdown));
  });

  dockTopBtn?.addEventListener('click', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    stopAutoScroll('idle');
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });

  // Yield gently to user touch drag on iOS/Android, including touchcancel safety
  function pauseForTouch(event: TouchEvent) {
    if (state !== 'playing') return;
    if (dock?.contains(event.target as Node)) return;
    touchPaused = true;
    window.clearTimeout(touchResumeTimer);
  }

  function resumeAfterTouch() {
    if (state !== 'playing' || !touchPaused) return;
    window.clearTimeout(touchResumeTimer);
    touchResumeTimer = window.setTimeout(() => {
      virtualY = getScrollTop();
      lastTimestamp = 0;
      touchPaused = false;
    }, 750);
  }

  window.addEventListener('touchstart', pauseForTouch, { passive: true });
  window.addEventListener('touchend', resumeAfterTouch, { passive: true });
  window.addEventListener('touchcancel', resumeAfterTouch, { passive: true });

  window.addEventListener(
    'wheel',
    () => {
      if (state === 'playing') stopAutoScroll('paused');
    },
    { passive: true },
  );

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && state === 'playing') {
      virtualY = getScrollTop();
      lastTimestamp = 0;
      void requestWakeLock();
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.code !== 'Space' || event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.tagName === 'BUTTON' ||
        target.tagName === 'A' ||
        target.isContentEditable)
    ) {
      return;
    }
    event.preventDefault();
    if (state === 'playing' || state === 'countdown') {
      stopAutoScroll('paused');
    } else {
      startWithOptionalCountdown();
    }
  });
}
