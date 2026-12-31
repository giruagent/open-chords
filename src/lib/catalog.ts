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
};

export function getAlbumAccent(albumSlug: string): string {
  return ALBUM_ACCENTS[albumSlug] ?? '#1a6875';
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
