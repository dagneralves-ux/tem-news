// Começa a baixar os dados da capa durante a leitura do HTML, antes das imagens.
// Uma aba de categoria vai direto à edição completa para preservar todos os filtros.
const frontPage = () => !location.hash || /^#todas(?:$|\?)/.test(location.hash);
const previewRequest = (async () => {
  if (!frontPage() || location.protocol==='file:') return null;
  try {
    const res=await fetch('data/capa.json',{
      cache:'no-cache',priority:'high',
      signal:typeof AbortSignal!=='undefined' && AbortSignal.timeout ? AbortSignal.timeout(4500) : undefined
    });
    if(!res.ok) return null;
    const edition=await res.json();
    edition.offline=res.headers.get('X-TemNews-Cache')==='offline';
    return edition;
  } catch { return null; }
})();
