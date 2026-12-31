export {};

const input = document.querySelector<HTMLInputElement>('#chart-search');
const rows = [...document.querySelectorAll<HTMLElement>('.chart-row')];
const status = document.querySelector<HTMLElement>('#search-status');
const empty = document.querySelector<HTMLElement>('#empty-state');

function filterCharts() {
  if (!input) return;

  const query = input.value.trim().toLocaleLowerCase();
  let visible = 0;

  for (const row of rows) {
    const matches = (row.dataset.search ?? '').toLocaleLowerCase().includes(query);
    row.hidden = !matches;
    if (matches) visible += 1;
  }

  if (empty) empty.hidden = visible > 0;
  if (status) {
    status.textContent = query
      ? `${visible} of ${rows.length} ${visible === 1 ? 'chart' : 'charts'} found`
      : `Showing ${rows.length} charts`;
  }
}

if (input) {
  const query = new URLSearchParams(window.location.search).get('q') ?? '';
  input.value = query;
  input.addEventListener('input', filterCharts);
  if (query) filterCharts();
}
