/* Tem News. A navegação, a leitura e a busca funcionam sobre o mesmo arquivo estático. */
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function safeUrl(url) {
  const u = String(url || '').trim();
  return u.startsWith('https://') || u.startsWith('http://') ? u : '';
}

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const h = escapeHtml;
const icons = {
  search: '<circle cx="10.5" cy="10.5" r="7.6"/><path d="m16 16 5 5"/>',
  save:'<path d="M6.5 3h11A1.5 1.5 0 0 1 19 4.5V21l-7-4.6L5 21V4.5A1.5 1.5 0 0 1 6.5 3Z"/>',
  moon:'<path d="M20.7 13.6A9 9 0 0 1 10.4 3.3a9 9 0 1 0 10.3 10.3Z"/>',
  menu:'<path d="M3 5.5h18M3 12h18M3 18.5h18"/>',
  sun:'<circle cx="12" cy="12" r="4.1"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
  cloud:'<path d="M6 19a5 5 0 0 1-.5-10 7 7 0 0 1 13.5 2.1 4 4 0 0 1-.5 7.9z"/>',
  trend:'<path d="m2 17 7-7 4 4 9-9m-7 0h7v7"/>',
  calendar:'<rect x="3.5" y="5" width="17" height="16" rx="3"/><path d="M3.5 10h17M8 3v4m8-4v4"/>',
  refresh:'<path d="M3 10a9.2 9.2 0 0 1 15-4.5l3 3m0-5v5h-5M21 14a9.2 9.2 0 0 1-15 4.5l-3-3m0 5v-5h5"/>',
  left:'<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>',right:'<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>',
  arrow:'<path d="M3.5 12h17m-7-7 7 7-7 7"/>',up:'<path d="M12 20V4m-7 7 7-7 7 7"/>',
  external:'<path d="M6 18 18 6M6 6h12v12"/>',close:'<path d="m5 5 14 14m0-14L5 19"/>',
  home:'<path d="m3 10 9-7.5 9 7.5v9.5a1.5 1.5 0 0 1-1.5 1.5H15v-8H9v8H4.5A1.5 1.5 0 0 1 3 19.5Z"/>',
  history:'<path d="M3 5v5h5M3 10a9 9 0 1 1 1.2 7M12 7v5l3.5 2"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  radio:'<circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none"/><path d="M7.5 7.5a6.4 6.4 0 0 0 0 9m9-9a6.4 6.4 0 0 1 0 9M4.5 4.6a10.5 10.5 0 0 0 0 14.8m15-14.8a10.5 10.5 0 0 1 0 14.8"/>',
  ball:'<circle cx="12" cy="12" r="10"/><path d="m12 7 4.7 3.4-1.8 5.5H9L7.3 10.4ZM12 2v5m4.7 3.4 4.7-1.5M15 16l2.8 4M9 16l-2.8 4m1.1-9.6L2.6 9"/>',
  politica:'<path d="m2 8 10-5 10 5H2Zm3 3v7m5-7v7m4-7v7m5-7v7M2 21h20"/>',
  ia:'<rect x="5" y="5" width="14" height="14" rx="3"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3M10 10h4v4h-4z"/>',
  book:'<path d="M12 6C9 4 6 4 2 4v15c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 2Zm0 0v15"/>',
  share:'<path d="M12 15V2M7 7l5-5 5 5m-1 4h2a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2h2"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1"/>',
  bolt:'<path d="m13 2-10 12h8l-1 8 11-13h-9Z"/>',
  star:'<path d="m12 2 3 6.6 7 .9-5.2 5 .9 7L12 18l-5.8 3.5 1-7L2 9.5l7-.9Z"/>',
  spark:'<path d="M10 3c1.2 7 2.9 8.7 9 10-6.1 1.3-7.8 3-9 9-1.2-6-2.9-7.7-9-9 6.1-1.3 7.8-3 9-10ZM19 2v6m-3-3h6"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
};
function icon(name,size=20) {
  return `<svg class="ico" width="${size}" height="${size}" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.book}</svg>`;
}
const catIcons = {futebol:'ball',ia:'ia',economia:'trend',politica:'politica'};
const main = $('#mainContent');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const State = {
  category:'all', filter:'all', topic:'all', limit:CONFIG.PAGE_SIZE,
  home:null, jogos:null, jogosLeague:'all', error:'', loading:false, index:new Map(),
  panelId:null, readerId:null, readerList:[], lastQuery:'', view:preference('tn_view','list')==='cards'?'cards':'list',
};
const names = {all:'Início', favorites:'Favoritos',history:'Histórico',latest:'Últimas notícias',jogos:'Jogos de hoje'};
const slug = {all:'todas',favorites:'favoritos',history:'historico',latest:'ultimas',jogos:'jogos'};
const filters = {all:'Tudo',today:'Hoje','24h':'Últimas 24h',urgent:'Urgentes',high:'Destaques'};
const cats = () => Object.keys(CATEGORIES).filter(k => k!=='all');
const categoryOf = key => CATEGORIES[key] || {label:names[key] || key};
const catLabel = key => names[key] || categoryOf(key).label;
const plainColor = key => /^#[\da-f]{6}$/i.test(categoryOf(key).color) ? categoryOf(key).color : '#dc4714';
const safeImage = url => /^https:\/\/|^data\/escudos\/[\w.-]+$/.test(url || '') ? url : '';
const items = () => API._data?.itens || [];
const findItem = id => State.index.get(id) || Store.getFavorites().find(n=>n.id===id) || Store.getHistory().find(n=>n.id===id);
const remember = list => list.forEach(n=>State.index.set(n.id,n));
const formatDateTime = iso => new Date(iso).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
function formatRelativeDate(iso) {
  const mins = Math.floor((Date.now()-Date.parse(iso))/60000);
  if (mins < 1) return 'agora';
  if (mins < 60) return `há ${mins} min`;
  if (mins < 1440) return `há ${Math.floor(mins/60)} h`;
  if (mins < 2880) return 'ontem';
  return new Date(iso).toLocaleDateString('pt-BR',{day:'numeric',month:'short'});
}
const timeTag = n => `<time datetime="${h(n.date)}" title="${formatDateTime(n.date)}">${formatRelativeDate(n.date)}</time>`;
function catTag(n) {
  return `<span class="item-cat" style="--cat:${plainColor(n.category)}">${h(catLabel(n.category))}</span>`;
}
function meta(n,withSource=false) {
  return `<span class="meta">${catTag(n)}${withSource ? `<i></i>${h(n.source)}` : ''}<i></i>${timeTag(n)}${n.importance==='urgent' ? '<b class="badge-urgent">Urgente</b>' : ''}</span>`;
}
function attributes(n) {
  return `data-action="open-panel" data-id="${h(n.id)}" href="${h(safeUrl(n.link)||'#')}"`;
}
let favorites = new Set(), seen = new Set();
function readLibrary() {
  favorites = new Set(Store.getFavorites().map(n => n.id));
  seen = new Set(Store.getHistory().map(n => n.id));
}
function bookmark(n,overlay=false) {
  const saved = favorites.has(n.id);
  const label = saved ? 'Remover dos favoritos' : 'Salvar nos favoritos';
  return `<button class="icon bookmark${overlay?' glass':''}" data-action="favorite" data-id="${h(n.id)}" title="${label}" aria-label="${label}" aria-pressed="${saved}">${icon('save',19)}</button>`;
}
function share(n) {
  return safeUrl(n.link) ? `<button class="icon" data-action="share" data-id="${h(n.id)}" aria-label="Compartilhar" title="Compartilhar">${icon('share',19)}</button>` : '';
}

// As fotos fora da tela só recebem src ao se aproximarem da área visível.
const photos = 'IntersectionObserver' in window && new IntersectionObserver(entries=>{
  for (const e of entries) if (e.isIntersecting) {
    revealImage(e.target);
    photos.unobserve(e.target);
  }
},{rootMargin:'48px'});
function revealImage(img) {
  if(!img?.dataset.src) return;
  img.src = img.dataset.src;
  img.removeAttribute('data-src');
}
function observePhotos() {
  $$('img[data-src]',main).forEach(img=>{
    if (img.closest('.hero-slide:not(.active)')) return;
    if (photos) photos.observe(img); else revealImage(img);
  });
}
function media(n,how='lazy') {
  const local = n.thumb && /^[a-f0-9]{16}$/.test(n.id) ? `data/fotos/${n.id}.webp` : '';
  // Em conexões limitadas, as fotos externas dos cartões ficam para a leitura.
  const limited=navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType || '');
  const remote=how==='now' || how==='priority' || !limited;
  const src = local || (useCongress(n) ? 'assets/media/congresso.webp' : remote && hasCoverPhoto(n) ? safeImage(n.image) : '');
  const attr = how === 'priority' ? 'fetchpriority="high" src' : how === 'now' ? 'src' : 'fetchpriority="low" data-src';
  return `<span class="media art-${h(n.category)}${!src ? ' no-photo':''}" aria-hidden="true">
    ${icon(catIcons[n.category],52)}
    ${src ? `<img alt="" decoding="async" referrerpolicy="no-referrer" ${attr}="${h(src)}" ${local ? `data-original="${h(safeImage(n.image))}"` : ''}>` : ''}
  </span>`;
}
document.addEventListener('error',e => {
  const img = e.target;
  if(!img.matches?.('.media img')) return;
  if(img.dataset.original && navigator.onLine) {
    img.src = img.dataset.original;
    img.removeAttribute('data-original');
  } else {
    img.parentElement.classList.add('no-photo');
    img.remove();
  }
},true);
const emptyStateHtml = (symbol,title,body,action='')=>`<div class="empty">${icon(icons[symbol]?symbol:'ball',34)}<h2>${h(title)}</h2><p>${h(body)}</p>${action}</div>`;
function more(k,text='Ver todas') {
  return `<a class="text-link" href="#${h(slug[k]||k)}" data-action="category" data-value="${h(k)}">${text}${icon('arrow',17)}</a>`;
}
function arrows(prefix,label) {
  return [-1,1].map(dir=>`<button class="icon circle" data-action="${prefix}" data-value="${dir}" aria-label="${label} ${dir===1?'seguinte':'anterior'}">${icon(dir===1?'right':'left',18)}</button>`).join('');
}
function heroHtml(news) {
  if(!news.length) return '';
  const slides = news.map((n,i)=>`<article class="hero-slide${i===0?' active':''}" aria-hidden="${i!==0}" ${i?'inert':''}>
    ${media(n,i?'lazy':'priority')}
    <div class="hero-body">
      <span class="flag${n.importance==='urgent'?' badge-urgent':''}">${h(n.importance==='urgent'?'Urgente':catLabel(n.category))}</span>
      <h2 class="hero-title${n.title.length>90?' long':''}"><a ${attributes(n)}>${h(n.title.replace(/^urgente\s*[:–-]\s*/i,''))}</a></h2>
      <p class="byline">${h(n.source)}<i></i>${icon('clock',15)}${timeTag(n)}${n.also?.length?`<i></i>${n.also.length+1} fontes`:''}</p>
    </div>${bookmark(n,true)}</article>`).join('');
  const dots = news.map((n,i)=>`<button data-action="hero-go" class="hero-dot" data-value="${i}" aria-label="Manchete ${i+1}" aria-current="${i===0}"></button>`).join('');
  return `<section class="hero" id="hero" aria-label="Manchetes" aria-roledescription="carrossel">${slides}
    ${news.length>1 ? `<div class="hero-foot"><div class="dots">${dots}</div><div class="controls">${arrows('slide','Manchete')}</div></div>`:''}</section>`;
}
function latestHtml(list) {
  if(!list.length) return '';
  return `<section class="latest">
    <div class="block-head"><h2>${icon('radio',24)}Últimas notícias</h2>${more('latest')}</div>
    <div class="latest-list">${list.map(n=>`<a class="recent" ${attributes(n)}>
      <div>${meta(n)}<h3>${h(n.title)}</h3></div>${media(n)}</a>`).join('')}</div>
  </section>`;
}
function tile(n) {
  return `<article class="tile">
    <a ${attributes(n)}>${media(n)}${meta(n)}<h3>${h(n.title)}</h3></a>${bookmark(n,true)}
  </article>`;
}
function categorySection({category:k,items:[first,...rest]}) {
  return `<section class="editorial" style="--cat:${plainColor(k)}">
    <div class="block-head"><h2>${h(catLabel(k))}</h2>${more(k)}</div>
    <a class="lead-link" ${attributes(first)}>${media(first)}
      <div><span class="meta">${h(first.source)}<i></i>${timeTag(first)}</span><h3>${h(first.title)}</h3></div></a>
    ${rest.map(n=>`<a class="sub-link" ${attributes(n)}><h3>${h(n.title)}</h3>
    <span class="meta">${h(n.source)}<i></i>${timeTag(n)}</span></a>`).join('')}</section>`;
}
function renderHome() {
  const {featured,latest,tiles,sections} = State.home;
  if(!featured.length) return emptyStateHtml('book','Ainda não há notícias','As notícias aparecerão aqui após a primeira coleta.',retry);
  return `<h1 class="sr">Tem News · Notícias em destaque</h1>
    <div class="lead${latest.length?'':' solo'}">${heroHtml(featured)}${latestHtml(latest)}</div>
    ${tiles.length?`<section class="highlights">
      <div class="block-head"><h2><span class="slashes" aria-hidden="true"></span>Destaques</h2>
        <div class="controls" id="railControls">${arrows('scroll-rail','Destaque')}</div></div>
      <div class="rail scroller" id="rail">${tiles.map(tile).join('')}</div>
    </section>`:''}
    <div id="scoreboard">${jogosDeHoje()?gamesPanelHtml(State.jogos):''}</div>
    <div class="sections">${sections.map(categorySection).join('')}</div>
    <div class="end">${more('latest','Ver todas as notícias')}</div>`;
}
let heroIndex = 0;
function heroGo(i) {
  const slides = $$('.hero-slide');
  if (!slides.length) return;
  heroIndex = (i + slides.length) % slides.length;
  slides.forEach((s,k)=>{
    const active = k === heroIndex;
    if(active) revealImage($('img',s));
    s.inert = !active;
    s.setAttribute('aria-hidden',String(!active));
    s.classList.toggle('active',active);
  });
  $$('.hero-dot').forEach((d,k)=>d.setAttribute('aria-current',String(k===heroIndex)));
}
function railStatus() {
  const rail = $('#rail');
  if(!rail) return;
  const max=rail.scrollWidth-rail.clientWidth;
  $('#railControls').hidden = max < 2;
  const [prev,next]=$$('[data-action="scroll-rail"]');
  prev.disabled = rail.scrollLeft < 2;
  next.disabled = rail.scrollLeft >= max-2;
}
function scrollRail(dir) {
  const rail = $('#rail');
  const step=$('.tile',rail).offsetWidth+parseFloat(getComputedStyle(rail).gap);
  rail.scrollBy({left:dir*step*Math.max(1,Math.round(rail.clientWidth/step)),behavior:reduceMotion.matches?'instant':'smooth'});
}
let touch;
function blockHorizontalPan(e) {
  if(!touch || !e.cancelable || e.touches.length!==1)return;
  const dx=Math.abs(e.touches[0].clientX-touch.clientX);
  const dy=Math.abs(e.touches[0].clientY-touch.clientY);
  if(dx>6 && dx>dy*1.5)e.preventDefault();
}
main.addEventListener('touchcancel',()=>{touch=null;});
main.addEventListener('touchstart',e=>{
  touch=e.target.closest('#hero') && e.touches.length===1 ? e.touches[0] : null;
},{passive:true});
main.addEventListener('touchend',e=>{
  if(!touch) return;
  const x=e.changedTouches[0].clientX-touch.clientX, y=e.changedTouches[0].clientY-touch.clientY;
  if (Math.abs(x)>45 && Math.abs(x)>Math.abs(y)*1.6) heroGo(heroIndex+(x<0?1:-1));
  touch=null;
},{passive:true});

// Jogos e busca
function jogosDeHoje() {
  const j = State.jogos;
  if (!j?.jogos?.length) return null;
  return j.data === new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'}) ? j : null;
}

function formatHora(iso) {
  return new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

const JOGO_OUTRO = { PST: 'Adiado', CANC: 'Cancelado', SUSP: 'Suspenso', ABD: 'Abandonado', AWD: 'Decidido', WO: 'W.O.' };

function jogoEstado(g) {
  if (g.status === 'ao_vivo') return { cls: 'live', txt: g.statusTxt === 'HT' ? 'Intervalo' : 'Em andamento' };
  if (g.status === 'encerrado') return { cls: 'done', txt: g.statusTxt === 'AET' ? 'Encerrado (prorrog.)' : g.statusTxt === 'PEN' ? 'Encerrado (pênaltis)' : 'Encerrado' };
  if (g.status === 'agendado') return { cls: 'next', txt: formatHora(g.inicio) };
  return { cls: 'other', txt: JOGO_OUTRO[g.statusTxt] || 'Sem data' };
}

function teamInitials(t) {
  const n = String(t.nome || '?').replace(/[-–].*$/, '').trim().split(/\s+/);
  return (n.length > 1 ? n[0][0] + n[1][0] : n[0].slice(0, 2)).toUpperCase();
}

function teamLogo(t) {
  const src = safeImage(t.logo);
  const ini = escapeHtml(teamInitials(t));
  if (!src) return `<span class="team-logo team-logo-empty" aria-hidden="true">${ini}</span>`;
  // se o escudo não carregar, vira uma bolinha com as iniciais (ver listener 'error' em init)
  return `<img class="team-logo" src="${escapeHtml(src)}" alt="" loading="lazy" referrerpolicy="no-referrer" data-ini="${ini}">`;
}

// escudo que falhou ao carregar -> iniciais do time
document.addEventListener('error', e => {
  const el = e.target;
  if (el && el.tagName === 'IMG' && el.classList.contains('team-logo')) {
    const span = document.createElement('span');
    span.className = 'team-logo team-logo-empty';
    span.setAttribute('aria-hidden', 'true');
    span.textContent = el.dataset.ini || '';
    el.replaceWith(span);
  }
}, true);

function gameHtml(g, { showLeague = true } = {}) {
  const st = jogoEstado(g);
  const hasScore = g.golsCasa !== null && g.golsFora !== null && g.status !== 'agendado';
  const pen = g.penaltis ? ` <small>(${Number(g.penaltis[0])}–${Number(g.penaltis[1])})</small>` : '';
  const center = hasScore
    ? `<span class="game-score">${Number(g.golsCasa)}<i>×</i>${Number(g.golsFora)}${pen}</span>`
    : `<span class="game-score game-vs">×</span>`;
  const fin = g.status === 'encerrado' && hasScore;
  const wc = fin && g.golsCasa > g.golsFora ? ' game-win' : fin && g.golsCasa < g.golsFora ? ' game-lose' : '';
  const wf = fin && g.golsFora > g.golsCasa ? ' game-win' : fin && g.golsFora < g.golsCasa ? ' game-lose' : '';
  return `
    <div class="game game-${st.cls}">
      <div class="game-meta">
        ${showLeague ? `<span class="game-liga">${escapeHtml(g.liga)}</span>` : ''}
        <span class="game-state">${g.status === 'ao_vivo' ? '<b class="live-dot" aria-hidden="true"></b>' : ''}${escapeHtml(st.txt)}</span>
      </div>
      <div class="game-main">
        <span class="game-team game-home${wc}"><span class="game-name">${escapeHtml(g.casa.nome)}</span>${teamLogo(g.casa)}</span>
        ${center}
        <span class="game-team game-away${wf}">${teamLogo(g.fora)}<span class="game-name">${escapeHtml(g.fora.nome)}</span></span>
      </div>
    </div>`;
}

// ── Destaque grande: jogos ao vivo ou o próximo jogo ─────────
function contagemRegressiva(iso) {
  const m = Math.round((new Date(iso) - Date.now()) / 60000);
  if (m <= 1) return 'começa agora';
  if (m < 60) return `começa em ${m} min`;
  const h = Math.floor(m / 60), r = m % 60;
  return `começa em ${h}h${r ? ` ${r}min` : ''}`;
}

function bigGameHtml(g, kind) {
  const hasScore = g.golsCasa !== null && g.golsFora !== null;
  const minuto = g.statusTxt === 'HT' ? 'Intervalo' : g.minuto ? `${Number(g.minuto)}'` : 'Em andamento';
  const pill = kind === 'live'
    ? `<span class="big-pill big-pill-live"><b class="live-dot" aria-hidden="true"></b>EM JOGO · ${escapeHtml(minuto)}</span>`
    : `<span class="big-pill">${escapeHtml(contagemRegressiva(g.inicio))} · ${escapeHtml(formatHora(g.inicio))}</span>`;
  const placar = kind === 'live' && hasScore
    ? `<span class="big-score">${Number(g.golsCasa)}<i>×</i>${Number(g.golsFora)}</span>`
    : '<span class="big-score big-vs">×</span>';
  return `
    <article class="big-game${kind === 'live' ? ' is-live' : ''}">
      <div class="big-head"><span class="big-liga">${escapeHtml(g.liga)}${g.rodada ? ` · ${escapeHtml(g.rodada)}` : ''}</span>${pill}</div>
      <div class="big-main">
        <div class="big-team">${teamLogo(g.casa)}<strong>${escapeHtml(g.casa.nome)}</strong></div>
        ${placar}
        <div class="big-team">${teamLogo(g.fora)}<strong>${escapeHtml(g.fora.nome)}</strong></div>
      </div>
    </article>`;
}

function featuredGamesHtml(jogos) {
  const live = jogos.filter(g => g.status === 'ao_vivo');
  if (live.length) {
    return `<section class="big-games" aria-label="Jogos ao vivo agora">
      <h3 class="big-title"><b class="live-dot" aria-hidden="true"></b>Em andamento</h3>
      <div class="big-grid">${live.slice(0, 4).map(g => bigGameHtml(g, 'live')).join('')}</div></section>`;
  }
  const next = jogos.filter(g => g.status === 'agendado' && new Date(g.inicio) > Date.now() - 5 * 60000)
    .sort((a, b) => new Date(a.inicio) - new Date(b.inicio))[0];
  return next
    ? `<section class="big-games" aria-label="Próximo jogo"><h3 class="big-title">Próximo jogo</h3><div class="big-grid">${bigGameHtml(next, 'next')}</div></section>`
    : '';
}

function gamesPanelHtml(j) {
  const rank = g => (g.status === 'ao_vivo' ? 0 : g.status === 'agendado' ? 1 : g.status === 'encerrado' ? 2 : 3);
  const top = [...j.jogos].sort((a, b) => rank(a) - rank(b) || (rank(a) === 2 ? new Date(b.inicio) - new Date(a.inicio) : new Date(a.inicio) - new Date(b.inicio))).slice(0, 3);
  return `
    <aside class="games-panel" aria-label="Jogos de hoje">
      <div class="block-head"><h3>Jogos de hoje</h3><button type="button" data-action="category" data-value="jogos">Ver todos (${j.jogos.length})</button></div>
      <div class="score-list">${top.map(g => gameHtml(g)).join('')}</div>
      <div class="games-foot">Atualizado às ${escapeHtml(formatHora(j.atualizadoEm))}</div>
    </aside>`;
}

function renderJogos(content) {
  const j = State.jogos;
  const hoje = jogosDeHoje();
  if (!hoje) {
    const ok = j?.data === new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'}) && !j?.erro;
    const title = ok ? 'Sem partidas programadas para hoje' : 'Agenda indisponível no momento';
    const info = ok ? 'Nenhum dos campeonatos acompanhados tem partida nesta data.'
      : 'Os horários e placares vão aparecer aqui assim que a agenda estiver disponível.';
    const recents = items().filter(n=>n.category==='futebol').slice(0,4);
    content.innerHTML = `<h1 class="section-title">Jogos de hoje</h1>
      <div class="agenda" style="margin-top:22px">${icon('ball',36)}
        <div><h2>${title}</h2><p>${info}</p></div>
        <button class="text-link" data-action="refresh">${icon('refresh',16)} Atualizar</button>
      </div>
      ${recents.length?`<section><div class="block-head"><h2>Últimas do futebol</h2>${more('futebol')}</div>
        <div class="rail scroller">${recents.map(tile).join('')}</div></section>`:more('all','Voltar ao início')}`;
    return;
  }
  const ligas = [];
  hoje.jogos.forEach(g => { if (!ligas.find(l => l.id === g.ligaId)) ligas.push({ id: g.ligaId, nome: g.liga }); });
  if (State.jogosLeague !== 'all' && !ligas.find(l => String(l.id) === State.jogosLeague)) State.jogosLeague = 'all';
  const chips = [{ id: 'all', nome: 'Todos', n: hoje.jogos.length }, ...ligas.map(l => ({ ...l, n: hoje.jogos.filter(g => g.ligaId === l.id).length }))]
    .map(l => `<button type="button" class="filter-btn${String(l.id) === State.jogosLeague ? ' active' : ''}" data-action="jogos-liga" data-value="${escapeHtml(l.id)}">${escapeHtml(l.nome)} <small>${l.n}</small></button>`).join('');

  const groups = ligas.filter(l => State.jogosLeague === 'all' || String(l.id) === State.jogosLeague).map(l => `
    <section class="block games-block">
      <div class="block-head"><h3 class="block-title">${escapeHtml(l.nome)}</h3></div>
      <div class="games-grid">${hoje.jogos.filter(g => g.ligaId === l.id).map(g => gameHtml(g, { showLeague: false })).join('')}</div>
    </section>`).join('');

  const dia = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });
  content.innerHTML = `
    <div class="section-header">
      <h1 class="section-title">Jogos de hoje <span class="section-count">${hoje.jogos.length}</span></h1>
    </div>
    <p class="games-note">${escapeHtml(dia)} · atualizado às ${escapeHtml(formatHora(hoje.atualizadoEm))}. Os placares são atualizados pelo robô a cada ~30 minutos, então podem ter pequeno atraso.</p>
    ${featuredGamesHtml(hoje.jogos.filter(g => State.jogosLeague === 'all' || String(g.ligaId) === State.jogosLeague))}
    <div class="filters-bar games-filters" aria-label="Filtrar por campeonato">${chips}</div>
    ${groups}`;
}

const RECENT_KEY = 'tn_recent_q';
function recentQueries() {
  try { const r = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]'); return Array.isArray(r) ? r.slice(0, 5) : []; } catch { return []; }
}
function saveRecent(q) {
  q = String(q || '').trim();
  if (q.length < 2) return;
  const list = [q, ...recentQueries().filter(x => x.toLowerCase() !== q.toLowerCase())].slice(0, 5);
  try { localStorage.setItem(RECENT_KEY, JSON.stringify(list)); } catch { /* ignore */ }
}
function clearRecent() { try { localStorage.removeItem(RECENT_KEY); } catch { /* ignore */ } }

function normChar(c) {
  const n = c.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  return /^[a-z0-9]$/.test(n) ? n : ' ';
}

/** Escapa o texto e marca os termos buscados (sem diferenciar acento nem maiúscula). */
function highlight(text, terms) {
  const str = String(text ?? '');
  const norm = [...str].map(normChar).join('');
  if ([...str].length !== norm.length) return escapeHtml(str);
  const mark = new Array(norm.length).fill(false);
  for (const t of terms) {
    if (t.length < 2) continue;
    let at = norm.indexOf(t);
    while (at !== -1) { for (let k = at; k < at + t.length; k++) mark[k] = true; at = norm.indexOf(t, at + t.length); }
  }
  let out = '', open = false;
  [...str].forEach((ch, i) => {
    if (mark[i] && !open) { out += '<mark>'; open = true; }
    if (!mark[i] && open) { out += '</mark>'; open = false; }
    out += escapeHtml(ch);
  });
  return out + (open ? '</mark>' : '');
}

function searchTerms(q) {
  return [...q].map(normChar).join('').split(' ').filter(t => t.length >= 2);
}

function gameMatches(q) {
  const terms = searchTerms(q);
  const j = jogosDeHoje();
  if (!terms.length || !j) return [];
  return j.jogos.filter(g => {
    const hay = [...`${g.casa.nome} ${g.fora.nome}`].map(normChar).join('');
    return terms.every(t => hay.includes(t));
  }).slice(0, 3);
}

function searchGamesHtml(list, terms) {
  if (!list.length) return '';
  return `<div class="search-group-label">Jogos de hoje</div>` + list.map(g => {
    const st = jogoEstado(g);
    const placar = g.golsCasa !== null && g.status !== 'agendado' ? ` ${Number(g.golsCasa)} × ${Number(g.golsFora)}` : '';
    return `<button type="button" class="search-result-item search-game" data-action="search-jogos">
      <div class="search-result-icon">${icon("ball")}</div>
      <div class="search-result-body">
        <div class="search-result-title">${highlight(g.casa.nome, terms)}${placar || ' ×'} ${highlight(g.fora.nome, terms)}</div>
        <div class="search-result-meta">${escapeHtml(g.liga)} · ${escapeHtml(st.txt)}</div>
      </div></button>`;
  }).join('') + '<div class="search-group-label">Notícias</div>';
}


// Listas e biblioteca pessoal
function excerpt(n) {
  const s=String(n.summary || '').trim();
  return h(s.startsWith(n.title) ? s.slice(n.title.length).trim() : s);
}
function aiSummary(n) {
  const ai=n.aiSummary;
  if(!ai?.summary && !ai?.points?.length) return '';
  return `<div class="summary"><strong>${icon('spark',17)}Resumo por IA</strong>
    ${ai.summary?`<p>${h(ai.summary)}</p>`:''}
    ${Array.isArray(ai.points)?`<ul>${ai.points.map(p=>`<li>${h(p)}</li>`).join('')}</ul>`:''}</div>`;
}
function renderCard(n) {
  return `<article class="item${seen.has(n.id)?' read':''}" data-story="${h(n.id)}">
    <div class="item-inner">
      <div class="item-photo">${media(n)}</div>
      <div class="item-txt">${meta(n,true)}
        <h2 class="item-title"><a ${attributes(n)}>${h(n.title)}</a></h2>
        ${n.summary?`<p>${excerpt(n)}</p>`:''}
        <div class="actions">
          ${n.aiSummary?`<button class="text-link" data-action="toggle-ai" aria-expanded="false">${icon('spark',16)}Resumo por IA</button>`:''}
          ${n.also?.length?`<small>${n.also.length+1} fontes</small>`:''}
          <span class="read-mark">${icon('check',15)}Lida</span>
          ${share(n)}${bookmark(n)}
        </div>
      </div>
    </div>${n.aiSummary?`<div class="inline-ai" hidden>${aiSummary(n)}</div>`:''}</article>`;
}
function chip(action,key,label,active,num) {
  return `<button class="filter-btn${key===active?' active':''}" data-action="${action}" data-value="${h(key)}" aria-pressed="${key===active}">${h(label)}${num?` <small>${num}</small>`:''}</button>`;
}
function topicBar(key,list) {
  const chips=ASSUNTOS.filter(t=>t.categoria===key).map(t=>({...t,n:list.filter(n=>n.topics?.includes(t.id)).length})).filter(t=>t.n);
  if(!chips.some(t=>t.id===State.topic)) State.topic='all';
  if(!chips.length) return '';
  return `<div class="topic-bar scroller">${[{id:'all',label:'Todos os assuntos'},...chips].map(t=>
    chip('topic',t.id,t.label,State.topic,t.n)).join('')}</div>`;
}
function listing() {
  const {category:k,limit,filter,view}=State, saved=k==='favorites', history=k==='history';
  const local=history||saved;
  let list=saved?Store.getFavorites():history?Store.getHistory():k==='latest'?items():items().filter(n=>n.category===k);
  const topics=local?'':topicBar(k,list);
  if(!local) {
    if(State.topic!=='all') list=list.filter(n=>n.topics?.includes(State.topic));
    list=API._filter(list,filter);
  } else remember(list);
  const header=`<div class="section-header">
    <h1 class="section-title">${h(catLabel(k))} <span class="section-count">${list.length}</span></h1>
    ${history&&list.length?'<button class="text-link" data-action="clear-history">Limpar histórico</button>':''}
  </div>`;
  const toolbar=`<div class="toolbar">
    <div class="filters scroller">${local?'':Object.entries(filters).map(([key,label])=>chip('filter',key,label,filter)).join('')}</div>
    <div class="switcher">${['list','cards'].map((v,i)=>`<button class="icon" data-action="view" data-value="${v}" aria-pressed="${view===v}" aria-label="Ver em ${i?'cards':'lista'}">${icon(i?'grid':'list',17)}</button>`).join('')}</div>
  </div>`+topics;
  if(!list.length) {
    if(local) return header+emptyStateHtml(saved?'save':'history',saved?'Nenhum favorito ainda':'Histórico vazio',
      saved?'Use o marcador nas notícias para salvá-las aqui.':'As notícias que você abrir aparecerão aqui.',more('all','Explorar notícias'));
    return header+toolbar+emptyStateHtml('search','Nenhuma notícia encontrada','Tente outro assunto ou período.',filter!=='all'||State.topic!=='all'?'<button class="secondary" data-action="reset">Limpar filtros</button>':more('all','Voltar ao início'));
  }
  State.matches=list;
  return header+toolbar+`<div class="feed ${view}">${list.slice(0,limit).map(renderCard).join('')}</div>
    <div class="end">${limit<list.length?'<button class="secondary" data-action="load-more">Carregar mais</button>':''}</div>`;
}
function loadMore(el) {
  const grid=$('.feed');
  const extra=State.matches.slice(State.limit,State.limit+CONFIG.PAGE_SIZE);
  State.limit+=CONFIG.PAGE_SIZE;
  grid.insertAdjacentHTML('beforeend',extra.map(renderCard).join(''));
  observePhotos();
  if (State.limit>=State.matches.length) el.remove();
  grid.children[grid.children.length-extra.length]?.querySelector('h2 a')?.focus({preventScroll:true});
}
const retry='<button class="primary" data-action="refresh">Tentar de novo</button>';
const skeleton=main.innerHTML;
function render(enter=true) {
  const view=State.category;
  photos && photos.disconnect();
  main.classList.remove('arrive');
  if(view==='jogos') {
    if(State.gamesLoading && !State.jogos) main.innerHTML=skeleton;
    else renderJogos(main);
  } else if(view==='favorites'||view==='history') main.innerHTML=listing();
  else if(!State.home) main.innerHTML=State.error?emptyStateHtml('refresh','Não foi possível carregar as notícias',State.error,retry):skeleton;
  else if(view==='all') {
    main.innerHTML=renderHome();
    $('#hero')?.addEventListener('touchmove',blockHorizontalPan,{passive:false});
    heroGo(heroIndex);
    $('#rail')?.addEventListener('scroll',railStatus,{passive:true});
    railStatus();
  } else if(!API._data) {
    main.innerHTML=State.error?emptyStateHtml('refresh','Não foi possível carregar a lista',State.error,retry):skeleton;
  } else main.innerHTML=listing();
  observePhotos();
  if(enter && State.ready) { void main.offsetWidth; main.classList.add('arrive'); }
  if(State.home) State.ready=true;
}

function updateLabels() {
  const {category:k,filter}=State;
  $$('nav [data-action="category"], .head-save').forEach(el=>{
    const active=el.dataset.value===k && (!el.dataset.filter || el.dataset.filter===filter);
    el.classList.toggle('active',active);
    if(active) el.setAttribute('aria-current','page'); else el.removeAttribute('aria-current');
  });
  $$('[data-value="jogos"]').forEach(el=>el.classList.toggle('has-live',!!jogosDeHoje()?.jogos.some(g=>g.status==='ao_vivo')));
  const active=$('#nav .active');
  if(active && $('#nav').scrollWidth>$('#nav').clientWidth)
    $('#nav').scrollTo({left:active.offsetLeft-24,behavior:'instant'});
  document.title=k==='all'?'Tem News | Seu radar de notícias':catLabel(k)+' | Tem News';
}
function buildChrome() {
  const categories=cats();
  const link=k=>`href="#${h(slug[k]||k)}" data-action="category" data-value="${h(k)}"`;
  $('#categoryTabs').innerHTML=['all',...categories].map(k=>`<a class="tab" ${link(k)}>${h(catLabel(k))}</a>`).join('');
  const row=(k,symbol,count)=>`<a class="nav-item" ${link(k)}>${icon(symbol,19)}${h(catLabel(k))}
    <span id="badge-${h(k)}">${count??''}</span></a>`;
  $('#mainNav').innerHTML=row('all','home',State.home?.total ?? items().length)+row('latest','radio')+row('jogos','ball')+
    row('favorites','save',favorites.size)+row('history','history',seen.size);
  $('#categoryNav').innerHTML=categories.map(k=>row(k,catIcons[k],State.home?.counts[k]||0)).join('');
  $('#quickFilters').innerHTML=['today','urgent','high'].map((key,i)=>`<a class="nav-item" data-action="category" data-value="latest"
    data-filter="${key}" href="#ultimas?filtro=${key}">${icon(['calendar','bolt','star'][i],19)}${filters[key]}</a>`).join('');
  $('#footerCats').innerHTML='<h2>Editorias</h2>'+categories.map(k=>`<a ${link(k)}>${h(catLabel(k))}</a>`).join('');
  const trends=State.home?.trends || [];
  $('#trending').hidden=!trends.length;
  $('#trends').innerHTML=trends.slice(0,6).map(t=>`<button class="trend-chip" data-action="trend" data-q="${h(t.title)}">${h(t.title)}</button>`).join('');
  const updated=State.home?.lastUpdated;
  $('#menuStatus').textContent=$('#lastUpdated').textContent=updated?'Atualizado em '+formatDateTime(updated):'Aguardando a primeira coleta';
  $('#btnRefresh').title='Atualizar notícias'+(updated?' · '+$('#lastUpdated').textContent:'');
  updateLabels();
}
function go(key,{filter='all',topic='all',push=true}={}) {
  closeDialogs();
  if(key==='all'&&filter!=='all') key='latest';
  const k=Object.hasOwn(names,key)||cats().includes(key)?key:'all';
  State.filter=Object.hasOwn(filters,filter)?filter:'all';
  State.category=k;
  State.topic=topic;
  State.limit=CONFIG.PAGE_SIZE;
  State.jogosLeague='all';
  heroIndex=0;
  if(push) {
    const params=new URLSearchParams();
    if(State.filter!=='all')params.set('filtro',State.filter);
    if(topic!=='all')params.set('assunto',topic);
    const hash='#'+(slug[k]||k)+(params.size?'?'+params:'');
    if(location.hash!==hash) history.pushState(null,'',hash);
  }
  if(!API._data && !['all','favorites','history'].includes(k)) refresh();
  render();updateLabels();
  if(push) main.focus({preventScroll:true});
  window.scrollTo({top:0,behavior:'instant'});
}
function route() {
  const [hash,params]=location.hash.slice(1).split('?');
  if(hash==='mainContent') { main.focus(); return; }
  const q=new URLSearchParams(params);
  go(Object.keys(slug).find(k=>slug[k]===hash) || hash || 'all',
    {filter:q.get('filtro')||'all',topic:q.get('assunto')||'all',push:false});
}
function setFilter(filter) { go(State.category,{filter,topic:State.topic}); }
function setView(view) {
  State.view=view==='cards'?'cards':'list';
  savePreference('tn_view',State.view);
  $('.feed')?.setAttribute('class','feed '+State.view);
  $$('[data-action="view"]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.value===State.view)));
}

// Janelas nativas mantêm o foco no conteúdo aberto e devolvem-no ao fechar.
function closeDialogs() { $$('dialog[open]').reverse().forEach(d=>d.close()); }
function showWindow(id) {
  const dialog=$('#'+id);dialog.showModal();dialog.scrollTop=0;
}
let toastTimer;
function toast(msg) {
  clearTimeout(toastTimer);
  const area=$('#toastWrap');
  ($('dialog[open]')||document.body).append(area);
  area.textContent=msg;
  area.classList.add('show');
  toastTimer=setTimeout(()=>area.classList.remove('show'),2400);
}
function markRead(id) {
  const n=findItem(id);
  if(!n) return;
  Store.markRead(n);seen.add(id);
  $('#badge-history').textContent=Store.getHistoryCount();
  $$('[data-story]').filter(el=>el.dataset.story===id).forEach(el=>el.classList.add('read'));
}
function updateBookmarks() {
  $('#badge-favorites').textContent=favorites.size;
  $$('.bookmark').forEach(el=>{
    const saved=favorites.has(el.dataset.id);
    el.setAttribute('aria-pressed',String(saved));
    el.title=saved?'Remover dos favoritos':'Salvar nos favoritos';
    el.setAttribute('aria-label',el.title);
  });
}
function toggleFavorite(id) {
  const n=findItem(id);
  if(!n)return;
  const added=Store.toggleFavorite(n);
  readLibrary();updateBookmarks();
  if(State.category==='favorites') render(false);
  toast(added?'Notícia salva nos favoritos':'Notícia removida dos favoritos');
}
async function shareItem(id) {
  const n=findItem(id),url=safeUrl(n?.link);
  if(!url) return;
  try {
    if(navigator.share) await navigator.share({title:n.title,url});
    else { await navigator.clipboard.writeText(url); toast('Link copiado'); }
  } catch(e) { if(e.name!=='AbortError') toast('Não foi possível compartilhar o link.'); }
}
function story(n,reader=false) {
  const url=safeUrl(n.link);
  const related=(n.also||[]).filter(x=>safeUrl(x.link)).map(x=>
    `<a target="_blank" rel="noopener noreferrer" href="${h(x.link)}">${h(x.source)}${icon('external',14)}</a>`).join('');
  return `<div class="article-in">
    ${meta(n,true)}
    <h2 ${reader?'':'id="panelTitle"'}>${h(n.title)}</h2>
    ${hasCoverPhoto(n)||useCongress(n)?media(n,'now'):''}
    ${useCongress(n)?'<small>Imagem ilustrativa · Tiago Lubiana / Wikimedia Commons</small>':''}
    ${excerpt(n)?`<p>${excerpt(n)}</p>`:''}
    ${aiSummary(n)}
    ${related?`<div class="also"><strong>Também em</strong>${related}</div>`:''}
    <div class="article-foot">
      ${url?`<a class="primary" href="${h(url)}" target="_blank" rel="noopener noreferrer">Ler matéria original${icon('external',19)}</a>`:''}
      ${reader?bookmark(n)+share(n):''}
    </div>
    <small>${n.aiSummary?'O resumo por IA foi feito a partir do título e do trecho da fonte. Confira a matéria original.':'Trecho disponibilizado por '+h(n.source)+'. A matéria completa está no site da fonte.'}</small>
  </div>`;
}
function openPanel(id) {
  const n=findItem(id);
  if(!n)return;
  if($('#searchOverlay').open) {
    saveRecent(State.lastQuery);
    State.readerList=$$('#searchResults [data-id]').map(el=>el.dataset.id);
    $('#searchOverlay').close();
  } else State.readerList=[...new Set($$('a[data-action="open-panel"]',main).map(el=>el.dataset.id))];
  State.panelId=id;markRead(id);
  $('#panelTools').innerHTML=share(n)+bookmark(n);
  $('#panelContent').innerHTML=story(n);
  $('#panelContent').scrollTop=0;
  showWindow('newsPanel');
}
const readerSizes=[17,19,21,24,27];
let fontSize=Math.min(4,Math.max(0,parseInt(preference('tn_reader_size','1'),10)||0));
function readerFont(delta) {
  fontSize=Math.max(0,Math.min(readerSizes.length-1,fontSize+delta));
  $('#reader').style.setProperty('--type',readerSizes[fontSize]+'px');
  if(delta)savePreference('tn_reader_size',fontSize);
  $$('[data-action="reader-font"]').forEach((btn,i)=>btn.disabled=i?fontSize===readerSizes.length-1:fontSize===0);
  readerProgress();
}
function readerProgress() {
  const box=$('#reader'),max=box.scrollHeight-box.clientHeight;
  box.style.setProperty('--progress',(max>0?box.scrollTop/max*100:100)+'%');
}
function readerNav(dir) {
  const list=State.readerList;
  const i=list.indexOf(State.readerId)+dir;
  const n=findItem(list[i]);
  if(!n)return;
  State.readerId=n.id;markRead(n.id);
  $('#readerBody').innerHTML=story(n,true);
  $('#readerPos').textContent=`${i+1} de ${list.length}`;
  $('[data-action="reader-prev"]').disabled=!i;
  $('[data-action="reader-next"]').disabled=i===list.length-1;
  $('#reader').scrollTop=0;
  readerFont(0);
}

let searchReq=0;
function openSearch(value='') {
  if(!$('#searchOverlay').open) { closeDialogs();showWindow('searchOverlay'); }
  $('#searchInput').value=value;
  $('#searchInput').focus();
  performSearch(value);
}
async function performSearch(value) {
  const q=value.trim(), req=++searchReq, box=$('#searchResults');
  State.lastQuery=q;
  box.scrollTop=0;
  if(q.length<2) {
    const list=(arr,name,clear=false)=>arr.length?`<div class="search-group-label">${name}${clear?'<button class="text-link" data-action="search-clear">Limpar</button>':''}</div>
      <div class="chips">${arr.map(t=>`<button class="trend-chip" data-action="trend" data-q="${h(t)}">${h(t)}</button>`).join('')}</div>`:'';
    box.innerHTML=list(recentQueries(),'Buscas recentes',true)+list((State.home?.trends||[]).map(t=>t.title),'Em alta')
      ||'<p class="search-empty">Digite ao menos duas letras para buscar nas notícias.</p>';
    return;
  }
  try {
    if(!API._data) {
      box.innerHTML='<p class="search-empty">Buscando na edição completa…</p>';
      refresh();
    }
    const {items:results,total}=await API.get('/api/search?q='+encodeURIComponent(q));
    if(req!==searchReq) return;
    const terms=searchTerms(q);
    const games=searchGamesHtml(gameMatches(q),terms);
    remember(results);
    box.innerHTML=games+(total?`<div class="search-group-label">${total===1?'1 resultado':total+' resultados'}${total>20?' · 20 mais relevantes':''}</div>`+results.map(n=>
      `<a class="search-result-item" ${attributes(n)}><div>${meta(n,true)}<h3>${highlight(n.title,terms)}</h3></div>${icon('right',17)}</a>`).join(''):'');
    if(!games&&!total)box.innerHTML=`<p class="search-empty">Nenhum resultado para “${h(q)}”.</p>`;
  } catch(e) { if(req===searchReq)box.textContent=describeError(e); }
}
function updateTheme() {
  const dark=document.documentElement.dataset.theme==='dark';
  const btn=$('.theme');
  btn.innerHTML=icon(dark?'sun':'moon');
  btn.title=dark?'Usar tema claro':'Usar tema escuro';btn.setAttribute('aria-label',btn.title);
}
function handleClick(e) {
  const el=e.target.closest('[data-action]');
  if(!el || e.defaultPrevented)return;
  const {action,value,id,filter,q}=el.dataset;
  if(el.tagName==='A') {
    if(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button!==0) return;
    e.preventDefault();
  }
  switch(action) {
    case 'category': go(value,{filter});break;
    case 'filter': setFilter(value);break;
    case 'topic': go(State.category,{filter:State.filter,topic:value===State.topic?'all':value});break;
    case 'reset': go(State.category);break;
    case 'view': setView(value);break;
    case 'load-more':loadMore(el);break;
    case 'jogos-liga': State.jogosLeague=value;render();break;
    case 'slide':heroGo(heroIndex+Number(value));break;
    case 'hero-go':heroGo(Number(value));break;
    case 'scroll-rail':scrollRail(Number(value));break;
    case 'favorite':toggleFavorite(id);break;
    case 'share':shareItem(id);break;
    case 'refresh':refresh(true);break;
    case 'open-panel':openPanel(id);break;
    case 'open-reader':State.readerId=State.panelId;$('#newsPanel').close();showWindow('reader');readerNav(0);break;
    case 'reader-font':readerFont(Number(value));break;
    case 'reader-prev':readerNav(-1);break;
    case 'reader-next':readerNav(1);break;
    case 'open-search':openSearch();break;
    case 'trend':openSearch(q);break;
    case 'search-clear':clearRecent();openSearch();break;
    case 'search-jogos':saveRecent(State.lastQuery);go('jogos');break;
    case 'open-sidebar':showWindow('sidebar');break;
    case 'about':showWindow('about');break;
    case 'close':el.closest('dialog')?.close();break;
    case 'clear-history':
      $('#confirmMsg').textContent=Sync.on?'A lista de leitura de todo o grupo será apagada.':'Todas as notícias serão removidas do histórico deste navegador. Seus favoritos serão mantidos.';
      showWindow('confirm');break;
    case 'clear-confirmed':
      Store.clearHistory();closeDialogs();readLibrary();buildChrome();render();toast('Histórico apagado');break;
    case 'top':window.scrollTo({top:0,behavior:reduceMotion.matches?'instant':'smooth'});break;
    case 'theme': {
      const mode=document.documentElement.dataset.theme==='dark'?'light':'dark';
      applyTheme(mode);savePreference('tn_theme',mode);updateTheme();break;
    }
    case 'toggle-ai': {
      const box=$('.inline-ai',el.closest('.item'));
      box.hidden=!box.hidden;el.setAttribute('aria-expanded',String(!box.hidden)); break;
    }
  }
}
function keydown(e) {
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k') {e.preventDefault();openSearch();return;}
  if(e.metaKey || e.ctrlKey || e.altKey)return;
  if($('#searchOverlay').open) {
    const results=$$('#searchResults .search-result-item'), i=results.indexOf(document.activeElement);
    if(e.key==='ArrowDown'&&results.length) {e.preventDefault();results[Math.min(i+1,results.length-1)].focus();}
    if(e.key==='ArrowUp'&&i>=0) {e.preventDefault(); (results[i-1] || $('#searchInput')).focus();}
    if(e.key==='Enter'&&e.target.id==='searchInput') {e.preventDefault();results[0]?.click();}
    return;
  }
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
  const dir=e.key==='ArrowLeft'?-1:1;
  if($('#reader').open) {e.preventDefault();readerNav(dir);}
  else if(e.target.closest('#hero')) {e.preventDefault();heroGo(heroIndex+dir);$('.hero-dot[aria-current="true"]')?.focus({preventScroll:true});}
}
function initWindows() {
  for(const dialog of $$('dialog')) {
    dialog.addEventListener('click',e=>{
      if(e.target!==dialog)return;
      const {left,top,right,bottom}=dialog.getBoundingClientRect();
      if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom) dialog.close();
    });
    dialog.addEventListener('close',()=>{
      if(dialog.contains($('#toastWrap')))document.body.append($('#toastWrap'));
      if(dialog.id==='newsPanel')State.panelId=null;
      if(dialog.id==='reader')State.readerId=null;
      if(dialog.id==='searchOverlay')searchReq++;
      // Solta o conteúdo pesado depois da animação, sem apagar uma janela reaberta.
      setTimeout(()=>{
        if(dialog.open)return;
        if(dialog.id==='searchOverlay')$('#searchResults').replaceChildren();
        if(dialog.id==='reader')$('#readerBody').replaceChildren();
        if(dialog.id==='newsPanel') { $('#panelContent').replaceChildren();$('#panelTools').replaceChildren(); }
      },reduceMotion.matches ? 0 : 280);
    });
  }
  // Arraste a barra da notícia para baixo no celular. O texto permanece rolável.
  const bar=$('#newsPanel .bar'),panel=$('#newsPanel');
  let start=null,delta=0;
  bar.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='touch'||e.target.closest('button')||!matchMedia('(max-width:560px)').matches)return;
    start=e.clientY; delta=0;
    bar.setPointerCapture(e.pointerId);
    panel.style.transition='none';
  });
  bar.addEventListener('pointermove',e=>{
    if(start===null || !bar.hasPointerCapture(e.pointerId))return;
    delta=Math.max(0,e.clientY-start);
    if(!reduceMotion.matches)panel.style.transform='translateY('+delta+'px)';
  });
  bar.addEventListener('lostpointercapture',()=>{
    if(start===null)return;
    panel.style.transition='';panel.style.transform='';
    if(delta>78)panel.close();
    start=null;
  });
  $('#reader').addEventListener('scroll',readerProgress,{passive:true});
  $('#searchInput').addEventListener('input',e=>performSearch(e.target.value));
}
async function weather() {
  const el=$('#topClima');
  const show=d=>{
    el.innerHTML=icon(d.c<3?'sun':'cloud',17)+'Lavras, '+Math.round(d.t)+'°C';
    el.hidden=false;
  };
  try {
    const cache=JSON.parse(preference('tn-clima','null'));
    if(cache && Date.now()-cache.at<600000) { show(cache); return; }
    const res=await fetch('https://api.open-meteo.com/v1/forecast?latitude=-21.245&longitude=-45&current=temperature_2m,weather_code&timezone=auto',{signal:AbortSignal.timeout(5000)});
    if(!res.ok)return;
    const {current}=await res.json();
    const d={t:current.temperature_2m,c:current.weather_code,at:Date.now()};
    if(!Number.isFinite(d.t))return;
    savePreference('tn-clima',JSON.stringify(d));show(d);
  } catch { /* Não interromper a navegação em caso de falha na previsão. */ }
}
async function loadSources() {
  const el = $('#sourcesStatus');
  if (!el) return;
  const st = await API.status();
  if (!st?.fontes?.length) { el.textContent = 'Ainda sem verificação de fontes.'; return; }
  const ok = st.fontes.filter(f => f.ok).length;
  const bad = st.fontes.filter(f => !f.ok);
  const quiet = st.fontes.filter(f => f.ok && f.count === 0);
  const detail = f => {
    if (!f.ok) return escapeHtml(f.erro || 'Falha ao consultar');
    if (f.count === 0) return `Feed acessível · ${Number(f.filtradas || 0)} entradas ignoradas por data ou filtro`;
    const origin = f.modo === 'html-fallback' ? ' · captura pela página do site' : '';
    return `${Number(f.count)} notícias válidas${origin} · ${Number(f.ms || 0)} ms`;
  };
  el.innerHTML = `<strong>${ok} de ${st.fontes.length}</strong> feeds acessíveis` +
    (quiet.length ? `<details class="sources-bad"><summary>Sem notícias válidas agora (${quiet.length})</summary><ul>${
      quiet.map(f => `<li>${escapeHtml(f.name)} <small>${detail(f)}</small></li>`).join('')}</ul></details>` : '') +
    (bad.length ? `<details class="sources-bad"><summary>Falhas de conexão (${bad.length})</summary><ul>${
      bad.map(f => `<li>${escapeHtml(f.name)} <small>${detail(f)}</small></li>`).join('')}</ul></details>` : '');
}

function today() {
  const now=new Date(),hr=now.getHours();
  const date=now.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});
  $('#topDate').textContent=date[0].toUpperCase()+date.slice(1);
  $('#greeting').textContent=(hr<12?'Bom dia':hr<18?'Boa tarde':'Boa noite')+', Dagner';
}
async function loadGames() {
  State.gamesLoading=true;
  const data=await API.jogos();
  State.gamesLoading=false;
  State.jogos=data || State.jogos;
  if($('#scoreboard'))$('#scoreboard').innerHTML=jogosDeHoje()?gamesPanelHtml(State.jogos):'';
  if(State.category==='jogos')render(false);
  updateLabels();
}
function offlineNotice(value) {
  $('#notice').hidden=!value;
  $('#notice').textContent=value?'Sem acesso à atualização. Você está vendo a última versão disponível.':'';
}
// Uma única edição por site. O conteúdo completo continua sendo a referência.
const coverKey = 'temnews:42:capa:' + new URL('.',location.href).pathname;
const coverItems = home => [
  ...home.featured, ...home.latest, ...home.tiles, ...home.sections.flatMap(s=>s.items)
];
function validCover(edition) {
  try {
    const home=edition?.home;
    return edition?.v===42 && edition.categorias && home?.featured?.length &&
      Number.isFinite(Date.parse(home.lastUpdated)) && Array.isArray(home.trends) &&
      Array.isArray(home.latest) && Array.isArray(home.tiles) && Array.isArray(home.sections) &&
      home.counts && coverItems(home).every(n=>n?.id && typeof n.title==='string' &&
        Number.isFinite(Date.parse(n.date)) && typeof n.category==='string');
  } catch { return false; }
}
function cacheCover(edition) {
  if(location.protocol==='file:' || !validCover(edition))return;
  const json=JSON.stringify({v:42,categorias:edition.categorias,home:edition.home});
  if(json.length<180000 && preference(coverKey,'')!==json) savePreference(coverKey,json);
}
function displayCover(edition) {
  if(!validCover(edition) || !frontPage() || State.category!=='all' || API._data) return false;
  if(State.home && Date.parse(State.home.lastUpdated)>=Date.parse(edition.home.lastUpdated))return true;
  applyCategories(edition.categorias);
  State.home=edition.home;
  remember(coverItems(State.home));
  buildChrome();
  render(false);
  main.setAttribute('aria-busy','false');
  document.body.classList.remove('loading');
  return true;
}
let fullTimer;
function openEdition() {
  if(!frontPage() || location.protocol==='file:' || typeof snapshot !=='undefined') {
    if(location.hash)route();
    refresh();
    return;
  }
  document.body.classList.add('loading');
  try {
    const last=JSON.parse(preference(coverKey,'null'));
    if(validCover(last) && Date.now()-Date.parse(last.home.lastUpdated)<86400000 && displayCover(last)) {
      if(!navigator.onLine) offlineNotice(true);
    }
  } catch { /* Um cache inválido nunca bloqueia a edição online. */ }

  // Se não chegar uma capa, a requisição normal inicia sem esperar o limite da conexão.
  fullTimer=setTimeout(()=>refresh(),1300);
  previewRequest.then(edition=>{
    if(API._data || !frontPage())return;
    clearTimeout(fullTimer);
    if(!validCover(edition) || !displayCover(edition)) { refresh(); return; }
    if(edition.home.lastUpdated===State.home.lastUpdated)cacheCover(edition);
    offlineNotice(edition.offline);
    // Reserva a primeira transferência para as manchetes. Busca, editorias e
    // "Atualizar" podem antecipar o download da edição completa a qualquer momento.
    if(!State.loading) {
      if(navigator.connection?.saveData) { loadGames(); loadSources(); }
      else fullTimer=setTimeout(()=>refresh(),1800);
    }
  }).catch(()=>refresh());
}

let lastRefresh=Date.now();
async function refresh(manual=false) {
  if(State.loading) return;
  clearTimeout(fullTimer);
  const first=!State.home;
  const incomplete=!API._data;
  const background=!!State.home && State.category==='all' && !manual;
  State.loading=true;
  lastRefresh=Date.now();
  today();
  if(!background) {
    document.body.classList.add('loading');
    main.setAttribute('aria-busy','true');
  }
  if(first && State.error) { State.error=''; render(false); }
  loadGames();
  try {
    const previous=State.home?.lastUpdated;
    const data=await API.load(manual || !incomplete);
    State.error='';
    offlineNotice(data.offline);
    const changed=first || previous!==data.atualizadoEm || !previous || State.home.total!==data.itens.length;
    if(changed || manual || incomplete) {
      State.home=coverStories(data.itens,data);
      cacheCover({v:42,categorias:data.categorias,home:State.home});
      if(!$('dialog[open]') && !['favorites','history'].includes(State.category))State.index.clear();
      remember(data.itens);
      buildChrome();
      if(first && !$('.hero') && !$('dialog[open]'))route();
      else if(changed || (incomplete && !['all','favorites','history'].includes(State.category)))render(false);
    }
    if(manual)toast(data.offline?'Mostrando a versão salva':changed?'Notícias atualizadas':'Você já está em dia');
    loadSources();
  } catch(e) {
    State.error=describeError(e);
    if(!State.home || (!API._data && !['all','favorites','history','jogos'].includes(State.category)))render(false);
    if(State.home) offlineNotice(true);
    if(manual)toast('Não foi possível atualizar');
  } finally {
    main.setAttribute('aria-busy','false');
    document.body.classList.remove('loading');
    State.loading=false;
  }
}
function autoRefresh() {
  if(document.hidden || $('dialog[open]') || State.category!=='all' || Date.now()-lastRefresh<CONFIG.AUTO_REFRESH) return;
  refresh();weather();
}
function onLibraryChange() {
  readLibrary();updateBookmarks();$('#badge-history').textContent=seen.size;
  if(['favorites','history'].includes(State.category))render(false);
}
function init() {
  $$('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
  $('#searchShortcut').textContent=/Mac|iPhone|iPad/.test(navigator.platform)?'⌘ K':'Ctrl K';
  updateTheme();initWindows();readLibrary();buildChrome();
  document.addEventListener('click',handleClick);
  document.addEventListener('keydown',keydown);
  document.addEventListener('visibilitychange',autoRefresh);
  window.addEventListener('hashchange',route);
  window.addEventListener('storage',e=>{ if(e.key?.startsWith(Store._prefix))onLibraryChange(); });
  window.addEventListener('online',()=>refresh(true));
  window.addEventListener('offline',()=>offlineNotice(true));
  window.addEventListener('resize',railStatus);
  window.addEventListener('scroll',()=>$('#toTop').hidden=scrollY<900,{passive:true});
  setInterval(autoRefresh,30000);
  setInterval(()=>{
    if(document.hidden)return;
    today();
    $$('time[datetime]').forEach(el=>el.textContent=formatRelativeDate(el.dateTime));
    if(State.category==='jogos' && jogosDeHoje() && $('.big-pill:not(.big-pill-live)')) {
      const next = State.jogos.jogos.filter(g=>g.status==='agendado' && (State.jogosLeague==='all'||String(g.ligaId)===State.jogosLeague))
        .sort((a,b)=>Date.parse(a.inicio)-Date.parse(b.inicio)).find(g=>Date.parse(g.inicio)>Date.now()-300000);
      if(next) $('.big-pill:not(.big-pill-live)').textContent=contagemRegressiva(next.inicio)+' · '+formatHora(next.inicio);
    }
  },60000);
  today();
  openEdition();
  setTimeout(weather,750);
  if(Sync.on) {
    $('#syncNote').textContent='Favoritos e histórico compartilhados com o grupo';
    Sync.start(onLibraryChange);
  }
}
init();
