import {
  createChordDiagramSvg,
  getGuitarVoicings,
  parseFretString,
  type ChordVoicing,
} from '../lib/chords';
import {
  analyzeChordSequence,
  CHORD_TOKEN_RE as CHORD_TOKEN_REGEX,
  simplifyChord,
  transposeChordToken,
} from '../lib/chord-analysis';
import { t, translateTerm } from '../lib/i18n';
import { initPracticePlayer } from './practice-player';
import { acquireWakeLockHold, releaseWakeLockHold } from './wake-lock';

function transformChordToken(
  token: string,
  semitones: number,
  preferFlats: boolean,
  easyMode: boolean,
): string {
  let next = transposeChordToken(token, semitones, preferFlats);
  if (easyMode) next = simplifyChord(next);
  return next;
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

function transformLine(
  line: string,
  semitones: number,
  preferFlats: boolean,
  easyMode: boolean,
): string {
  if (isTabLine(line) || isStrumLine(line) || isSectionHeader(line)) return line;

  // Support inline ChordPro notation such as "[Am]Verso [G]ejemplo"
  if (/\[[A-G](?:#|b)?[^\]]*\]/.test(line)) {
    return line.replace(/\[([^\]]+)\]/g, (full, inner) => {
      if (!CHORD_TOKEN_REGEX.test(inner)) return full;
      return `[${transformChordToken(inner, semitones, preferFlats, easyMode)}]`;
    });
  }

  // Only transform lines made of chords (chord bars, chord-over-lyric lines, or voicing tables)
  if (!isChordLine(line)) return line;

  return line.replace(
    /(^|[\s|(\[-])([A-G](?:#|b)?[a-zA-Z0-9#/+]*)(?=$|[\s|)\],-])/g,
    (full, prefix, candidate) => {
      if (!CHORD_TOKEN_REGEX.test(candidate)) return full;
      return `${prefix}${transformChordToken(candidate, semitones, preferFlats, easyMode)}`;
    },
  );
}

function transformBlockText(
  original: string,
  semitones: number,
  preferFlats: boolean,
  easyMode: boolean,
): string {
  if (semitones === 0 && !easyMode) return original;
  return original
    .split('\n')
    .map((line) => transformLine(line, semitones, preferFlats, easyMode))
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

function extractFlatMeasureChords(blocks: string[]): string[] {
  const flat: string[] = [];
  for (const text of blocks) {
    if (/^[eBGDAE]\|/m.test(text) || /^\s*E\s+A\s+D\s+G\s+B\s+e/m.test(text)) continue;
    for (const rawLine of text.split('\n')) {
      const line = rawLine.trim();
      if (!line || isTabLine(line) || isStrumLine(line) || isSectionHeader(line) || line.startsWith('#')) {
        continue;
      }
      if (!isChordLine(line)) continue;
      // Skip voicing lines like "Am   x02210"
      if (/\b[xX0-9]{6}\b/.test(line)) continue;
      const repMatch = line.match(/\(x(\d+)\)/i);
      const repeat = repMatch ? Math.min(8, Math.max(1, Number(repMatch[1]))) : 1;
      const cleaned = line.replace(/\(x\d+\)/gi, ' ').replace(/[|/:,]+/g, ' ');
      const lineChords = cleaned
        .split(/\s+/)
        .filter((tok) => CHORD_TOKEN_REGEX.test(tok));
      for (let r = 0; r < repeat; r += 1) {
        flat.push(...lineChords);
      }
    }
  }
  return flat;
}

function extractCustomVoicings(blocks: string[]): Map<string, ChordVoicing> {
  const custom = new Map<string, ChordVoicing>();
  for (const block of blocks) {
    for (const line of block.split('\n')) {
      const match = line.trim().match(/^([A-G](?:#|b)?[a-zA-Z0-9#/+]*)\s+([xX0-9]{6})$/);
      if (!match) continue;
      const [, chord, spec] = match;
      if (!CHORD_TOKEN_REGEX.test(chord)) continue;
      const parsed = parseFretString(spec, chord);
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
const diagramsLegend = document.querySelector<HTMLElement>('#chord-diagrams-legend');
const diagramsToggleBtn = document.querySelector<HTMLButtonElement>('#chord-diagrams-toggle');
const leftyToggleBtn = document.querySelector<HTMLButtonElement>('#chord-lefty-toggle');
const easyModeToggleBtn = document.querySelector<HTMLButtonElement>('#easy-mode-toggle');
const transposeDownBtn = document.querySelector<HTMLButtonElement>('#transpose-down');
const transposeUpBtn = document.querySelector<HTMLButtonElement>('#transpose-up');
const transposeResetBtn = document.querySelector<HTMLButtonElement>('#transpose-reset');
const transposeReadout = document.querySelector<HTMLElement>('#transpose-readout');
const keyReadout = document.querySelector<HTMLElement>('#current-key');
const fontDownBtn = document.querySelector<HTMLButtonElement>('#font-down');
const fontUpBtn = document.querySelector<HTMLButtonElement>('#font-up');
const printBtn = document.querySelector<HTMLButtonElement>('#print-chart');

// Song Insights & Practice Plan containers
const insightsSection = document.querySelector<HTMLElement>('#song-insights');
const insightsTitle = document.querySelector<HTMLElement>('#insights-essential-headline');
const insightsBar = document.querySelector<HTMLElement>('#insights-bar');
const insightsBreakdown = document.querySelector<HTMLElement>('#insights-breakdown');
const insightsLoopWrap = document.querySelector<HTMLElement>('#insights-loop-wrap');
const insightsTransWrap = document.querySelector<HTMLElement>('#insights-transitions-wrap');
const insightsCapoWrap = document.querySelector<HTMLElement>('#insights-capo-wrap');
const practicePlanSection = document.querySelector<HTMLElement>('#practice-plan');
const practicePlanList = document.querySelector<HTMLElement>('#practice-plan-list');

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

const BAR_COLORS = ['#1d6b7a', '#d95f43', '#2e8b6e', '#c98a1e', '#6f5ca6', '#567385'];

if (prose) {
  const codeBlocks = [...prose.querySelectorAll<HTMLElement>('pre > code')];
  const originals = codeBlocks.map((block) => block.textContent ?? '');
  const customVoicings = extractCustomVoicings(originals);
  const instrument = prose.dataset.instrument ?? 'guitarra';
  const baseKey = keyReadout?.dataset.originalKey ?? '';
  const baseCapo = Number(prose.dataset.capo ?? 0);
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
  let easyMode = false;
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
    if (semitones !== 0 || easyMode) return standard;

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

  function renderChordCardContent(
    card: HTMLElement,
    chord: string,
    voicings: ChordVoicing[],
    pct?: number,
  ) {
    const idx = (voicingIndexByChord.get(chord) ?? 0) % voicings.length;
    const voicing = voicings[idx];
    card.replaceChildren();

    const head = document.createElement('div');
    head.className = 'chord-card-head';

    const name = document.createElement('strong');
    name.className = 'chord-card-name';
    name.textContent = chord;
    head.appendChild(name);

    if (pct !== undefined && pct > 0) {
      const pctBadge = document.createElement('span');
      pctBadge.className = 'chord-card-pct';
      pctBadge.textContent = `${pct}%`;
      head.appendChild(pctBadge);
    } else if (voicing.label) {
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
        renderChordCardContent(card, chord, voicings, pct);
      });
      card.appendChild(cycleBtn);
    }
  }

  function getTransformedBlocks(): string[] {
    return originals.map((orig) => transformBlockText(orig, semitones, preferFlats, easyMode));
  }

  function collectActiveChords(transformedBlocks: string[]): string[] {
    const merged = new Set<string>();
    for (const block of transformedBlocks) {
      for (const c of extractUniqueChords(block)) {
        merged.add(c);
      }
    }
    return [...merged];
  }

  function renderInsightsAndPlan(transformedBlocks: string[]) {
    const flatChords = extractFlatMeasureChords(transformedBlocks);
    const analysis = analyzeChordSequence(flatChords, { currentCapo: baseCapo });
    const pctByChord = new Map<string, number>();
    for (const item of analysis.distribution) {
      pctByChord.set(item.chord, item.pct);
    }

    // Show/hide Easy Mode button only if song actually has simplifiable chords (or easyMode is already on)
    if (easyModeToggleBtn) {
      const rawFlat = extractFlatMeasureChords(originals);
      const rawAnalysis = analyzeChordSequence(rawFlat);
      easyModeToggleBtn.hidden = !rawAnalysis.hasSimplifiable && !easyMode;
      easyModeToggleBtn.setAttribute('aria-pressed', String(easyMode));
      easyModeToggleBtn.classList.toggle('is-active', easyMode);
    }

    // Update finger & barre legend inside chord diagrams panel
    if (diagramsLegend) {
      if (analysis.uniqueCount > 0) {
        diagramsLegend.textContent = t('insights.diagramLegend', {
          open: analysis.openCount,
          barre: analysis.barreCount,
        });
        diagramsLegend.hidden = false;
      } else {
        diagramsLegend.hidden = true;
      }
    }

    // Render Song Insights Card
    if (insightsSection && analysis.distribution.length > 0) {
      insightsSection.hidden = false;

      if (insightsTitle) {
        insightsTitle.textContent = t('insights.essentialHeadline', {
          count: analysis.essentialChords.length,
          pct: analysis.essentialPct,
        });
      }

      if (insightsBar) {
        insightsBar.replaceChildren();
        analysis.distribution.slice(0, 6).forEach((item, idx) => {
          if (item.pct <= 0) return;
          const seg = document.createElement('span');
          seg.className = 'insights-bar-seg';
          seg.style.width = `${Math.max(4, item.pct)}%`;
          seg.style.background = BAR_COLORS[idx % BAR_COLORS.length];
          seg.title = `${item.chord}: ${item.pct}%`;
          insightsBar.appendChild(seg);
        });
      }

      if (insightsBreakdown) {
        insightsBreakdown.replaceChildren();
        analysis.distribution.forEach((item, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `insights-chord-chip ${item.isEssential ? 'is-essential' : ''}`;
          const dot = document.createElement('span');
          dot.className = 'insights-dot';
          dot.style.background = BAR_COLORS[idx % BAR_COLORS.length];
          const sym = document.createElement('strong');
          sym.textContent = item.chord;
          const pct = document.createElement('span');
          pct.className = 'insights-pct';
          pct.textContent = `${item.pct}%`;
          btn.append(dot, sym, pct);
          btn.addEventListener('click', () => highlightChordCard(item.chord));
          insightsBreakdown.appendChild(btn);
        });
      }

      if (insightsLoopWrap) {
        insightsLoopWrap.replaceChildren();
        if (analysis.mainLoop) {
          const label = document.createElement('span');
          label.className = 'insights-sub-label';
          label.textContent = t('insights.mainLoopLabel');

          const row = document.createElement('div');
          row.className = 'insights-loop-row';

          const seq = document.createElement('strong');
          seq.className = 'insights-loop-seq';
          seq.textContent = `${analysis.mainLoop.chords.join(' → ')} ↻`;

          const meta = document.createElement('span');
          meta.className = 'insights-loop-meta';
          meta.textContent = t('insights.mainLoopMeta', {
            times: analysis.mainLoop.occurrences,
            pct: analysis.mainLoop.coveragePct,
          });

          const loopBtn = document.createElement('button');
          loopBtn.type = 'button';
          loopBtn.className = 'btn btn-secondary insights-loop-btn';
          loopBtn.textContent = t('insights.practiceLoopBtn');
          loopBtn.addEventListener('click', () => {
            window.dispatchEvent(
              new CustomEvent('open-chords:practice-loop-main', { detail: { speed: 0.75 } }),
            );
          });

          row.append(seq, meta, loopBtn);
          insightsLoopWrap.append(label, row);
          insightsLoopWrap.hidden = false;
        } else {
          insightsLoopWrap.hidden = true;
        }
      }

      if (insightsTransWrap) {
        insightsTransWrap.replaceChildren();
        if (analysis.topTransitions.length > 0) {
          const label = document.createElement('span');
          label.className = 'insights-sub-label';
          label.textContent = t('insights.transitionsLabel');

          const list = document.createElement('div');
          list.className = 'insights-trans-list';
          for (const tr of analysis.topTransitions) {
            const chip = document.createElement('span');
            chip.className = 'insights-trans-chip';
            chip.textContent = `${tr.from} → ${tr.to}`;
            const count = document.createElement('small');
            count.textContent = `${tr.count}×`;
            chip.appendChild(count);
            list.appendChild(chip);
          }
          insightsTransWrap.append(label, list);
          insightsTransWrap.hidden = false;
        } else {
          insightsTransWrap.hidden = true;
        }
      }

      if (insightsCapoWrap) {
        insightsCapoWrap.replaceChildren();
        if (analysis.barreCount === 0) {
          const badge = document.createElement('span');
          badge.className = 'insights-capo-good';
          badge.textContent = t('insights.noBarreBadge');
          insightsCapoWrap.appendChild(badge);
          insightsCapoWrap.hidden = false;
        } else if (analysis.suggestedCapo && semitones === 0) {
          const cap = analysis.suggestedCapo;
          const text = document.createElement('span');
          text.className = 'insights-capo-tip';
          text.textContent = t('insights.capoTip', {
            capo: cap.capo,
            chords: cap.sampleChords.join(', '),
          });
          const applyBtn = document.createElement('button');
          applyBtn.type = 'button';
          applyBtn.className = 'tool-btn tool-btn-subtle';
          applyBtn.textContent = t('insights.applyCapo', { capo: cap.capo });
          applyBtn.addEventListener('click', () => {
            semitones = -cap.capo;
            renderTransposition();
          });
          insightsCapoWrap.append(text, applyBtn);
          insightsCapoWrap.hidden = false;
        } else {
          insightsCapoWrap.hidden = true;
        }
      }
    } else if (insightsSection) {
      insightsSection.hidden = true;
    }

    // Render 3-Step Personalized Practice Plan
    if (practicePlanSection && practicePlanList && analysis.distribution.length > 0) {
      practicePlanSection.hidden = false;
      practicePlanList.replaceChildren();

      const essNames = analysis.essentialChords.map((c) => c.chord).join(', ');
      const loopNames = analysis.mainLoop
        ? analysis.mainLoop.chords.join(' – ')
        : analysis.essentialChords
            .slice(0, 3)
            .map((c) => c.chord)
            .join(' – ');
      const secNames = analysis.secondaryChords.map((c) => c.chord).join(', ');

      const steps = [
        {
          title: t('plan.step1Title'),
          body: t('plan.step1Body', {
            chords: essNames,
            pct: analysis.essentialPct,
          }),
        },
        {
          title: t('plan.step2Title'),
          body: t('plan.step2Body', { loop: loopNames }),
        },
        {
          title: t('plan.step3Title'),
          body: secNames
            ? t('plan.step3BodyWithSec', { secondary: secNames })
            : t('plan.step3BodyClean', { chords: essNames }),
        },
      ];

      steps.forEach((step, idx) => {
        const li = document.createElement('li');
        li.className = 'plan-step';
        const num = document.createElement('span');
        num.className = 'plan-step-num';
        num.textContent = String(idx + 1);
        const content = document.createElement('div');
        const h = document.createElement('strong');
        h.textContent = step.title;
        const p = document.createElement('p');
        p.textContent = step.body;
        content.append(h, p);
        li.append(num, content);
        practicePlanList.appendChild(li);
      });
    } else if (practicePlanSection) {
      practicePlanSection.hidden = true;
    }

    return pctByChord;
  }

  function dispatchChordsUpdate() {
    window.dispatchEvent(
      new CustomEvent('open-chords:chords-update', {
        detail: { semitones, easyMode, leftHanded, preferFlats },
      }),
    );
  }

  function renderChordStripAndDiagrams() {
    if (codeBlocks.length === 0) return;
    const transformedBlocks = getTransformedBlocks();
    const chords = collectActiveChords(transformedBlocks);
    const pctByChord = renderInsightsAndPlan(transformedBlocks);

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
        renderChordCardContent(card, chord, voicings, pctByChord.get(chord));
        diagramsGrid.appendChild(card);
        renderedCount += 1;
      }

      diagramsSection.hidden = renderedCount === 0;
      diagramsGrid.hidden = diagramsCollapsed;
    }
  }

  function renderTransposition() {
    for (let i = 0; i < codeBlocks.length; i += 1) {
      codeBlocks[i].textContent = transformBlockText(originals[i], semitones, preferFlats, easyMode);
    }

    if (transposeReadout) {
      const sign = semitones > 0 ? `+${semitones}` : `${semitones}`;
      transposeReadout.textContent = semitones === 0 ? t('chart.original') : `${sign} st`;
    }

    if (keyReadout && baseKey) {
      const transposedKey = CHORD_TOKEN_REGEX.test(baseKey)
        ? transformChordToken(baseKey, semitones, preferFlats, easyMode)
        : baseKey;
      keyReadout.textContent = transposedKey;
    }

    renderChordStripAndDiagrams();
    dispatchChordsUpdate();
  }

  updateLeftyUi();
  renderChordStripAndDiagrams();
  initPracticePlayer();
  dispatchChordsUpdate();

  easyModeToggleBtn?.addEventListener('click', () => {
    easyMode = !easyMode;
    renderTransposition();
  });

  leftyToggleBtn?.addEventListener('click', () => {
    leftHanded = !leftHanded;
    try {
      localStorage.setItem('open-chords-lefty', leftHanded ? '1' : '0');
    } catch {
      // Ignore storage failures
    }
    updateLeftyUi();
    renderChordStripAndDiagrams();
    dispatchChordsUpdate();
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
    easyMode = false;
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

  function requestWakeLock() {
    void acquireWakeLockHold('autoscroll');
  }

  function releaseWakeLock() {
    void releaseWakeLockHold('autoscroll');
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
