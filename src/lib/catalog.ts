import type { CollectionEntry } from 'astro:content';
import { getInstrumentMeta, type InstrumentId } from './instruments';

export const REPO_OWNER = 'kikindb';
export const REPO_NAME = 'open-chords';
export const REPO_URL = `https://github.com/${REPO_OWNER}/${REPO_NAME}`;
export const SITE_URL = `https://${REPO_OWNER}.github.io/${REPO_NAME}/`;

export type ChartEntry = CollectionEntry<'charts'>;

export interface AlbumGroup {
  artist: string;
  artistSlug: string;
  album: string;
  albumSlug: string;
  albumType: ChartEntry['data']['albumType'];
  year: number;
  charts: ChartEntry[];
  instruments: InstrumentId[];
}

export interface ArtistGroup {
  artist: string;
  artistSlug: string;
  albums: AlbumGroup[];
  charts: ChartEntry[];
  instruments: InstrumentId[];
  yearRange: string;
  latestUpdatedAt: Date;
}

export const STATUS_LABELS: Record<ChartEntry['data']['status'], string> = {
  verificado: 'Verificado',
  comunidad: 'Comunidad',
  borrador: 'Borrador abierto',
};

const ALBUM_ACCENTS: Record<string, string> = {
  // José Madero
  carmesi: '#b2293d',
  'carmesi-deluxe': '#942032',
  noche: '#334854',
  alba: '#b9aa8c',
  psalmos: '#2b6175',
  giallo: '#d49a1a',
  aurora: '#d97652',
  sarajevo: '#7d4694',
  'canciones-miseras': '#54706a',
  querido: '#943550',
  'sencillos-independientes': '#1a6875',
  // The Beatles
  'please-please-me': '#c8a415',
  'with-the-beatles': '#2c353d',
  'a-hard-days-night': '#1f4f82',
  'beatles-for-sale': '#9e5a2b',
  help: '#2c7da0',
  'rubber-soul': '#c46627',
  revolver: '#404952',
  'sgt-peppers-lonely-hearts-club-band': '#d63864',
  'magical-mystery-tour': '#e09f1f',
  'the-beatles-white-album': '#8d99a3',
  'yellow-submarine': '#d9a404',
  'abbey-road': '#3b7a57',
  'let-it-be': '#b8293d',
  'past-masters': '#5c6873',
  'sencillos-antologia': '#4f5d95',
  // Álex Ubago
  'que-pides-tu': '#3b6ea5',
  'fantasia-o-realidad': '#7a4988',
  'aviones-de-cristal': '#2d8aa6',
  'calle-ilusion': '#c96f32',
  'mentiras-sinceras': '#48607a',
  'canciones-impuntuales': '#a64d5b',
  galerna: '#1e5b73',
  'sencillos-y-bso': '#2f7a6d',
  // Eros Ramazzotti
  'cuori-agitati': '#c44536',
  'nuovi-eroi': '#3d5a80',
  'in-certi-momenti': '#8f5d38',
  'musica-e': '#6b4c8a',
  'in-ogni-senso': '#2e6f7e',
  'todo-historias': '#b5651d',
  'donde-hay-musica': '#c88a1e',
  'estilo-libre': '#2b7a78',
  '9': '#9b2c3b',
  'calma-aparente': '#4a6b82',
  'alas-y-raices': '#3f7d58',
  somos: '#c2593f',
  perfecto: '#5a5f8c',
  'hay-vida': '#d17b24',
  'latido-infinito': '#a83354',
  'una-historia-importante': '#1f6e8c',
  'sencillos-y-duetos': '#7c5379',
  // Top 20 iconic albums
  'metallica-the-black-album': '#2b3036',
  'master-of-puppets': '#b84228',
  'ride-the-lightning': '#1f5b8f',
  'and-justice-for-all': '#4e6758',
  'kill-em-all': '#b8293d',
  nevermind: '#1c7ea6',
  'in-utero': '#c48f3d',
  bleach: '#48525c',
  'mtv-unplugged-in-new-york': '#945b38',
  'whats-the-story-morning-glory': '#8d6e4c',
  'definitely-maybe': '#3b6ea5',
  'ok-computer': '#4c7399',
  'the-bends': '#b35c37',
  'in-rainbows': '#d4742a',
  'the-dark-side-of-the-moon': '#3b4a6b',
  'wish-you-were-here': '#c97d28',
  'the-wall': '#9e2a3b',
  parachutes: '#d98a1c',
  'a-rush-of-blood-to-the-head': '#5c6b78',
  'viva-la-vida-or-death-and-all-his-friends': '#a63434',
  'a-night-at-the-opera': '#7a4988',
  'appetite-for-destruction': '#b5312c',
  'use-your-illusion-i': '#d48c1a',
  'use-your-illusion-ii': '#275d8a',
  californication: '#d96926',
  'blood-sugar-sex-magik': '#a8293d',
  'by-the-way': '#4a6b8c',
  'led-zeppelin-iv': '#7d5a3b',
  'back-in-black': '#2c353d',
  'highway-to-hell': '#b33429',
  'american-idiot': '#c42b38',
  dookie: '#5c8a47',
  nimrod: '#c9971c',
  divide: '#2382a6',
  multiply: '#2f8a57',
  plus: '#d96b27',
  fearless: '#c99636',
  red: '#b8293d',
  '1989': '#4f8aa8',
  lover: '#c45b84',
  folklore: '#6e767d',
  midnights: '#2e4066',
  'cancion-animal': '#b8532a',
  signos: '#3d5a80',
  'doble-vida': '#8c3b52',
  'sueno-stereo': '#2b7a78',
  'donde-jugaran-los-ninos': '#2e7d5b',
  'suenos-liquidos': '#1f6f8b',
  'falta-amor': '#b84b39',
  'big-bang': '#a63d40',
  'alta-suciedad': '#9e472a',
  'honestidad-brutal': '#3e5c76',
  'ahi-vamos': '#32485c',
  bocanada: '#286085',
  'fuerza-natural': '#5d7a42',
  mas: '#2b5d7a',
  'el-alma-al-aire': '#8f5b3c',
  // Boyce Avenue
  'all-youre-meant-to-be': '#2e5d75',
  'all-we-have-left': '#7c4d3a',
  'no-limits': '#c2652b',
  'acoustic-sessions': '#2f7a6d',
  'cover-collaborations': '#7a4988',
  'road-less-traveled': '#3b6ea5',
  'original-singles': '#a64d5b',
  // The Rasmus
  peep: '#c48f2b',
  playboys: '#2b7a78',
  'hell-of-a-tester': '#5c6b78',
  into: '#d46b27',
  'dead-letters': '#2c353d',
  'hide-from-the-sun': '#8f2d3b',
  'black-roses': '#6e2646',
  'the-rasmus': '#3b5a7a',
  'dark-matters': '#32485c',
  rise: '#c9881c',
  weirdo: '#8a346e',
  'sencillos-y-colaboraciones': '#4c5c75',
  // Regional Mexicano
  'pisteando-con-la-regida-vol-4': '#b35c24',
  '111xpantia': '#b8242e',
  'pero-no-te-enamores': '#8f3b6e',
  'mala-mia': '#c96f28',
  'pa-las-babys-y-belikeada': '#2f6b58',
  'sigan-hablando-y-clasicos': '#4c5c75',
  genesis: '#2b3540',
  exodo: '#9e2b36',
  dinastia: '#b8861e',
  'efectos-secundarios': '#3d637d',
  incomodo: '#7a2e45',
  'sencillos-y-sesiones': '#3f5a75',
  'el-comienzo': '#2c786c',
  'jugando-a-que-no-pasa-nada': '#b85c2b',
  'mala-mia-ep': '#a64d5b',
  'sencillos-grupo-frontera': '#3b6ea5',
  'consejos-gratis': '#c47b27',
  'como-en-los-viejos-tiempos': '#7c5338',
  eden: '#2e6f7e',
  'piedras-a-la-luna': '#4e5d82',
  'sad-boyz-4-life-ii': '#3b4a6b',
  'atrapado-en-un-sueno': '#6b4c8a',
  'sencillos-junior-h': '#48525c',
  'nata-montana': '#9e5a2b',
  'corridos-tumbados': '#32485c',
  'sencillos-natanael-cano': '#2b7a78',
  'colmillo-de-leche': '#a86928',
  'boca-chueca-vol-1': '#8c3340',
  'exitos-carin-leon': '#5d7a42',
  'me-deje-llevar': '#b5312c',
  'ahora-y-ayayay': '#2d6a4f',
  'forajido-y-sencillos': '#5c4b3b',
  desvelado: '#3a5a78',
  'tu-veneno-mortal': '#7a3b58',
  'el-karma': '#8f472a',
  hablemos: '#2b6175',
  'soy-lo-que-quiero-indispensable': '#1f6e8c',
  'grandes-exitos-julion-alvarez': '#b5651d',
  'secreto-de-amor-y-clasicos': '#a83354',
  'clasicos-nortenos-esenciales': '#2e7d5b',
  'clasicos-rancheros-esenciales': '#9b2c3b',
  // Arctic Monkeys
  'whatever-people-say-i-am-thats-what-im-not': '#3a4a56',
  'favourite-worst-nightmare': '#c45b28',
  humbug: '#5c3b6e',
  'suck-it-and-see': '#c9a66b',
  am: '#23272d',
  'tranquility-base-hotel-and-casino': '#9e6b3b',
  'the-car': '#6e7c82',
  'eps-sencillos-y-caras-b': '#2b6175',
};

const FALLBACK_ACCENTS = [
  '#1a6875',
  '#3b6ea5',
  '#8f5d38',
  '#7a4988',
  '#b5651d',
  '#3f7d58',
  '#a64d5b',
  '#48607a',
  '#c96f32',
  '#2b7a78',
];

export function getAlbumAccent(albumSlug: string): string {
  if (ALBUM_ACCENTS[albumSlug]) return ALBUM_ACCENTS[albumSlug];
  let hash = 0;
  for (let i = 0; i < albumSlug.length; i += 1) {
    hash = (hash * 31 + albumSlug.charCodeAt(i)) >>> 0;
  }
  return FALLBACK_ACCENTS[hash % FALLBACK_ACCENTS.length];
}

export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('es')
    .replace(/[¿¡'".,:;()[\]!?]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function sortCharts(charts: ChartEntry[]): ChartEntry[] {
  return [...charts].sort((a, b) => {
    const artistCmp = a.data.artist.localeCompare(b.data.artist, 'es');
    if (artistCmp !== 0) return artistCmp;
    if (a.data.year !== b.data.year) return a.data.year - b.data.year;
    const albumCmp = a.data.album.localeCompare(b.data.album, 'es');
    if (albumCmp !== 0) return albumCmp;
    const trackA = a.data.track ?? 999;
    const trackB = b.data.track ?? 999;
    if (trackA !== trackB) return trackA - trackB;
    return a.data.title.localeCompare(b.data.title, 'es');
  });
}

export function getSongKey(chart: ChartEntry): string {
  return `${chart.data.artistSlug}/${chart.data.albumSlug}/${normalizeText(chart.data.title)}`;
}

export function groupByArtist(charts: ChartEntry[]): ArtistGroup[] {
  const sorted = sortCharts(charts);
  const artistMap = new Map<string, ChartEntry[]>();

  for (const chart of sorted) {
    const list = artistMap.get(chart.data.artistSlug) ?? [];
    list.push(chart);
    artistMap.set(chart.data.artistSlug, list);
  }

  const artists: ArtistGroup[] = [];
  for (const [artistSlug, artistCharts] of artistMap.entries()) {
    const albumMap = new Map<string, ChartEntry[]>();
    for (const chart of artistCharts) {
      const list = albumMap.get(chart.data.albumSlug) ?? [];
      list.push(chart);
      albumMap.set(chart.data.albumSlug, list);
    }

    const albums: AlbumGroup[] = [...albumMap.entries()]
      .map(([albumSlug, albumCharts]) => {
        const first = albumCharts[0].data;
        const instruments = [...new Set(albumCharts.map((c) => c.data.instrument))];
        return {
          artist: first.artist,
          artistSlug,
          album: first.album,
          albumSlug,
          albumType: first.albumType,
          year: first.year,
          charts: sortCharts(albumCharts),
          instruments,
        };
      })
      .sort((a, b) => {
        if (a.year !== b.year) return a.year - b.year;
        return a.album.localeCompare(b.album, 'es');
      });

    const years = albums.map((a) => a.year);
    const minYear = Math.min(...years);
    const maxYear = Math.max(...years);
    const yearRange = minYear === maxYear ? `${minYear}` : `${minYear}–${maxYear}`;
    const latestMs = Math.max(...artistCharts.map((c) => c.data.updatedAt.getTime()));

    artists.push({
      artist: artistCharts[0].data.artist,
      artistSlug,
      albums,
      charts: artistCharts,
      instruments: [...new Set(artistCharts.map((c) => c.data.instrument))],
      yearRange,
      latestUpdatedAt: new Date(latestMs),
    });
  }

  return artists.sort((a, b) => a.artist.localeCompare(b.artist, 'es'));
}

export function sortArtistsByRecent(artists: ArtistGroup[]): ArtistGroup[] {
  return [...artists].sort((a, b) => {
    const diff = b.latestUpdatedAt.getTime() - a.latestUpdatedAt.getTime();
    if (diff !== 0) return diff;
    return a.artist.localeCompare(b.artist, 'es');
  });
}

export function buildSearchIndex(chart: ChartEntry): string {
  const inst = getInstrumentMeta(chart.data.instrument);
  const parts = [
    chart.data.title,
    chart.data.artist,
    chart.data.album,
    String(chart.data.year),
    chart.data.albumType,
    chart.data.featuring ?? '',
    inst.name,
    chart.data.instrument,
    chart.data.instrumentDetail ?? '',
    chart.data.chartType,
    chart.data.level,
    chart.data.key,
    chart.data.tuning,
    chart.data.capo > 0 ? `capo ${chart.data.capo} traste ${chart.data.capo}` : 'sin capo',
    chart.data.tags.join(' '),
    chart.data.description,
    STATUS_LABELS[chart.data.status],
  ];
  return normalizeText(parts.join(' '));
}

export function buildCorrectionIssueUrl(chart: ChartEntry): string {
  const inst = getInstrumentMeta(chart.data.instrument);
  const filePath = `src/content/charts/${chart.id}.md`;
  const params = new URLSearchParams({
    template: 'corregir-cancion.yml',
    title: `[Corrección] ${chart.data.artist} - ${chart.data.title} (${inst.name})`,
    song: `${chart.data.artist} — ${chart.data.title} (${chart.data.album}, ${chart.data.year})`,
    instrument: inst.name,
    file: filePath,
  });
  return `${REPO_URL}/issues/new?${params.toString()}`;
}

export function buildEditChartUrl(chart: ChartEntry): string {
  return `${REPO_URL}/edit/main/src/content/charts/${chart.id}.md`;
}

export function buildAddInstrumentUrl(chart: ChartEntry): string {
  const dir = chart.id.split('/').slice(0, -1).join('/');
  const params = new URLSearchParams({
    filename: `src/content/charts/${dir}/<instrumento>.md`,
  });
  return `${REPO_URL}/new/main?${params.toString()}`;
}

export function buildRequestSongIssueUrl(): string {
  const params = new URLSearchParams({
    template: 'solicitar-cancion.yml',
  });
  return `${REPO_URL}/issues/new?${params.toString()}`;
}
