import { t } from '../lib/i18n';

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('es')
    .replace(/[¿¡'".,:;()[\]!?]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const form = document.querySelector<HTMLFormElement>('#catalog-search-form');
const input = document.querySelector<HTMLInputElement>('#chart-search');
const artistSelect = document.querySelector<HTMLSelectElement>('#filter-artist');
const albumSelect = document.querySelector<HTMLSelectElement>('#filter-album');
const instrumentSelect = document.querySelector<HTMLSelectElement>('#filter-instrument');
const levelSelect = document.querySelector<HTMLSelectElement>('#filter-level');
const typeSelect = document.querySelector<HTMLSelectElement>('#filter-type');
const sortSelect = document.querySelector<HTMLSelectElement>('#sort-charts');
const noBarreBtn = document.querySelector<HTMLButtonElement>('#filter-no-barre');
const clearBtn = document.querySelector<HTMLButtonElement>('#clear-filters');
const listEl = document.querySelector<HTMLElement>('#chart-list');
const statusEl = document.querySelector<HTMLElement>('#search-status');
const emptyEl = document.querySelector<HTMLElement>('#empty-state');

const rows = listEl ? [...listEl.querySelectorAll<HTMLElement>('.chart-row')] : [];

let announceTimer: number | undefined;
let noBarreOnly = false;

function syncAllSelects() {
  for (const sel of [artistSelect, albumSelect, instrumentSelect, levelSelect, typeSelect, sortSelect]) {
    sel?.dispatchEvent(new CustomEvent('ss:sync'));
  }
}

function updateNoBarreUi() {
  if (!noBarreBtn) return;
  noBarreBtn.setAttribute('aria-pressed', String(noBarreOnly));
  noBarreBtn.classList.toggle('is-active', noBarreOnly);
}

function syncUrlParams() {
  const params = new URLSearchParams();
  const q = input?.value.trim() ?? '';
  if (q) params.set('q', q);
  if (artistSelect?.value) params.set('artista', artistSelect.value);
  if (albumSelect?.value) params.set('album', albumSelect.value);
  if (instrumentSelect?.value) params.set('instrumento', instrumentSelect.value);
  if (levelSelect?.value) params.set('nivel', levelSelect.value);
  if (typeSelect?.value) params.set('tipo', typeSelect.value);
  if (noBarreOnly) params.set('sin-cejilla', '1');
  if (sortSelect?.value && sortSelect.value !== 'album') params.set('orden', sortSelect.value);

  const queryStr = params.toString();
  const nextUrl = `${window.location.pathname}${queryStr ? `?${queryStr}` : ''}${window.location.hash}`;
  window.history.replaceState(null, '', nextUrl);
}

function updateAlbumOptions() {
  if (!albumSelect || !artistSelect) return;
  const selectedArtist = artistSelect.value;
  for (const option of [...albumSelect.options]) {
    if (!option.value) continue;
    const optionArtist = option.dataset.artist ?? '';
    const match = !selectedArtist || optionArtist === selectedArtist;
    option.hidden = !match;
    option.disabled = !match;
  }
  if (
    albumSelect.value &&
    albumSelect.selectedOptions[0] &&
    albumSelect.selectedOptions[0].disabled
  ) {
    albumSelect.value = '';
  }
  albumSelect.dispatchEvent(new CustomEvent('ss:sync'));
}

function sortRows(mode: string) {
  if (!listEl) return;
  const sorted = [...rows].sort((a, b) => {
    if (mode === 'title') {
      return (a.dataset.title ?? '').localeCompare(b.dataset.title ?? '', 'es');
    }
    if (mode === 'year-desc') {
      const yearDiff = Number(b.dataset.year ?? 0) - Number(a.dataset.year ?? 0);
      if (yearDiff !== 0) return yearDiff;
      const albumCmp = (a.dataset.album ?? '').localeCompare(b.dataset.album ?? '', 'es');
      if (albumCmp !== 0) return albumCmp;
      return Number(a.dataset.track ?? 999) - Number(b.dataset.track ?? 999);
    }
    if (mode === 'level') {
      const order: Record<string, number> = { Principiante: 1, Intermedio: 2, Avanzado: 3 };
      const diff = (order[a.dataset.level ?? ''] ?? 9) - (order[b.dataset.level ?? ''] ?? 9);
      if (diff !== 0) return diff;
      return (a.dataset.title ?? '').localeCompare(b.dataset.title ?? '', 'es');
    }
    return Number(a.dataset.defaultOrder ?? 0) - Number(b.dataset.defaultOrder ?? 0);
  });

  const fragment = document.createDocumentFragment();
  for (const row of sorted) {
    fragment.appendChild(row);
  }
  if (emptyEl) fragment.appendChild(emptyEl);
  listEl.appendChild(fragment);
}

function applyFilters(syncUrl = true) {
  const rawQuery = input?.value ?? '';
  const tokens = normalizeText(rawQuery).split(' ').filter(Boolean);
  const artist = artistSelect?.value ?? '';
  const album = albumSelect?.value ?? '';
  const instrument = instrumentSelect?.value ?? '';
  const level = levelSelect?.value ?? '';
  const chartType = typeSelect?.value ?? '';
  const sortMode = sortSelect?.value ?? 'album';

  sortRows(sortMode);

  let visible = 0;
  for (const row of rows) {
    const searchBlob = row.dataset.search ?? '';
    const matchesQuery = tokens.every((token) => searchBlob.includes(token));
    const matchesArtist = !artist || row.dataset.artist === artist;
    const matchesAlbum = !album || row.dataset.album === album;
    const matchesInstrument = !instrument || row.dataset.instrument === instrument;
    const matchesLevel = !level || row.dataset.level === level;
    const matchesType = !chartType || row.dataset.type === chartType;
    const matchesNoBarre = !noBarreOnly || row.dataset.noBarre === '1';

    const show =
      matchesQuery &&
      matchesArtist &&
      matchesAlbum &&
      matchesInstrument &&
      matchesLevel &&
      matchesType &&
      matchesNoBarre;

    row.hidden = !show;
    if (show) visible += 1;
  }

  const hasFilters = Boolean(
    tokens.length > 0 ||
      artist ||
      album ||
      instrument ||
      level ||
      chartType ||
      noBarreOnly ||
      sortMode !== 'album',
  );

  if (clearBtn) clearBtn.hidden = !hasFilters;
  if (emptyEl) emptyEl.hidden = visible > 0;

  if (statusEl) {
    window.clearTimeout(announceTimer);
    announceTimer = window.setTimeout(() => {
      statusEl.textContent = hasFilters
        ? t(visible === 1 ? 'search.statusFilteredOne' : 'search.statusFilteredMany', {
            visible,
            total: rows.length,
          })
        : t('search.statusAll', { total: rows.length });
    }, 80);
  }

  if (syncUrl) syncUrlParams();
}

if (form) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    applyFilters(true);
  });
}

if (input && rows.length > 0) {
  const params = new URLSearchParams(window.location.search);
  const initialQ = params.get('q') ?? '';
  const initialArtist = params.get('artista') ?? '';
  const initialAlbum = params.get('album') ?? '';
  const initialInstrument = params.get('instrumento') ?? '';
  const initialLevel = params.get('nivel') ?? '';
  const initialType = params.get('tipo') ?? '';
  const initialNoBarre = params.get('sin-cejilla') === '1';
  const initialSort = params.get('orden') ?? 'album';

  input.value = initialQ;
  if (artistSelect && initialArtist) artistSelect.value = initialArtist;
  updateAlbumOptions();
  if (albumSelect && initialAlbum) albumSelect.value = initialAlbum;
  if (instrumentSelect && initialInstrument) instrumentSelect.value = initialInstrument;
  if (levelSelect && initialLevel) levelSelect.value = initialLevel;
  if (typeSelect && initialType) typeSelect.value = initialType;
  if (sortSelect && initialSort) sortSelect.value = initialSort;
  noBarreOnly = initialNoBarre;
  updateNoBarreUi();
  syncAllSelects();

  input.addEventListener('input', () => applyFilters(true));
  artistSelect?.addEventListener('change', () => {
    updateAlbumOptions();
    applyFilters(true);
  });
  albumSelect?.addEventListener('change', () => applyFilters(true));
  instrumentSelect?.addEventListener('change', () => applyFilters(true));
  levelSelect?.addEventListener('change', () => applyFilters(true));
  typeSelect?.addEventListener('change', () => applyFilters(true));
  sortSelect?.addEventListener('change', () => applyFilters(true));
  noBarreBtn?.addEventListener('click', () => {
    noBarreOnly = !noBarreOnly;
    updateNoBarreUi();
    applyFilters(true);
  });

  clearBtn?.addEventListener('click', () => {
    input.value = '';
    if (artistSelect) artistSelect.value = '';
    updateAlbumOptions();
    if (albumSelect) albumSelect.value = '';
    if (instrumentSelect) instrumentSelect.value = '';
    if (levelSelect) levelSelect.value = '';
    if (typeSelect) typeSelect.value = '';
    if (sortSelect) sortSelect.value = 'album';
    noBarreOnly = false;
    updateNoBarreUi();
    syncAllSelects();
    applyFilters(true);
    input.focus();
  });

  window.addEventListener('open-chords:lang-change', () => {
    applyFilters(false);
    syncAllSelects();
  });

  if (
    initialQ ||
    initialArtist ||
    initialAlbum ||
    initialInstrument ||
    initialLevel ||
    initialType ||
    initialNoBarre ||
    initialSort !== 'album'
  ) {
    applyFilters(false);
  }
}
