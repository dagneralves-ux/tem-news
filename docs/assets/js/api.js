/**
 * TabNews (pessoal): "API" no próprio navegador.
 *
 * Não há servidor: um robô (GitHub Actions) grava data/news.json a cada ~30 minutos e o site
 * só lê esse arquivo. Esta camada responde às mesmas rotas que o app.js já usava
 * (/api/home, /api/news, /api/search, /api/dashboard) filtrando o arquivo na hora.
 */
const API = {
  _data: null,
  _loading: null,

  /** Baixa (ou revalida) data/news.json. */
  async load(force = false) {
    if (this._data && !force) return this._data;
    if (this._loading) return this._loading;

    this._loading = (async () => {
      let res;
      try {
        res = await fetch('data/news.json', { cache: force ? 'no-cache' : 'default', signal: AbortSignal.timeout(15000) });
      } catch {
        const err = new Error('network'); err.code = 'network'; throw err;
      }
      if (!res.ok) { const err = new Error(`HTTP ${res.status}`); err.status = res.status; throw err; }

      let json;
      try { json = await res.json(); }
      catch { const err = new Error('invalid'); err.code = 'invalid'; throw err; }
      if (!json || !Array.isArray(json.itens)) { const err = new Error('invalid'); err.code = 'invalid'; throw err; }

      json.offline = res.headers.get('X-TemNews-Cache') === 'offline';
      json.itens = json.itens.filter(n => n && typeof n.title === 'string' && n.id && Number.isFinite(Date.parse(n.date)));
      // se o robô tirou uma editoria, ela some também aqui
      Object.keys(CATEGORIES).forEach(k => { if (k !== 'all' && json.categorias && !json.categorias[k]) delete CATEGORIES[k]; });
      Object.entries(json.categorias || {}).forEach(([key, c]) => { if (/^[a-z][a-z0-9_-]*$/i.test(key) && c?.label) CATEGORIES[key] = c; });
      ASSUNTOS.length = 0;
      (json.assuntos || []).forEach(a => ASSUNTOS.push(a));
      json.itens.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
      json.itens = clusterItems(json.itens);
      this._data = json;
      return json;
    })();

    try { return await this._loading; }
    finally { this._loading = null; }
  },

  /** Estado das fontes (opcional: data/status.json). */
  async status() {
    try {
      const res = await fetch('data/status.json', { cache: 'no-cache', signal: AbortSignal.timeout(7000) });
      return res.ok ? await res.json() : null;
    } catch { return null; }
  },

  /** Jogos do dia (opcional: data/jogos.json, gravado pelo robô quando há chave da API de futebol). */
  async jogos() {
    try {
      const res = await fetch('data/jogos.json', { cache: 'no-cache', signal: AbortSignal.timeout(7000) });
      if (!res.ok) return null;
      const json = await res.json();
      return json && Array.isArray(json.jogos) ? json : null;
    } catch { return null; }
  },

  clearCache() { this._data = null; },

  async get(endpoint) {
    const data = await this.load();
    const url = new URL(endpoint, 'http://local');
    const q = url.searchParams;
    const items = data.itens;
    const out = { ok: true };

    switch (url.pathname) {
      case '/api/home': return { ...out, ...coverStories(items, data) };
      case '/api/topics': {
        // assuntos da editoria, com quantas notícias cada um tem (só os que têm alguma)
        const category = q.get('category') || 'all';
        const base = category === 'all' ? items : items.filter(n => n.category === category);
        const list = ASSUNTOS.filter(a => category === 'all' || a.categoria === category)
          .map(a => ({ id: a.id, label: a.label, n: base.filter(n => Array.isArray(n.topics) && n.topics.includes(a.id)).length }))
          .filter(a => a.n > 0);
        return { ...out, topics: list };
      }
      case '/api/dashboard': return { ...out, ...this._counts(items), lastUpdated: data.atualizadoEm };
      case '/api/news': {
        const category = q.get('category') || 'all';
        const filter = q.get('filter') || 'all';
        const page = Math.max(1, parseInt(q.get('page'), 10) || 1);
        const limit = Math.min(50, Math.max(1, parseInt(q.get('limit'), 10) || 24));
        const topic = q.get('topic') || 'all';
        let list = category === 'all' ? items : items.filter(n => n.category === category);
        if (topic !== 'all') list = list.filter(n => Array.isArray(n.topics) && n.topics.includes(topic));
        list = this._filter(list, filter);
        return { ...out, items: list.slice((page - 1) * limit, page * limit), total: list.length, page, limit, hasMore: page * limit < list.length };
      }
      case '/api/search': {
        const terms = this._norm(q.get('q') || '').split(' ').filter(t => t.length >= 2);
        if (!terms.length) return { ...out, items: [], total: 0 };
        // pontua: título vale mais que trecho/fonte; empata pela data (mais nova primeiro)
        const found = items.map(n => {
          const title = this._norm(n.title);
          const rest = this._norm(`${n.summary || ''} ${n.source}`);
          if (!terms.every(t => title.includes(t) || rest.includes(t))) return null;
          let score = 0;
          for (const t of terms) {
            if (title.includes(t)) score += title.startsWith(t) || title.includes(' ' + t) ? 4 : 3;
            else score += 1;
          }
          return { n, score };
        }).filter(Boolean)
          .sort((a, b) => b.score - a.score || new Date(b.n.date) - new Date(a.n.date))
          .map(x => x.n);
        return { ...out, items: found.slice(0, 20), total: found.length };
      }
      default: {
        const err = new Error('HTTP 404'); err.status = 404; throw err;
      }
    }
  },

  _norm(str) {
    return String(str || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  },

  _startOfToday() { const d = new Date(); d.setHours(0, 0, 0, 0); return d; },

  _filter(items, filter) {
    const now = Date.now(); const H = 3600000;
    switch (filter) {
      case 'today':  { const s = this._startOfToday(); return items.filter(n => new Date(n.date) >= s); }
      case '24h':    return items.filter(n => now - new Date(n.date) <= 24 * H);
      case 'urgent': return items.filter(n => n.importance === 'urgent');
      case 'high':   return items.filter(n => n.importance === 'high' || n.importance === 'urgent');
      default:       return items;
    }
  },

  _counts(items) {
    const counts = {};
    items.forEach(n => { counts[n.category] = (counts[n.category] || 0) + 1; });
    const s = this._startOfToday();
    return { total: items.length, todayCount: items.filter(n => new Date(n.date) >= s).length, counts };
  },


};

/** Mensagem amigável para cada tipo de falha. */
function describeError(err) {
  if (err?.status === 404) {
    return 'O arquivo de notícias ainda não foi gerado. Tente novamente em instantes.';
  }
  if (err?.code === 'network') return 'Sem conexão com a internet. Verifique e tente de novo.';
  if (err?.code === 'invalid') return 'O arquivo de notícias está incompleto. Tente atualizar novamente em instantes.';
  return 'Algo deu errado ao carregar as notícias. Tente de novo.';
}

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
  const cats = Object.keys(CATEGORIES).filter(k => k !== 'all');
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
  return {featured, latest, tiles, sections, trends:data.tendencias || [], ...API._counts(items),lastUpdated:data.atualizadoEm};
}
