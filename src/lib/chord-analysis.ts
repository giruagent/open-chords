import { isBarreChord } from './chords';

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

export const CHORD_TOKEN_RE =
  /^([A-G](?:#|b)?)(m(?!aj)|maj|min|dim|aug|sus|add)?(\d+)?((?:sus|add|dim|aug|maj|#5|b5|#9|b9|b13|#11)\d*)*(\/[A-G](?:#|b)?)?$/;

export interface ChordSection {
  name: string;
  chords: string[];
}

export interface ChordStat {
  chord: string;
  count: number;
  pct: number;
  isBarre: boolean;
  isEssential: boolean;
}

export interface ChordTransition {
  from: string;
  to: string;
  count: number;
}

export interface MainLoopInfo {
  chords: string[];
  occurrences: number;
  coveragePct: number;
}

export interface EasyCapoSuggestion {
  capo: number;
  barreCount: number;
  savedBarres: number;
  sampleChords: string[];
}

export interface ChordAnalysis {
  totalMeasures: number;
  uniqueCount: number;
  openCount: number;
  barreCount: number;
  hasSimplifiable: boolean;
  distribution: ChordStat[];
  essentialChords: ChordStat[];
  essentialPct: number;
  secondaryChords: ChordStat[];
  mainLoop: MainLoopInfo | null;
  topTransitions: ChordTransition[];
  suggestedCapo: EasyCapoSuggestion | null;
}

export function transposeChordToken(token: string, semitones: number, preferFlats = false): string {
  const step = ((semitones % 12) + 12) % 12;
  if (step === 0) return token;
  const match = token.match(CHORD_TOKEN_RE);
  if (!match) return token;
  const [, root, quality = '', ext = '', mods = '', bass = ''] = match;
  const scale = preferFlats ? FLAT_SCALE : SHARP_SCALE;
  const shift = (note: string) => {
    const idx = NOTE_INDEX[note];
    return idx === undefined ? note : scale[(idx + step) % 12];
  };
  const newRoot = shift(root);
  const newBass = bass ? `/${shift(bass.slice(1))}` : '';
  return `${newRoot}${quality}${ext}${mods}${newBass}`;
}

/**
 * Simplifies extended / slash / suspended chords into beginner-friendly major or minor triads
 * (e.g., Am7 -> Am, D7 -> D, Fmaj7 -> F, Cadd9 -> C, G/B -> G).
 */
export function simplifyChord(token: string): string {
  const match = token.trim().match(CHORD_TOKEN_RE);
  if (!match) return token;
  const [, root, quality = ''] = match;
  const isMinor = quality === 'm' || quality === 'min';
  return isMinor ? `${root}m` : root;
}

/**
 * Extracts ordered chord sections and repeated measure sequences from a markdown chart body.
 */
export function extractChordsFromMarkdown(markdown: string): {
  sections: ChordSection[];
  flatChords: string[];
  uniqueChords: string[];
} {
  const sections: ChordSection[] = [];
  const flatChords: string[] = [];
  const uniqueSet = new Set<string>();

  // Match fenced ```chords blocks (or first non-tab/non-text code block)
  const fenceRe = /```([^\n]*)\n([\s\S]*?)```/g;
  const chordBlocks: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = fenceRe.exec(markdown)) !== null) {
    const lang = match[1].trim().toLowerCase();
    const content = match[2];
    if (lang === 'chords') {
      chordBlocks.push(content);
    } else if (!lang && !/^[eBGDAE]\|/m.test(content) && !/^\s*E\s+A\s+D\s+G\s+B\s+e/m.test(content)) {
      chordBlocks.push(content);
    }
  }

  let currentSection: ChordSection | null = null;

  for (const block of chordBlocks) {
    const lines = block.split(/\r?\n/);
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) continue;

      const headerMatch = line.match(/^\[([^\]]+)\]$/);
      if (headerMatch) {
        currentSection = { name: headerMatch[1].trim(), chords: [] };
        sections.push(currentSection);
        continue;
      }

      // Check for repeat indicator like (x2) or (x4)
      const repMatch = line.match(/\(x(\d+)\)/i);
      const repeat = repMatch ? Math.min(8, Math.max(1, Number(repMatch[1]))) : 1;

      // Extract valid chord tokens from the line
      const cleaned = line.replace(/\(x\d+\)/gi, ' ').replace(/[|/:,]+/g, ' ');
      const tokens = cleaned.split(/\s+/).filter(Boolean);
      const lineChords: string[] = [];
      for (const tok of tokens) {
        if (CHORD_TOKEN_RE.test(tok)) {
          lineChords.push(tok);
        }
      }

      if (lineChords.length === 0) continue;

      if (!currentSection) {
        currentSection = { name: 'Progresión', chords: [] };
        sections.push(currentSection);
      }

      for (let r = 0; r < repeat; r += 1) {
        for (const c of lineChords) {
          currentSection.chords.push(c);
          flatChords.push(c);
          uniqueSet.add(c);
        }
      }
    }
  }

  return {
    sections: sections.filter((s) => s.chords.length > 0),
    flatChords,
    uniqueChords: [...uniqueSet],
  };
}

/**
 * Computes chord usage percentages, essential chords, most repeated loop & transitions,
 * barre counts, and an optional beginner-friendly capo suggestion.
 */
export function analyzeChordSequence(
  flatChords: string[],
  options: { currentCapo?: number } = {},
): ChordAnalysis {
  const counts = new Map<string, number>();
  for (const c of flatChords) {
    counts.set(c, (counts.get(c) ?? 0) + 1);
  }

  const totalMeasures = flatChords.length;
  const sortedEntries = [...counts.entries()].sort((a, b) => b[1] - a[1]);

  let cumulative = 0;
  const distribution: ChordStat[] = sortedEntries.map(([chord, count], idx) => {
    const pct = totalMeasures > 0 ? Math.round((count / totalMeasures) * 100) : 0;
    const barre = isBarreChord(chord);
    const isEssential = idx < 4 && (idx === 0 || cumulative < 80);
    if (isEssential) cumulative += pct;
    return { chord, count, pct, isBarre: barre, isEssential };
  });

  const essentialChords = distribution.filter((d) => d.isEssential);
  const essentialCountSum = essentialChords.reduce((acc, d) => acc + d.count, 0);
  const essentialPct =
    totalMeasures > 0 ? Math.min(100, Math.round((essentialCountSum / totalMeasures) * 100)) : 0;
  const secondaryChords = distribution.filter((d) => !d.isEssential);

  const openCount = distribution.filter((d) => !d.isBarre).length;
  const barreCount = distribution.filter((d) => d.isBarre).length;
  const hasSimplifiable = distribution.some((d) => simplifyChord(d.chord) !== d.chord);

  // Adjacent transitions (from !== to)
  const transMap = new Map<string, ChordTransition>();
  for (let i = 0; i < flatChords.length - 1; i += 1) {
    const from = flatChords[i];
    const to = flatChords[i + 1];
    if (from === to) continue;
    const key = `${from}->${to}`;
    const prev = transMap.get(key);
    if (prev) {
      prev.count += 1;
    } else {
      transMap.set(key, { from, to, count: 1 });
    }
  }
  const topTransitions = [...transMap.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

  // Detect strongest repeating loop of length 4, 3, or 2
  let mainLoop: MainLoopInfo | null = null;
  if (flatChords.length >= 4) {
    let bestScore = 0;
    for (const len of [4, 3, 2]) {
      const seqCounts = new Map<string, { chords: string[]; count: number }>();
      for (let i = 0; i <= flatChords.length - len; i += 1) {
        const slice = flatChords.slice(i, i + len);
        // Require at least 2 distinct chords in the loop
        if (new Set(slice).size < 2) continue;
        const k = slice.join('|');
        const existing = seqCounts.get(k);
        if (existing) {
          existing.count += 1;
        } else {
          seqCounts.set(k, { chords: slice, count: 1 });
        }
      }
      for (const entry of seqCounts.values()) {
        if (entry.count < 2) continue;
        // Prefer 4-chord loops slightly when frequency is comparable
        const covered = Math.min(totalMeasures, entry.count * len);
        const score = covered * (len === 4 ? 1.15 : len === 3 ? 1.05 : 1.0);
        if (score > bestScore) {
          bestScore = score;
          mainLoop = {
            chords: entry.chords,
            occurrences: entry.count,
            coveragePct: Math.min(100, Math.round((covered / totalMeasures) * 100)),
          };
        }
      }
    }
  }

  // Easy capo suggestion when current chart has >= 1 barre chord and capo === 0
  let suggestedCapo: EasyCapoSuggestion | null = null;
  if (barreCount > 0 && (options.currentCapo ?? 0) === 0 && distribution.length > 0) {
    const unique = distribution.map((d) => d.chord);
    let bestCapo: EasyCapoSuggestion | null = null;

    for (let capo = 1; capo <= 7; capo += 1) {
      // Putting capo on fret N means playing shapes N semitones lower
      const shifted = unique.map((c) => transposeChordToken(c, -capo, false));
      const nextBarres = shifted.filter((c) => isBarreChord(c)).length;
      const saved = barreCount - nextBarres;
      if (saved <= 0) continue;

      if (
        !bestCapo ||
        nextBarres < bestCapo.barreCount ||
        (nextBarres === bestCapo.barreCount && capo < bestCapo.capo)
      ) {
        bestCapo = {
          capo,
          barreCount: nextBarres,
          savedBarres: saved,
          sampleChords: shifted.slice(0, 4),
        };
      }
    }

    suggestedCapo = bestCapo;
  }

  return {
    totalMeasures,
    uniqueCount: distribution.length,
    openCount,
    barreCount,
    hasSimplifiable,
    distribution,
    essentialChords,
    essentialPct,
    secondaryChords,
    mainLoop,
    topTransitions,
    suggestedCapo,
  };
}

export interface SimilarChartCard {
  id: string;
  title: string;
  artist: string;
  album: string;
  year: number;
  chords: string[];
  matchPct: number;
}

export interface IndexedChartSignature {
  id: string;
  title: string;
  artist: string;
  artistSlug: string;
  album: string;
  year: number;
  instrument: string;
  simplifiedSet: Set<string>;
  essentialList: string[];
  isNoBarre: boolean;
}

export function buildChartSignature(
  entry: {
    id: string;
    body?: string;
    data: {
      title: string;
      artist: string;
      artistSlug: string;
      album: string;
      year: number;
      instrument: string;
    };
  },
): IndexedChartSignature {
  const { flatChords } = extractChordsFromMarkdown(entry.body ?? '');
  const analysis = analyzeChordSequence(flatChords);
  const simplifiedList = [...new Set(analysis.distribution.map((d) => simplifyChord(d.chord)))];
  const essentialList = analysis.essentialChords.map((d) => d.chord);
  return {
    id: entry.id,
    title: entry.data.title,
    artist: entry.data.artist,
    artistSlug: entry.data.artistSlug,
    album: entry.data.album,
    year: entry.data.year,
    instrument: entry.data.instrument,
    simplifiedSet: new Set(simplifiedList),
    essentialList: essentialList.length > 0 ? essentialList : simplifiedList.slice(0, 4),
    isNoBarre: analysis.uniqueCount > 0 && analysis.barreCount === 0,
  };
}

/**
 * Finds up to `limit` songs from different artists that share the highest overlap
 * of simplified guitar chords with the target chart.
 */
export function findSimilarCharts(
  target: IndexedChartSignature,
  allSignatures: IndexedChartSignature[],
  limit = 6,
): SimilarChartCard[] {
  if (target.simplifiedSet.size === 0) return [];

  const scored: { sig: IndexedChartSignature; score: number; matchPct: number }[] = [];
  for (const cand of allSignatures) {
    if (cand.id === target.id) continue;
    if (cand.artistSlug === target.artistSlug) continue;
    if (cand.instrument !== target.instrument) continue;
    if (cand.simplifiedSet.size === 0) continue;

    let intersection = 0;
    for (const c of target.simplifiedSet) {
      if (cand.simplifiedSet.has(c)) intersection += 1;
    }
    if (intersection < 2) continue;

    const union = target.simplifiedSet.size + cand.simplifiedSet.size - intersection;
    const jaccard = intersection / union;
    const overlapRatio = intersection / target.simplifiedSet.size;
    const matchPct = Math.round(overlapRatio * 100);
    const score = jaccard * 0.7 + overlapRatio * 0.3;
    scored.push({ sig: cand, score, matchPct });
  }

  scored.sort((a, b) => b.score - a.score || b.sig.year - a.sig.year);

  // Pick at most 1 song per artist for rich variety
  const usedArtists = new Set<string>();
  const result: SimilarChartCard[] = [];
  for (const item of scored) {
    if (usedArtists.has(item.sig.artistSlug)) continue;
    usedArtists.add(item.sig.artistSlug);
    result.push({
      id: item.sig.id,
      title: item.sig.title,
      artist: item.sig.artist,
      album: item.sig.album,
      year: item.sig.year,
      chords: item.sig.essentialList.slice(0, 4),
      matchPct: item.matchPct,
    });
    if (result.length >= limit) break;
  }

  return result;
}
