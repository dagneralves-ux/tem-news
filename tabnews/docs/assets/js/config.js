/**
 * Tem News: configuração do front-end.
 * As editorias vêm do arquivo data/news.json (geradas a partir de config/categorias.json).
 */
const CONFIG = {
  PAGE_SIZE: 24,

  // Mudou o formato dos dados: favoritos e histórico de versões antigas ficam de lado.
  CACHE_VERSION: 'v4',

  // Favoritos e lidas compartilhados entre os aparelhos e as pessoas do grupo (Supabase).
  // Deixe url e key vazios para guardar só neste navegador. Tabela: supabase-setup.sql
  SYNC: { url: '', key: '', group: 'tabnews' },

  // Revalidação automática do arquivo na página inicial (5 minutos, só com a aba aberta)
  AUTO_REFRESH: 5 * 60 * 1000,
};

// Preenchido por api.js assim que data/news.json carrega.
const CATEGORIES = {
  all: { label: 'Início', color: '#da4410' },
};

// Assuntos dentro de cada editoria (Adobe, GitHub, Selic...). Preenchido por api.js.
const ASSUNTOS = [];


// Aplica o tema antes da primeira pintura, mesmo quando a rede está lenta.
const preference = (key, fallback) => {
  try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
};
function savePreference(key,value) {
  try { localStorage.setItem(key,String(value)); } catch { /* navegação privada */ }
}
function applyTheme(mode) {
  const dark = mode === 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]').content = dark ? '#101216' : '#ffffff';
}
applyTheme(preference('tn_theme',matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
