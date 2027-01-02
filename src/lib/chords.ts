export interface BarreSpec {
  fret: number;
  fromString: number; // 0 = lowest pitch string (6th on guitar), strings-1 = highest
  toString: number;
  finger?: number;
}

export interface ChordVoicing {
  /** Fret numbers from lowest string to highest string. -1 = muted (x), 0 = open (o). */
  frets: number[];
  /** Optional finger numbers (1-4) matching frets array; 0 = open/muted/unspecified. */
  fingers?: number[];
  /** Optional barre indicator across consecutive strings at a single fret. */
  barre?: BarreSpec;
  /** Optional short label for this voicing (e.g. "Abierto", "Cejilla"). */
  label?: string;
}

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

const CANONICAL_ROOTS = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

const CHORD_PARSE_RE =
  /^([A-G](?:#|b)?)(m(?!aj)|maj|min|dim|aug|sus|add)?(\d+)?((?:sus|add|dim|aug|maj|#5|b5|#9|b9|b13|#11)\d*)*(\/[A-G](?:#|b)?)?$/;

/**
 * Hand-verified primary (and alternate) guitar voicings in standard E-A-D-G-B-e tuning.
 * Keys use canonical root names (C, C#, D, Eb, E, F, F#, G, Ab, A, Bb, B).
 */
const GUITAR_OPEN_VOICINGS: Record<string, ChordVoicing[]> = {
  // Major
  C: [
    { frets: [-1, 3, 2, 0, 1, 0], fingers: [0, 3, 2, 0, 1, 0], label: 'Abierto' },
    { frets: [-1, 3, 5, 5, 5, 3], fingers: [0, 1, 2, 3, 4, 1], barre: { fret: 3, fromString: 1, toString: 5, finger: 1 }, label: 'Cejilla' },
  ],
  D: [
    { frets: [-1, -1, 0, 2, 3, 2], fingers: [0, 0, 0, 1, 3, 2], label: 'Abierto' },
    { frets: [-1, 5, 7, 7, 7, 5], fingers: [0, 1, 2, 3, 4, 1], barre: { fret: 5, fromString: 1, toString: 5, finger: 1 }, label: 'Cejilla' },
  ],
  E: [
    { frets: [0, 2, 2, 1, 0, 0], fingers: [0, 2, 3, 1, 0, 0], label: 'Abierto' },
    { frets: [-1, 7, 9, 9, 9, 7], fingers: [0, 1, 2, 3, 4, 1], barre: { fret: 7, fromString: 1, toString: 5, finger: 1 }, label: 'Cejilla' },
  ],
  F: [
    { frets: [1, 3, 3, 2, 1, 1], fingers: [1, 3, 4, 2, 1, 1], barre: { fret: 1, fromString: 0, toString: 5, finger: 1 }, label: 'Cejilla' },
    { frets: [-1, -1, 3, 2, 1, 1], fingers: [0, 0, 3, 2, 1, 1], barre: { fret: 1, fromString: 4, toString: 5, finger: 1 }, label: 'Fácil' },
  ],
  G: [
    { frets: [3, 2, 0, 0, 0, 3], fingers: [2, 1, 0, 0, 0, 3], label: 'Abierto' },
    { frets: [3, 2, 0, 0, 3, 3], fingers: [2, 1, 0, 0, 3, 4], label: '4 dedos' },
    { frets: [3, 5, 5, 4, 3, 3], fingers: [1, 3, 4, 2, 1, 1], barre: { fret: 3, fromString: 0, toString: 5, finger: 1 }, label: 'Cejilla' },
  ],
  A: [
    { frets: [-1, 0, 2, 2, 2, 0], fingers: [0, 0, 1, 2, 3, 0], label: 'Abierto' },
    { frets: [5, 7, 7, 6, 5, 5], fingers: [1, 3, 4, 2, 1, 1], barre: { fret: 5, fromString: 0, toString: 5, finger: 1 }, label: 'Cejilla' },
  ],
  B: [
    { frets: [-1, 2, 4, 4, 4, 2], fingers: [0, 1, 2, 3, 4, 1], barre: { fret: 2, fromString: 1, toString: 5, finger: 1 }, label: 'Cejilla' },
    { frets: [7, 9, 9, 8, 7, 7], fingers: [1, 3, 4, 2, 1, 1], barre: { fret: 7, fromString: 0, toString: 5, finger: 1 }, label: 'Traste 7' },
  ],
  Bb: [
    { frets: [-1, 1, 3, 3, 3, 1], fingers: [0, 1, 2, 3, 4, 1], barre: { fret: 1, fromString: 1, toString: 5, finger: 1 }, label: 'Cejilla' },
    { frets: [6, 8, 8, 7, 6, 6], fingers: [1, 3, 4, 2, 1, 1], barre: { fret: 6, fromString: 0, toString: 5, finger: 1 }, label: 'Traste 6' },
  ],

  // Minor
  Am: [
    { frets: [-1, 0, 2, 2, 1, 0], fingers: [0, 0, 2, 3, 1, 0], label: 'Abierto' },
    { frets: [5, 7, 7, 5, 5, 5], fingers: [1, 3, 4, 1, 1, 1], barre: { fret: 5, fromString: 0, toString: 5, finger: 1 }, label: 'Cejilla' },
  ],
  Dm: [
    { frets: [-1, -1, 0, 2, 3, 1], fingers: [0, 0, 0, 2, 3, 1], label: 'Abierto' },
    { frets: [-1, 5, 7, 7, 6, 5], fingers: [0, 1, 3, 4, 2, 1], barre: { fret: 5, fromString: 1, toString: 5, finger: 1 }, label: 'Cejilla' },
  ],
  Em: [
    { frets: [0, 2, 2, 0, 0, 0], fingers: [0, 2, 3, 0, 0, 0], label: 'Abierto' },
    { frets: [-1, 7, 9, 9, 8, 7], fingers: [0, 1, 3, 4, 2, 1], barre: { fret: 7, fromString: 1, toString: 5, finger: 1 }, label: 'Cejilla' },
  ],
  Bm: [
    { frets: [-1, 2, 4, 4, 3, 2], fingers: [0, 1, 3, 4, 2, 1], barre: { fret: 2, fromString: 1, toString: 5, finger: 1 }, label: 'Cejilla' },
    { frets: [-1, -1, 4, 4, 3, 2], fingers: [0, 0, 3, 4, 2, 1], label: 'Fácil' },
  ],
  'F#m': [
    { frets: [2, 4, 4, 2, 2, 2], fingers: [1, 3, 4, 1, 1, 1], barre: { fret: 2, fromString: 0, toString: 5, finger: 1 }, label: 'Cejilla' },
    { frets: [-1, -1, 4, 2, 2, 2], fingers: [0, 0, 3, 1, 1, 1], barre: { fret: 2, fromString: 3, toString: 5, finger: 1 }, label: 'Fácil' },
  ],
  'C#m': [
    { frets: [-1, 4, 6, 6, 5, 4], fingers: [0, 1, 3, 4, 2, 1], barre: { fret: 4, fromString: 1, toString: 5, finger: 1 }, label: 'Cejilla' },
    { frets: [-1, 4, 2, 1, 2, 0], fingers: [0, 4, 2, 1, 3, 0], label: 'Abierto' },
  ],

  // Dominant 7
  C7: [{ frets: [-1, 3, 2, 3, 1, 0], fingers: [0, 3, 2, 4, 1, 0], label: 'Abierto' }],
  D7: [{ frets: [-1, -1, 0, 2, 1, 2], fingers: [0, 0, 0, 2, 1, 3], label: 'Abierto' }],
  E7: [
    { frets: [0, 2, 0, 1, 0, 0], fingers: [0, 2, 0, 1, 0, 0], label: 'Abierto' },
    { frets: [0, 2, 2, 1, 3, 0], fingers: [0, 2, 3, 1, 4, 0], label: '4 dedos' },
  ],
  G7: [{ frets: [3, 2, 0, 0, 0, 1], fingers: [3, 2, 0, 0, 0, 1], label: 'Abierto' }],
  A7: [{ frets: [-1, 0, 2, 0, 2, 0], fingers: [0, 0, 2, 0, 3, 0], label: 'Abierto' }],
  B7: [{ frets: [-1, 2, 1, 2, 0, 2], fingers: [0, 2, 1, 3, 0, 4], label: 'Abierto' }],

  // Major 7
  Cmaj7: [{ frets: [-1, 3, 2, 0, 0, 0], fingers: [0, 3, 2, 0, 0, 0], label: 'Abierto' }],
  Dmaj7: [{ frets: [-1, -1, 0, 2, 2, 2], fingers: [0, 0, 0, 1, 1, 1], barre: { fret: 2, fromString: 3, toString: 5, finger: 1 }, label: 'Abierto' }],
  Emaj7: [{ frets: [0, 2, 1, 1, 0, 0], fingers: [0, 3, 1, 2, 0, 0], label: 'Abierto' }],
  Fmaj7: [
    { frets: [-1, -1, 3, 2, 1, 0], fingers: [0, 0, 3, 2, 1, 0], label: 'Abierto' },
    { frets: [-1, 3, 3, 2, 1, 0], fingers: [0, 3, 4, 2, 1, 0], label: 'Con bajo C' },
  ],
  Gmaj7: [{ frets: [3, 2, 0, 0, 0, 2], fingers: [3, 2, 0, 0, 0, 1], label: 'Abierto' }],
  Amaj7: [{ frets: [-1, 0, 2, 1, 2, 0], fingers: [0, 0, 2, 1, 3, 0], label: 'Abierto' }],

  // Minor 7
  Am7: [{ frets: [-1, 0, 2, 0, 1, 0], fingers: [0, 0, 2, 0, 1, 0], label: 'Abierto' }],
  Dm7: [{ frets: [-1, -1, 0, 2, 1, 1], fingers: [0, 0, 0, 2, 1, 1], barre: { fret: 1, fromString: 4, toString: 5, finger: 1 }, label: 'Abierto' }],
  Em7: [
    { frets: [0, 2, 0, 0, 0, 0], fingers: [0, 2, 0, 0, 0, 0], label: 'Abierto' },
    { frets: [0, 2, 2, 0, 3, 0], fingers: [0, 1, 2, 0, 3, 0], label: 'Alternativo' },
  ],

  // Sus & Add9
  Asus2: [{ frets: [-1, 0, 2, 2, 0, 0], fingers: [0, 0, 2, 3, 0, 0], label: 'Abierto' }],
  Asus4: [{ frets: [-1, 0, 2, 2, 3, 0], fingers: [0, 0, 1, 2, 3, 0], label: 'Abierto' }],
  Dsus2: [{ frets: [-1, -1, 0, 2, 3, 0], fingers: [0, 0, 0, 1, 3, 0], label: 'Abierto' }],
  Dsus4: [{ frets: [-1, -1, 0, 2, 3, 3], fingers: [0, 0, 0, 1, 2, 3], label: 'Abierto' }],
  Esus4: [{ frets: [0, 2, 2, 2, 0, 0], fingers: [0, 1, 2, 3, 0, 0], label: 'Abierto' }],
  Cadd9: [{ frets: [-1, 3, 2, 0, 3, 3], fingers: [0, 2, 1, 0, 3, 4], label: 'Abierto' }],
  Gadd9: [{ frets: [3, 2, 0, 2, 0, 3], fingers: [2, 1, 0, 3, 0, 4], label: 'Abierto' }],
  Dadd9: [{ frets: [-1, -1, 0, 2, 3, 0], fingers: [0, 0, 0, 1, 3, 0], label: 'Abierto' }],
  Eadd9: [{ frets: [0, 2, 4, 1, 0, 0], fingers: [0, 2, 4, 1, 0, 0], label: 'Abierto' }],
  Aadd9: [{ frets: [-1, 0, 2, 4, 2, 0], fingers: [0, 0, 1, 4, 2, 0], label: 'Abierto' }],

  // Popular slash chords
  'G/B': [{ frets: [-1, 2, 0, 0, 3, 3], fingers: [0, 1, 0, 0, 3, 4], label: 'Inversión' }],
  'D/F#': [{ frets: [2, 0, 0, 2, 3, 2], fingers: [1, 0, 0, 2, 4, 3], label: 'Inversión' }],
  'C/G': [{ frets: [3, 3, 2, 0, 1, 0], fingers: [3, 4, 2, 0, 1, 0], label: 'Inversión' }],
  'Am/G': [{ frets: [3, 0, 2, 2, 1, 0], fingers: [3, 0, 2, 4, 1, 0], label: 'Inversión' }],
  'F/C': [{ frets: [-1, 3, 3, 2, 1, 1], fingers: [0, 3, 4, 2, 1, 1], barre: { fret: 1, fromString: 4, toString: 5, finger: 1 }, label: 'Inversión' }],
  'Em/B': [{ frets: [-1, 2, 2, 0, 0, 0], fingers: [0, 1, 2, 0, 0, 0], label: 'Inversión' }],
};

function normalizeQuality(quality = '', ext = '', mods = ''): string {
  const q = quality === 'min' ? 'm' : quality;
  return `${q}${ext}${mods}`;
}

function buildMovableGuitarVoicings(rootIdx: number, qualKey: string): ChordVoicing[] {
  // E-shape root on 6th string (E = 4)
  const fE = (rootIdx - 4 + 12) % 12 || 12;
  // A-shape root on 5th string (A = 9)
  const fA = (rootIdx - 9 + 12) % 12 || 12;
  // D-shape root on 4th string (D = 2)
  const fD = (rootIdx - 2 + 12) % 12 || 12;

  const preferAFirst = fA <= fE;

  const eMajor: ChordVoicing = {
    frets: [fE, fE + 2, fE + 2, fE + 1, fE, fE],
    fingers: [1, 3, 4, 2, 1, 1],
    barre: { fret: fE, fromString: 0, toString: 5, finger: 1 },
    label: `Cejilla ${fE}`,
  };
  const aMajor: ChordVoicing = {
    frets: [-1, fA, fA + 2, fA + 2, fA + 2, fA],
    fingers: [0, 1, 2, 3, 4, 1],
    barre: { fret: fA, fromString: 1, toString: 5, finger: 1 },
    label: `Cejilla ${fA}`,
  };
  const eMinor: ChordVoicing = {
    frets: [fE, fE + 2, fE + 2, fE, fE, fE],
    fingers: [1, 3, 4, 1, 1, 1],
    barre: { fret: fE, fromString: 0, toString: 5, finger: 1 },
    label: `Cejilla ${fE}`,
  };
  const aMinor: ChordVoicing = {
    frets: [-1, fA, fA + 2, fA + 2, fA + 1, fA],
    fingers: [0, 1, 3, 4, 2, 1],
    barre: { fret: fA, fromString: 1, toString: 5, finger: 1 },
    label: `Cejilla ${fA}`,
  };

  switch (qualKey) {
    case '':
      return preferAFirst ? [aMajor, eMajor] : [eMajor, aMajor];
    case 'm':
      return preferAFirst ? [aMinor, eMinor] : [eMinor, aMinor];
    case '7': {
      const e7: ChordVoicing = {
        frets: [fE, fE + 2, fE, fE + 1, fE, fE],
        fingers: [1, 3, 1, 2, 1, 1],
        barre: { fret: fE, fromString: 0, toString: 5, finger: 1 },
        label: `Cejilla ${fE}`,
      };
      const a7: ChordVoicing = {
        frets: [-1, fA, fA + 2, fA, fA + 2, fA],
        fingers: [0, 1, 3, 1, 4, 1],
        barre: { fret: fA, fromString: 1, toString: 5, finger: 1 },
        label: `Cejilla ${fA}`,
      };
      return preferAFirst ? [a7, e7] : [e7, a7];
    }
    case 'm7': {
      const em7: ChordVoicing = {
        frets: [fE, fE + 2, fE, fE, fE, fE],
        fingers: [1, 3, 1, 1, 1, 1],
        barre: { fret: fE, fromString: 0, toString: 5, finger: 1 },
        label: `Cejilla ${fE}`,
      };
      const am7: ChordVoicing = {
        frets: [-1, fA, fA + 2, fA, fA + 1, fA],
        fingers: [0, 1, 3, 1, 2, 1],
        barre: { fret: fA, fromString: 1, toString: 5, finger: 1 },
        label: `Cejilla ${fA}`,
      };
      return preferAFirst ? [am7, em7] : [em7, am7];
    }
    case 'maj7':
      return [
        {
          frets: [-1, fA, fA + 2, fA + 1, fA + 2, fA],
          fingers: [0, 1, 3, 2, 4, 1],
          barre: { fret: fA, fromString: 1, toString: 5, finger: 1 },
          label: `Cejilla ${fA}`,
        },
      ];
    case 'sus2':
    case 'add9':
      return [
        {
          frets: [-1, fA, fA + 2, fA + 2, fA, fA],
          fingers: [0, 1, 3, 4, 1, 1],
          barre: { fret: fA, fromString: 1, toString: 5, finger: 1 },
          label: `Cejilla ${fA}`,
        },
      ];
    case 'sus4':
    case '7sus4':
      return [
        {
          frets: [fE, fE + 2, fE + 2, fE + 2, fE, fE],
          fingers: [1, 2, 3, 4, 1, 1],
          barre: { fret: fE, fromString: 0, toString: 5, finger: 1 },
          label: `Cejilla ${fE}`,
        },
      ];
    case '5':
      return [
        {
          frets: [fE, fE + 2, fE + 2, -1, -1, -1],
          fingers: [1, 3, 4, 0, 0, 0],
          label: 'Power chord',
        },
        {
          frets: [-1, fA, fA + 2, fA + 2, -1, -1],
          fingers: [0, 1, 3, 4, 0, 0],
          label: '5ª cuerda',
        },
      ];
    case 'dim':
      return [
        {
          frets: [-1, fA, fA + 1, fA + 2, fA + 1, -1],
          fingers: [0, 1, 2, 4, 3, 0],
          label: `Traste ${fA}`,
        },
      ];
    case 'dim7':
      return [
        {
          frets: [-1, -1, fD, fD + 1, fD, fD + 1],
          fingers: [0, 0, 1, 3, 2, 4],
          label: `Traste ${fD}`,
        },
      ];
    case 'm7b5':
      return [
        {
          frets: [-1, fA, fA + 1, fA, fA + 1, -1],
          fingers: [0, 1, 3, 2, 4, 0],
          label: `Traste ${fA}`,
        },
      ];
    case 'aug':
      return [
        {
          frets: [-1, fA, fA + 3, fA + 2, fA + 2, -1],
          fingers: [0, 1, 4, 2, 3, 0],
          label: `Traste ${fA}`,
        },
      ];
    case '6':
      return [
        {
          frets: [-1, fA, fA + 2, fA + 2, fA + 2, fA + 2],
          fingers: [0, 1, 3, 3, 3, 3],
          barre: { fret: fA + 2, fromString: 2, toString: 5, finger: 3 },
          label: `Traste ${fA}`,
        },
      ];
    case 'm6':
      return [
        {
          frets: [-1, fA, fA + 2, fA + 2, fA + 1, fA + 2],
          fingers: [0, 1, 3, 3, 2, 4],
          label: `Traste ${fA}`,
        },
      ];
    case '9':
      if (fA >= 2) {
        return [
          {
            frets: [-1, fA, fA - 1, fA, fA, fA],
            fingers: [0, 2, 1, 3, 3, 3],
            barre: { fret: fA, fromString: 3, toString: 5, finger: 3 },
            label: `Traste ${fA - 1}`,
          },
        ];
      }
      return [aMajor];
    default:
      // Graceful fallback to minor or major movable chord
      return qualKey.startsWith('m') && !qualKey.startsWith('maj')
        ? preferAFirst
          ? [aMinor, eMinor]
          : [eMinor, aMinor]
        : preferAFirst
          ? [aMajor, eMajor]
          : [eMajor, aMajor];
  }
}

/**
 * Infers ergonomic guitar left-hand finger numbers (1-4) for a 6-string fret array.
 */
export function inferFingers(frets: number[], barre?: BarreSpec): number[] {
  const fingers = frets.map(() => 0);
  const barreFret = barre?.fret ?? -1;

  if (barre) {
    for (let s = barre.fromString; s <= barre.toString; s += 1) {
      if (frets[s] === barre.fret) {
        fingers[s] = barre.finger ?? 1;
      }
    }
  }

  const remaining: { s: number; fret: number }[] = [];
  for (let s = 0; s < frets.length; s += 1) {
    const f = frets[s];
    if (f > 0 && !(barre && f === barreFret && s >= barre.fromString && s <= barre.toString)) {
      remaining.push({ s, fret: f });
    }
  }

  remaining.sort((a, b) => (a.fret !== b.fret ? a.fret - b.fret : a.s - b.s));
  let nextFinger = barre ? 2 : 1;
  for (const item of remaining) {
    fingers[item.s] = Math.min(4, nextFinger);
    if (nextFinger < 4) nextFinger += 1;
  }
  return fingers;
}

/**
 * Parses an inline 6-character voicing token like "x02210" or "320003" from chart markdown,
 * inheriting hand-verified finger numbers when matching a known shape or inferring them otherwise.
 */
export function parseFretString(spec: string, chordSymbol?: string): ChordVoicing | null {
  const clean = spec.trim();
  if (!/^[xX0-9]{6}$/.test(clean)) return null;
  const frets = [...clean].map((ch) => (ch.toLowerCase() === 'x' ? -1 : Number(ch)));

  if (chordSymbol) {
    const known = getGuitarVoicings(chordSymbol);
    const exact = known.find(
      (v) => v.frets.length === frets.length && v.frets.every((f, i) => f === frets[i]),
    );
    if (exact) {
      return { ...exact, label: exact.label ?? 'Sugerido' };
    }
  }

  // Detect simple barre if lowest non-zero fret appears >= 3 times
  const positive = frets.filter((f) => f > 0);
  let barre: BarreSpec | undefined;
  if (positive.length >= 4) {
    const minFret = Math.min(...positive);
    const firstIdx = frets.indexOf(minFret);
    const lastIdx = frets.lastIndexOf(minFret);
    const count = frets.filter((f) => f === minFret).length;
    if (count >= 3 && lastIdx - firstIdx >= 2) {
      barre = { fret: minFret, fromString: firstIdx, toString: lastIdx, finger: 1 };
    }
  }
  return { frets, fingers: inferFingers(frets, barre), barre, label: 'Sugerido' };
}

/**
 * Returns true when the primary guitar voicing for a chord requires a full barre (>= 3 strings).
 */
export function isBarreChord(chordSymbol: string): boolean {
  const voicings = getGuitarVoicings(chordSymbol);
  const first = voicings[0];
  if (!first?.barre) return false;
  return first.barre.toString - first.barre.fromString >= 2;
}

/**
 * Looks up one or more guitar voicings for any chord symbol (including transposed and slash chords).
 */
export function getGuitarVoicings(chordSymbol: string): ChordVoicing[] {
  const match = chordSymbol.trim().match(CHORD_PARSE_RE);
  if (!match) return [];

  const [, rawRoot, quality = '', ext = '', mods = '', rawBass = ''] = match;
  const rootIdx = NOTE_INDEX[rawRoot];
  if (rootIdx === undefined) return [];

  const canonRoot = CANONICAL_ROOTS[rootIdx];
  const qualKey = normalizeQuality(quality, ext, mods);

  // Check exact slash chord match first (e.g. G/B, D/F#, C/G)
  if (rawBass) {
    const bassIdx = NOTE_INDEX[rawBass.slice(1)];
    if (bassIdx !== undefined) {
      const slashKey = `${canonRoot}${qualKey}/${CANONICAL_ROOTS[bassIdx]}`;
      if (GUITAR_OPEN_VOICINGS[slashKey]) {
        return GUITAR_OPEN_VOICINGS[slashKey];
      }
    }
  }

  const baseKey = `${canonRoot}${qualKey}`;
  if (GUITAR_OPEN_VOICINGS[baseKey]) {
    return GUITAR_OPEN_VOICINGS[baseKey];
  }

  return buildMovableGuitarVoicings(rootIdx, qualKey);
}

/**
 * Builds an accessible Spanish description of a guitar chord voicing for screen readers.
 */
export function describeVoicing(chordSymbol: string, voicing: ChordVoicing): string {
  const parts = voicing.frets.map((fret, idx) => {
    const stringNum = 6 - idx;
    if (fret < 0) return `cuerda ${stringNum} muda`;
    if (fret === 0) return `cuerda ${stringNum} al aire`;
    return `cuerda ${stringNum} traste ${fret}`;
  });
  return `Diagrama del acorde ${chordSymbol} en guitarra: ${parts.join(', ')}.`;
}

/**
 * Renders a crisp, theme-aware, accessible inline SVG chord diagram.
 */
export function createChordDiagramSvg(
  chordSymbol: string,
  voicing: ChordVoicing,
  options: { leftHanded?: boolean } = {},
): SVGSVGElement {
  const NS = 'http://www.w3.org/2000/svg';
  const leftHanded = Boolean(options.leftHanded);
  const stringCount = voicing.frets.length;

  // Determine starting fret window (4 frets tall by default, 5 if wide stretch)
  const fretted = voicing.frets.filter((f) => f > 0);
  const maxFret = fretted.length > 0 ? Math.max(...fretted) : 0;
  const minFret = fretted.length > 0 ? Math.min(...fretted) : 1;
  const startFret = maxFret <= 4 ? 1 : minFret;
  const fretRows = Math.min(5, Math.max(4, maxFret - startFret + 1));

  // Geometry in SVG user units
  const padLeft = 28;
  const padRight = 14;
  const padTop = 22;
  const padBottom = 18;
  const stringGap = 17;
  const fretGap = 20;

  const gridWidth = (stringCount - 1) * stringGap;
  const gridHeight = fretRows * fretGap;
  const width = padLeft + gridWidth + padRight;
  const height = padTop + gridHeight + padBottom;

  const xForString = (stringIndex: number) => {
    const visualIdx = leftHanded ? stringCount - 1 - stringIndex : stringIndex;
    return padLeft + visualIdx * stringGap;
  };

  const yForFret = (fretOffset: number) => padTop + fretOffset * fretGap;

  const el = <K extends keyof SVGElementTagNameMap>(
    tag: K,
    attrs: Record<string, string | number>,
  ): SVGElementTagNameMap[K] => {
    const node = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, String(v));
    }
    return node;
  };

  const svg = el('svg', {
    class: 'chord-svg',
    viewBox: `0 0 ${width} ${height}`,
    role: 'img',
    'aria-label': describeVoicing(chordSymbol, voicing),
  });

  // Top nut or fret position label
  if (startFret === 1) {
    svg.appendChild(
      el('rect', {
        class: 'chord-nut',
        x: padLeft - 1,
        y: padTop - 3,
        width: gridWidth + 2,
        height: 4.5,
        rx: 1.5,
      }),
    );
  } else {
    const fretLabel = el('text', {
      class: 'chord-fret-num',
      x: padLeft - 9,
      y: padTop + fretGap * 0.5 + 3.5,
      'text-anchor': 'end',
    });
    fretLabel.textContent = `${startFret}fr`;
    svg.appendChild(fretLabel);
  }

  // Horizontal fret lines
  for (let r = 0; r <= fretRows; r += 1) {
    svg.appendChild(
      el('line', {
        class: r === 0 ? 'chord-fret-top' : 'chord-fret-line',
        x1: padLeft,
        y1: yForFret(r),
        x2: padLeft + gridWidth,
        y2: yForFret(r),
      }),
    );
  }

  // Vertical string lines (slightly thicker on bass strings)
  for (let s = 0; s < stringCount; s += 1) {
    const x = xForString(s);
    const strokeWidth = 1.6 - s * 0.12;
    svg.appendChild(
      el('line', {
        class: 'chord-string-line',
        x1: x,
        y1: padTop,
        x2: x,
        y2: padTop + gridHeight,
        'stroke-width': strokeWidth.toFixed(2),
      }),
    );
  }

  // Optional barre bar
  if (voicing.barre) {
    const relFret = voicing.barre.fret - startFret + 1;
    if (relFret >= 1 && relFret <= fretRows) {
      const x1 = xForString(voicing.barre.fromString);
      const x2 = xForString(voicing.barre.toString);
      const leftX = Math.min(x1, x2) - 6.5;
      const barWidth = Math.abs(x2 - x1) + 13;
      const cy = padTop + (relFret - 0.5) * fretGap;

      svg.appendChild(
        el('rect', {
          class: 'chord-barre',
          x: leftX,
          y: cy - 6.5,
          width: barWidth,
          height: 13,
          rx: 6.5,
        }),
      );

      if (voicing.barre.finger) {
        const txt = el('text', {
          class: 'chord-finger-text',
          x: leftX + barWidth / 2,
          y: cy + 3.4,
          'text-anchor': 'middle',
        });
        txt.textContent = String(voicing.barre.finger);
        svg.appendChild(txt);
      }
    }
  }

  // Open / muted indicators and finger dots
  const stringNames = ['E', 'A', 'D', 'G', 'B', 'e'];
  for (let s = 0; s < stringCount; s += 1) {
    const fret = voicing.frets[s];
    const x = xForString(s);

    // Subtle string tuning letter at bottom
    const nameEl = el('text', {
      class: 'chord-string-name',
      x,
      y: padTop + gridHeight + 13,
      'text-anchor': 'middle',
    });
    nameEl.textContent = stringNames[s] ?? '';
    svg.appendChild(nameEl);

    if (fret < 0) {
      // Muted "x" above nut
      const r = 3.5;
      const cy = padTop - 11;
      svg.appendChild(
        el('line', {
          class: 'chord-muted',
          x1: x - r,
          y1: cy - r,
          x2: x + r,
          y2: cy + r,
        }),
      );
      svg.appendChild(
        el('line', {
          class: 'chord-muted',
          x1: x + r,
          y1: cy - r,
          x2: x - r,
          y2: cy + r,
        }),
      );
      continue;
    }

    if (fret === 0) {
      // Open "o" above nut
      svg.appendChild(
        el('circle', {
          class: 'chord-open',
          cx: x,
          cy: padTop - 11,
          r: 4,
        }),
      );
      continue;
    }

    // Skip individual dot if covered by the barre bar at this fret
    if (
      voicing.barre &&
      voicing.barre.fret === fret &&
      s >= voicing.barre.fromString &&
      s <= voicing.barre.toString
    ) {
      continue;
    }

    const relFret = fret - startFret + 1;
    if (relFret < 1 || relFret > fretRows) continue;

    const cy = padTop + (relFret - 0.5) * fretGap;
    svg.appendChild(
      el('circle', {
        class: 'chord-dot',
        cx: x,
        cy,
        r: 6.5,
      }),
    );

    const finger = voicing.fingers?.[s];
    if (finger && finger > 0) {
      const fTxt = el('text', {
        class: 'chord-finger-text',
        x,
        y: cy + 3.4,
        'text-anchor': 'middle',
      });
      fTxt.textContent = String(finger);
      svg.appendChild(fTxt);
    }
  }

  return svg;
}
