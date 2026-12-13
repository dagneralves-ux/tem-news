/**
 * TabNews (pessoal): "API" no próprio navegador.
 *
 * Não há servidor: um robô (GitHub Actions) grava data/news.json a cada ~30 minutos e o site
 * só lê esse arquivo. Esta camada responde às mesmas rotas que o app.js já usava
 * (/api/home, /api/news, /api/search, /api/dashboard) filtrando o arquivo na hora.
 */
// O limite cobre tanto o recebimento dos cabeçalhos quanto a leitura dos dados.
function requestLimit(ms) {
  if (typeof AbortSignal !== 'undefined' && AbortSignal.timeout) return AbortSignal.timeout(ms);
  if (typeof AbortController === 'undefined') return undefined;
  const controller = new AbortController();
  setTimeout(()=>controller.abort(),ms);
  return controller.signal;
}

function applyCategories(categories) {
  if(!categories || typeof categories !== 'object') return;
  for(const k of Object.keys(CATEGORIES)) if (k !== 'all' && !Object.hasOwn(categories,k)) delete CATEGORIES[k];
  for(const [key,c] of Object.entries(categories)) {
    if (/^[a-z][a-z0-9_-]*$/i.test(key) && c?.label) CATEGORIES[key]=c;
  }
}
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
        res = await fetch('data/news.json', { cache: 'no-cache', signal: requestLimit(9000) });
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
      applyCategories(json.categorias);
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
      const res = await fetch('data/status.json', { cache: 'no-cache', signal: requestLimit(6000) });
      return res.ok ? await res.json() : null;
    } catch { return null; }
  },

  /** Jogos do dia (opcional: data/jogos.json, gravado pelo robô quando há chave da API de futebol). */
  async jogos() {
    try {
      const res = await fetch('data/jogos.json', { cache: 'no-cache', signal: requestLimit(6000) });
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
