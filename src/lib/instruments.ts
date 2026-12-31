export const INSTRUMENT_IDS = [
  'guitarra',
  'bajo',
  'ukulele',
  'piano',
  'mandolina',
  'banjo',
  'charango',
  'cuatro',
  'acordeon',
  'otro',
] as const;

export type InstrumentId = (typeof INSTRUMENT_IDS)[number];

export interface InstrumentMeta {
  id: InstrumentId;
  name: string;
  shortName: string;
  defaultTuning: string;
  notation: string;
  description: string;
}

export const INSTRUMENTS: readonly InstrumentMeta[] = [
  {
    id: 'guitarra',
    name: 'Guitarra',
    shortName: 'Guitarra',
    defaultTuning: 'Estándar (E A D G B E)',
    notation: 'Acordes y tablaturas (6 cuerdas)',
    description: 'Guitarra acústica, electroacústica o eléctrica de 6 cuerdas.',
  },
  {
    id: 'bajo',
    name: 'Bajo',
    shortName: 'Bajo',
    defaultTuning: 'Estándar (E A D G)',
    notation: 'Tablaturas y cifrado de líneas (4 o 5 cuerdas)',
    description: 'Bajo eléctrico o acústico con líneas rítmicas y progresiones.',
  },
  {
    id: 'ukulele',
    name: 'Ukulele',
    shortName: 'Ukulele',
    defaultTuning: 'Estándar (G C E A)',
    notation: 'Acordes y tablaturas (4 cuerdas)',
    description: 'Ukulele soprano, concierto, tenor o barítono.',
  },
  {
    id: 'piano',
    name: 'Piano / Teclado',
    shortName: 'Piano',
    defaultTuning: 'Afinación de concierto (A4 = 440 Hz)',
    notation: 'Cifrado armónico y voicings',
    description: 'Acordes, inversiones y guías armónicas para piano o teclado.',
  },
  {
    id: 'mandolina',
    name: 'Mandolina',
    shortName: 'Mandolina',
    defaultTuning: 'Estándar (G D A E)',
    notation: 'Acordes y tablaturas (4 órdenes)',
    description: 'Mandolina folk y acompañamientos acústicos.',
  },
  {
    id: 'banjo',
    name: 'Banjo',
    shortName: 'Banjo',
    defaultTuning: 'Open G (g D G B D)',
    notation: 'Acordes y tablaturas (5 cuerdas)',
    description: 'Banjo de 5 o 4 cuerdas para arreglos folk y bluegrass.',
  },
  {
    id: 'charango',
    name: 'Charango',
    shortName: 'Charango',
    defaultTuning: 'Estándar (G C E A E)',
    notation: 'Acordes y tablaturas (5 órdenes)',
    description: 'Charango andino para rasgueos y punteo.',
  },
  {
    id: 'cuatro',
    name: 'Cuatro / Requinto',
    shortName: 'Cuatro',
    defaultTuning: 'Según variante regional',
    notation: 'Acordes y tablaturas',
    description: 'Cuatro venezolano, puertorriqueño, jarana o requinto.',
  },
  {
    id: 'acordeon',
    name: 'Acordeón',
    shortName: 'Acordeón',
    defaultTuning: 'Teclas / botones',
    notation: 'Cifrado armónico y bajos',
    description: 'Progresiones armónicas y acompañamiento de acordeón.',
  },
  {
    id: 'otro',
    name: 'Otro instrumento',
    shortName: 'Otro',
    defaultTuning: 'Personalizada',
    notation: 'Acordes o tablaturas',
    description: 'Cualquier otro instrumento armónico o de cuerda pulsada.',
  },
] as const;

const instrumentMap = new Map<InstrumentId, InstrumentMeta>(
  INSTRUMENTS.map((item) => [item.id, item]),
);

export function getInstrumentMeta(id: InstrumentId): InstrumentMeta {
  return instrumentMap.get(id) ?? INSTRUMENTS[INSTRUMENTS.length - 1];
}
