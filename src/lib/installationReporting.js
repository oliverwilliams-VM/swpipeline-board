// Monthly installation reporting must survive retirement of the BAU boards.
export const INSTALLATION_BOARDS = [
  { id: '18432365825', columnIds: ['date_mm7f8hw6', 'country_mm7fphac', 'boolean_mm9f7mr4', 'date_mm9fw92r', 'color_mm7fz1an', 'text_mm9f3jwt', 'color_mm7f29a8', 'dropdown_mm7ftf76'] },
  { id: '18436233865', columnIds: ['date_mm8ajafx', 'country_mm8a9c0z', 'color_mm8as0pv'] }
];

const MARKETS = { 'United Kingdom': 'UK', Germany: 'DE', Netherlands: 'NL', Ireland: 'IE', Finland: 'FI' };
const value = (item, id) => item.column_values.find((c) => c.id === id)?.text || '';
const dateValue = (item, id) => value(item, id).match(/^\d{4}-\d{2}-\d{2}/)?.[0] || null;


// Board labels include historical hardware names as well as current formats.
function estateKioskCategory(label) {
  const type = label.trim().toLowerCase();
  if (/\bsfk\b|\bsmall form(?:at)?\b/.test(type)) return 'smallFormat';
  if (/\bdisrupt\b|\bflyte\b/.test(type)) return 'disrupt';
  if (/\binterrupt\b|^27\s*(?:in\b|["”])/.test(type)) return 'interrupt';
  return null;
}

export function summarizeEstateKiosks(sites, countries) {
  const counts = Object.fromEntries(
    ['interrupt', 'disrupt', 'smallFormat', 'unclassified'].map((category) => [
      category, Object.fromEntries([...countries, 'Total'].map((country) => [country, 0]))
    ])
  );
  const unclassified = [];
  for (const site of sites) {
    const row = counts[site.kioskCategory || 'unclassified'];
    row[site.country] += 1;
    row.Total += 1;
    if (!site.kioskCategory) unclassified.push(site);
  }
  return { ...counts, unclassifiedSites: unclassified.sort((a, b) =>
    a.country.localeCompare(b.country) || a.name.localeCompare(b.name)) };
}

export function reconcileInstallations(results) {
  const boards = new Map(results.map((r) => [String(r.boardId), r.items]));
  for (const board of INSTALLATION_BOARDS) {
    if (!boards.has(board.id)) throw new Error(`Installation reporting source ${board.id} is unavailable`);
  }
  const sites = new Map();
  function put(item, countryColumn, installDate, source, live = false) {
    const country = MARKETS[value(item, countryColumn)];
    const name = item.name.trim();
    if (!country || !name) return;
    const key = `${country}:${name}`;
    const prior = sites.get(key);
    // An incident supplies the original booking when no current booking exists.
    // Multiple incidents for the same restaurant never create duplicate sites.
    if (source === 'Exception' && prior?.installDate) return;
    if (source === 'Live Estate' && prior?.source === source && prior.installDate > installDate) return;
    const kioskCategory = live ? ['text_mm9f3jwt', 'color_mm7f29a8', 'dropdown_mm7ftf76']
      .map((column) => estateKioskCategory(value(item, column))).find(Boolean) : null;
    sites.set(key, { kioskCategory, id: item.id, name, country, installDate, source,
      installPhase: live ? 'Live' : 'Imp Readiness', group: item.group?.title || '' });
  }
  const brian = boards.get('18432365825');
  brian.filter((i) => value(i, 'color_mm7fz1an') !== 'Installed before Brain')
    .forEach((i) => put(i, 'country_mm7fphac', dateValue(i, 'date_mm7f8hw6'), 'Brian'));
  [...boards.get('18436233865')]
    .sort((a, b) => (dateValue(b, 'date_mm8ajafx') || '').localeCompare(dateValue(a, 'date_mm8ajafx') || ''))
    .filter((i) => value(i, 'color_mm8as0pv') !== 'Not an incident')
    .forEach((i) => put(i, 'country_mm8a9c0z', dateValue(i, 'date_mm8ajafx'), 'Exception'));
  // Brian's estate tick is authoritative, including live stores with an open revisit.
  brian.filter((i) => {
    const cv = i.column_values.find((c) => c.id === 'boolean_mm9f7mr4');
    if (cv?.text === 'v') return true;
    try { return [true, 'true'].includes(JSON.parse(cv?.value || '{}').checked); } catch { return false; }
  }).forEach((i) => put(i, 'country_mm7fphac', dateValue(i, 'date_mm9fw92r'), 'Live Estate', true));
  return [...sites.values()];
}
