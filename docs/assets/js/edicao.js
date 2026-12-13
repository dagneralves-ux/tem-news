/**
 * Junta a mesma notícia publicada por fontes diferentes num cartão só.
 * O cartão é o da fonte que publicou primeiro; as outras ficam em item.also.
 */
const _STOP = new Set(['de', 'da', 'do', 'das', 'dos', 'em', 'no', 'na', 'nos', 'nas', 'um', 'uma', 'para', 'por', 'com',
  'que', 'se', 'ao', 'aos', 'as', 'os', 'como', 'mais', 'sobre', 'apos', 'vai', 'sera', 'tem', 'foi', 'seu', 'sua', 'ele', 'ela']);

function _titleTokens(title) {
  const t = String(title || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length >= 3 && !_STOP.has(w));
  return new Set(t);
}

function _similar(a, b) {
  if (a.size < 3 || b.size < 3) return false;
  let inter = 0;
  for (const w of a) if (b.has(w)) inter++;
  const union = a.size + b.size - inter;
  return inter >= 3 && (inter / union >= 0.5 || inter / Math.min(a.size, b.size) >= 0.75);
}

function clusterItems(items) {
  const WINDOW = 36 * 3600000;
  const asc = [...items].reverse();
  let first = 0;
  const heads = [];
  for (const n of asc) {
    const toks = _titleTokens(n.title);
    const time = Date.parse(n.date);
    // A janela é móvel. Não percorra notícias antigas nem recalcule datas para cada par.
    while (first < heads.length && time - heads[first].time > WINDOW) first++;
    let head;
    for (let i = first; i < heads.length; i++) {
      const h = heads[i];
      if (!h.sources.has(n.source) && _similar(h.toks, toks)) { head = h; break; }
    }
    if (head) {
      head.sources.add(n.source);
      (head.item.also = head.item.also || []).push({ source: n.source, link: n.link, date: n.date, title: n.title });
      if (!head.item.image && n.image) head.item.image = n.image;
    } else {
      heads.push({ item: n, toks, time, sources: new Set([n.source]) });
    }
  }
  return heads.map(h => h.item).reverse();
}

// Na ausência de foto, a capa pode usar a imagem de arquivo do Congresso como ilustração.
function hasCoverPhoto(n) {
  return typeof n.image === 'string' && n.image.startsWith('https://') && !/logo-agenciabrasil|\.svg(\?|$)/i.test(n.image);
}
function useCongress(n) {
  return !hasCoverPhoto(n) && n.category === 'politica' && /\b(stf|senado|deputad\w*|pec|congresso|emenda|câmara|legislativ\w*)\b/i.test(n.title);
}

/** Capa sem repetições. Reserva espaço para as últimas e alterna as editorias dos destaques. */
function coverStories(items, data) {
  const cats = Object.keys(data.categorias || {}).filter(k => k !== 'all');
  const used = new Set();
  const pick = n => { if (n) used.add(n.id); return n; };
  const fresh = n => !used.has(n.id);
  const base = items.length ? Date.parse(items[0].date) : Date.now();
  const weight = n => (n.importance === 'urgent' ? 12 : n.importance === 'high' ? 6 : 0)
    + Math.min(2,n.also?.length || 0) + (n.summary ? .6 : 0)
    + (useCongress(n) || hasCoverPhoto(n) ? 1.4 : 0)
    - Math.max(0,n.title.length - 72)/30 - (base - Date.parse(n.date))/21600000;
  const rank = items.map(n => [n,weight(n)]).sort((a,b) => b[1]-a[1]).map(pair => pair[0]);
  const featured = rank.length ? [pick(rank[0])] : [];
  const latest = items.filter(fresh).slice(0,4).map(pick);
  const sections = [];
  const tiles = [];
  const count = Math.min(4,Math.max(1,Math.floor(items.length / 5)));
  function addRow() {
    for (const k of cats) {
      const mine = items.filter(n => fresh(n) && n.category === k);
      const choice = mine.slice(0,12).find(n => n.thumb && n.topics?.length && n.summary && n.title.length < 110)
        || mine.slice(0,8).find(n => n.thumb && n.summary)
        || mine.slice(0,8).find(hasCoverPhoto) || mine[0];
      if (choice) tiles.push(pick(choice));
    }
  }
  if (items.length > 12) addRow();
  // Prioriza variedade e uma boa foto, preservando o horário das notícias mais recentes.
  for (const n of rank) {
    if (featured.length >= count) break;
    if (fresh(n) && !featured.some(x => x.category === n.category) &&
        hasCoverPhoto(n) && n.title.length <= 115) featured.push(pick(n));
  }
  for (const n of rank) {
    if (featured.length >= count) break;
    if (fresh(n)) featured.push(pick(n));
  }
  addRow();
  addRow();
  for (const category of cats) {
    const list = items.filter(n => fresh(n) && n.category === category);
    if (!list.length) continue;
    const front = list.slice(0,8).find(hasCoverPhoto) || list[0];
    sections.push({category, items:[front,...list.filter(n => n !== front).slice(0,3)]});
  }
  return {featured, latest, tiles, sections, trends:data.tendencias || [], ...editionStats(items),lastUpdated:data.atualizadoEm};
}

function editionStats(items) {
  const counts = {};
  const midnight = new Date().setHours(0,0,0,0);
  let todayCount = 0;
  for (const n of items) {
    counts[n.category] = (counts[n.category] || 0) + 1;
    if (Date.parse(n.date) >= midnight) todayCount++;
  }
  return {total:items.length,todayCount,counts};
}
export {clusterItems,coverStories,hasCoverPhoto,useCongress};
