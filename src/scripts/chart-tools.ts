export {};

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

function transposeBlockText(original: string, semitones: number, preferFlats: boolean): string {
  if (semitones === 0) return original;
  return original
    .split('\n')
    .map((line) => {
      if (isTabLine(line) || isStrumLine(line)) return line;
      // Preserve spacing, bars, parentheses, hyphens, and section labels while transposing chords
      return line.replace(/(^|[\s|(\[-])([A-G](?:#|b)?[a-zA-Z0-9#/+]*)(?=$|[\s|)\],-])/g, (full, prefix, candidate) => {
        if (!CHORD_TOKEN_REGEX.test(candidate)) return full;
        // Skip single-letter Spanish/English words if surrounded by lowercase prose
        if (candidate === 'A' && /[a-záéíóúñ]\s+A\s+[a-záéíóúñ]/i.test(line)) return full;
        return `${prefix}${transposeChordToken(candidate, semitones, preferFlats)}`;
      });
    })
    .join('\n');
}

const prose = document.querySelector<HTMLElement>('.prose');
const transposeDownBtn = document.querySelector<HTMLButtonElement>('#transpose-down');
const transposeUpBtn = document.querySelector<HTMLButtonElement>('#transpose-up');
const transposeResetBtn = document.querySelector<HTMLButtonElement>('#transpose-reset');
const transposeReadout = document.querySelector<HTMLElement>('#transpose-readout');
const keyReadout = document.querySelector<HTMLElement>('#current-key');
const fontDownBtn = document.querySelector<HTMLButtonElement>('#font-down');
const fontUpBtn = document.querySelector<HTMLButtonElement>('#font-up');
const scrollToggleBtn = document.querySelector<HTMLButtonElement>('#scroll-toggle');
const scrollSpeedSelect = document.querySelector<HTMLSelectElement>('#scroll-speed');
const printBtn = document.querySelector<HTMLButtonElement>('#print-chart');

if (prose) {
  const codeBlocks = [...prose.querySelectorAll<HTMLElement>('pre > code')];
  const originals = codeBlocks.map((block) => block.textContent ?? '');
  const baseKey = keyReadout?.dataset.originalKey ?? '';
  const preferFlats = /b/.test(baseKey);

  // Enhance scrollable <pre> blocks for keyboard accessibility
  for (const pre of prose.querySelectorAll<HTMLElement>('pre')) {
    pre.setAttribute('tabindex', '0');
    pre.setAttribute('role', 'region');
    if (!pre.hasAttribute('aria-label')) {
      pre.setAttribute('aria-label', 'Progresión de acordes o tablatura');
    }
  }

  let semitones = 0;

  function renderTransposition() {
    for (let i = 0; i < codeBlocks.length; i += 1) {
      codeBlocks[i].textContent = transposeBlockText(originals[i], semitones, preferFlats);
    }

    if (transposeReadout) {
      const sign = semitones > 0 ? `+${semitones}` : `${semitones}`;
      transposeReadout.textContent = semitones === 0 ? 'Original (0)' : `${sign} st`;
    }

    if (keyReadout && baseKey) {
      const transposedKey = CHORD_TOKEN_REGEX.test(baseKey)
        ? transposeChordToken(baseKey, semitones, preferFlats)
        : baseKey;
      keyReadout.textContent = transposedKey;
    }
  }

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

  // Autoscroll control
  let scrolling = false;
  let rafId = 0;
  let lastTimestamp = 0;
  let carryPx = 0;

  function stopAutoScroll() {
    scrolling = false;
    window.cancelAnimationFrame(rafId);
    if (scrollToggleBtn) {
      scrollToggleBtn.setAttribute('aria-pressed', 'false');
      scrollToggleBtn.textContent = 'Autoscroll';
    }
  }

  function stepScroll(timestamp: number) {
    if (!scrolling) return;
    if (!lastTimestamp) lastTimestamp = timestamp;
    const elapsed = (timestamp - lastTimestamp) / 1000;
    lastTimestamp = timestamp;

    const pxPerSec = Number(scrollSpeedSelect?.value ?? 26);
    carryPx += pxPerSec * elapsed;
    if (carryPx >= 1) {
      const move = Math.floor(carryPx);
      carryPx -= move;
      window.scrollBy(0, move);
    }

    const reachedBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (reachedBottom) {
      stopAutoScroll();
      return;
    }

    rafId = window.requestAnimationFrame(stepScroll);
  }

  scrollToggleBtn?.addEventListener('click', () => {
    if (scrolling) {
      stopAutoScroll();
      return;
    }
    scrolling = true;
    lastTimestamp = 0;
    carryPx = 0;
    scrollToggleBtn.setAttribute('aria-pressed', 'true');
    scrollToggleBtn.textContent = 'Pausar scroll';
    rafId = window.requestAnimationFrame(stepScroll);
  });

  window.addEventListener('wheel', () => {
    if (scrolling) stopAutoScroll();
  }, { passive: true });

  printBtn?.addEventListener('click', () => {
    window.print();
  });
}
