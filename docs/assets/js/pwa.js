if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('DOMContentLoaded',()=> {
    navigator.serviceWorker.register('sw.js').catch(()=>{});
  },{once:true});
}
