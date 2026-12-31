export interface StringDef {
  /** Human string number (6 down to 1 on guitar, 4 down to 1 on ukulele). */
  number: number;
  /** Display note name, e.g. "E", "Eb", "D". */
  note: string;
  /** Octave number, e.g. 2, 3, 4. */
  octave: number;
  /** MIDI note number (A4 = 69). */
  midi: number;
}

export interface TuningPreset {
  id: string;
  name: string;
  shortLabel: string;
  instrument: string;
  description: string;
  strings: StringDef[];
}

export interface PitchDetection {
  frequency: number;
  clarity: number;
  rms: number;
}

export interface NoteMatch {
  name: string;
  octave: number;
  midi: number;
  targetFreq: number;
  cents: number;
}

const NOTE_NAMES_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export const TUNING_PRESETS: TuningPreset[] = [
  {
    id: 'estandar',
    name: 'Estándar (E A D G B E)',
    shortLabel: 'E A D G B E',
    instrument: 'Guitarra (6 cuerdas)',
    description: 'Afinación universal usada en la mayoría de canciones del catálogo.',
    strings: [
      { number: 6, note: 'E', octave: 2, midi: 40 },
      { number: 5, note: 'A', octave: 2, midi: 45 },
      { number: 4, note: 'D', octave: 3, midi: 50 },
      { number: 3, note: 'G', octave: 3, midi: 55 },
      { number: 2, note: 'B', octave: 3, midi: 59 },
      { number: 1, note: 'E', octave: 4, midi: 64 },
    ],
  },
  {
    id: 'drop-d',
    name: 'Drop D (D A D G B E)',
    shortLabel: 'D A D G B E',
    instrument: 'Guitarra (6 cuerdas)',
    description: 'Baja la 6ª cuerda un tono a Re. Ideal para rock alternativo y fingerstyle (p. ej. Dear Prudence).',
    strings: [
      { number: 6, note: 'D', octave: 2, midi: 38 },
      { number: 5, note: 'A', octave: 2, midi: 45 },
      { number: 4, note: 'D', octave: 3, midi: 50 },
      { number: 3, note: 'G', octave: 3, midi: 55 },
      { number: 2, note: 'B', octave: 3, midi: 59 },
      { number: 1, note: 'E', octave: 4, midi: 64 },
    ],
  },
  {
    id: 'eb-estandar',
    name: 'Medio tono abajo (Eb)',
    shortLabel: 'Eb Ab Db Gb Bb Eb',
    instrument: 'Guitarra (6 cuerdas)',
    description: 'Todas las cuerdas un semitono más graves; tacto más suave y tono más cálido.',
    strings: [
      { number: 6, note: 'Eb', octave: 2, midi: 39 },
      { number: 5, note: 'Ab', octave: 2, midi: 44 },
      { number: 4, note: 'Db', octave: 3, midi: 49 },
      { number: 3, note: 'Gb', octave: 3, midi: 54 },
      { number: 2, note: 'Bb', octave: 3, midi: 58 },
      { number: 1, note: 'Eb', octave: 4, midi: 63 },
    ],
  },
  {
    id: 'd-estandar',
    name: 'Un tono abajo (D Standard)',
    shortLabel: 'D G C F A D',
    instrument: 'Guitarra (6 cuerdas)',
    description: 'Todas las cuerdas un tono más graves (como la acústica original de Yesterday).',
    strings: [
      { number: 6, note: 'D', octave: 2, midi: 38 },
      { number: 5, note: 'G', octave: 2, midi: 43 },
      { number: 4, note: 'C', octave: 3, midi: 48 },
      { number: 3, note: 'F', octave: 3, midi: 53 },
      { number: 2, note: 'A', octave: 3, midi: 57 },
      { number: 1, note: 'D', octave: 4, midi: 62 },
    ],
  },
  {
    id: 'dadgad',
    name: 'DADGAD (Celta / Folk)',
    shortLabel: 'D A D G A D',
    instrument: 'Guitarra (6 cuerdas)',
    description: 'Afinación modal abierta en Dsus4, muy usada en folk y arreglos acústicos.',
    strings: [
      { number: 6, note: 'D', octave: 2, midi: 38 },
      { number: 5, note: 'A', octave: 2, midi: 45 },
      { number: 4, note: 'D', octave: 3, midi: 50 },
      { number: 3, note: 'G', octave: 3, midi: 55 },
      { number: 2, note: 'A', octave: 3, midi: 57 },
      { number: 1, note: 'D', octave: 4, midi: 62 },
    ],
  },
  {
    id: 'open-g',
    name: 'Open G (D G D G B D)',
    shortLabel: 'D G D G B D',
    instrument: 'Guitarra (6 cuerdas)',
    description: 'Acorde de Sol mayor al aire; clásica para slide, blues y rock acústico.',
    strings: [
      { number: 6, note: 'D', octave: 2, midi: 38 },
      { number: 5, note: 'G', octave: 2, midi: 43 },
      { number: 4, note: 'D', octave: 3, midi: 50 },
      { number: 3, note: 'G', octave: 3, midi: 55 },
      { number: 2, note: 'B', octave: 3, midi: 59 },
      { number: 1, note: 'D', octave: 4, midi: 62 },
    ],
  },
  {
    id: 'ukulele',
    name: 'Ukulele Estándar (G C E A)',
    shortLabel: 'G C E A',
    instrument: 'Ukulele (4 cuerdas)',
    description: 'Afinación reentrante estándar para ukulele soprano, concierto y tenor.',
    strings: [
      { number: 4, note: 'G', octave: 4, midi: 67 },
      { number: 3, note: 'C', octave: 4, midi: 60 },
      { number: 2, note: 'E', octave: 4, midi: 64 },
      { number: 1, note: 'A', octave: 4, midi: 69 },
    ],
  },
];

export function midiToFrequency(midi: number, a4 = 440): number {
  return a4 * Math.pow(2, (midi - 69) / 12);
}

export function centsBetween(freq: number, targetFreq: number): number {
  return 1200 * Math.log2(freq / targetFreq);
}

export function frequencyToChromaticNote(freq: number, a4 = 440): NoteMatch {
  const midiFloat = 69 + 12 * Math.log2(freq / a4);
  const midi = Math.round(midiFloat);
  const targetFreq = midiToFrequency(midi, a4);
  const cents = centsBetween(freq, targetFreq);
  const noteIdx = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;
  return {
    name: NOTE_NAMES_SHARP[noteIdx],
    octave,
    midi,
    targetFreq,
    cents,
  };
}

export function findClosestString(
  freq: number,
  strings: StringDef[],
  a4 = 440,
): { stringDef: StringDef; cents: number; targetFreq: number } {
  let best = strings[0];
  let bestTarget = midiToFrequency(best.midi, a4);
  let bestCents = centsBetween(freq, bestTarget);

  for (let i = 1; i < strings.length; i += 1) {
    const candidate = strings[i];
    const target = midiToFrequency(candidate.midi, a4);
    const cents = centsBetween(freq, target);
    if (Math.abs(cents) < Math.abs(bestCents)) {
      best = candidate;
      bestTarget = target;
      bestCents = cents;
    }
  }

  return { stringDef: best, cents: bestCents, targetFreq: bestTarget };
}

/**
 * YIN fundamental pitch detector (de Cheveigné & Kawahara, 2002).
 * Accurately tracks low guitar strings (down to ~55 Hz) without common autocorrelation octave errors.
 */
export function detectPitchYin(
  buffer: Float32Array,
  sampleRate: number,
  options: {
    minFreq?: number;
    maxFreq?: number;
    rmsThreshold?: number;
    yinThreshold?: number;
  } = {},
): PitchDetection | null {
  const minFreq = options.minFreq ?? 55;
  const maxFreq = options.maxFreq ?? 1100;
  const rmsThreshold = options.rmsThreshold ?? 0.012;
  const yinThreshold = options.yinThreshold ?? 0.16;

  // 1. RMS noise gate & DC offset removal
  let mean = 0;
  for (let i = 0; i < buffer.length; i += 1) {
    mean += buffer[i];
  }
  mean /= buffer.length;

  let sumSq = 0;
  for (let i = 0; i < buffer.length; i += 1) {
    const v = buffer[i] - mean;
    sumSq += v * v;
  }
  const rms = Math.sqrt(sumSq / buffer.length);
  if (rms < rmsThreshold) return null;

  const halfLen = Math.floor(buffer.length / 2);
  const minTau = Math.max(2, Math.floor(sampleRate / maxFreq));
  const maxTau = Math.min(halfLen - 2, Math.ceil(sampleRate / minFreq));
  if (maxTau <= minTau) return null;

  // 2. Difference function d(tau)
  const diff = new Float32Array(maxTau + 1);
  for (let tau = 1; tau <= maxTau; tau += 1) {
    let sum = 0;
    for (let i = 0; i < halfLen; i += 1) {
      const delta = buffer[i] - buffer[i + tau];
      sum += delta * delta;
    }
    diff[tau] = sum;
  }

  // 3. Cumulative mean normalized difference function d'(tau)
  const cmndf = new Float32Array(maxTau + 1);
  cmndf[0] = 1;
  let runningSum = 0;
  for (let tau = 1; tau <= maxTau; tau += 1) {
    runningSum += diff[tau];
    cmndf[tau] = runningSum > 0 ? (diff[tau] * tau) / runningSum : 1;
  }

  // 4. Absolute threshold: pick the first local minimum below yinThreshold
  let tauEstimate = -1;
  for (let tau = minTau; tau < maxTau; tau += 1) {
    if (cmndf[tau] < yinThreshold) {
      while (tau + 1 < maxTau && cmndf[tau + 1] < cmndf[tau]) {
        tau += 1;
      }
      tauEstimate = tau;
      break;
    }
  }

  if (tauEstimate === -1) return null;

  // 5. Parabolic interpolation around tauEstimate for sub-sample precision
  const x0 = tauEstimate > 1 ? tauEstimate - 1 : tauEstimate;
  const x2 = tauEstimate + 1 <= maxTau ? tauEstimate + 1 : tauEstimate;
  let betterTau = tauEstimate;

  if (x0 !== tauEstimate && x2 !== tauEstimate) {
    const s0 = cmndf[x0];
    const s1 = cmndf[tauEstimate];
    const s2 = cmndf[x2];
    const denom = 2 * s1 - s2 - s0;
    if (Math.abs(denom) > 1e-12) {
      betterTau = tauEstimate + (s2 - s0) / (2 * denom);
    }
  }

  const frequency = sampleRate / betterTau;
  if (!Number.isFinite(frequency) || frequency < minFreq || frequency > maxFreq) {
    return null;
  }

  return {
    frequency,
    clarity: 1 - cmndf[tauEstimate],
    rms,
  };
}
