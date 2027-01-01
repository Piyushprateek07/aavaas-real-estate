export function getCompare() {
  try { return [...new Set(JSON.parse(localStorage.getItem('aavaas-compare') || '[]'))].filter(x=>typeof x==='string').slice(0,3); }
  catch { return []; }
}
export function setCompare(ids) {
  try { localStorage.setItem('aavaas-compare', JSON.stringify([...new Set(ids)].slice(0,3))); } catch {}
  refresh();
  window.dispatchEvent(new Event('comparechange'));
}
export function compareButton(id) {
  return `<button type="button" class="compare-button" data-compare="${id}" aria-pressed="false">+ Compare</button>`;
}
function refresh() {
  const ids = getCompare();
  document.querySelectorAll('[data-compare]').forEach(b=>{
    const selected=ids.includes(b.dataset.compare);
    b.classList.toggle('selected',selected);
    b.setAttribute('aria-pressed',String(selected));
    const label=selected ? '✓ Added to compare' : '+ Compare';
    if(b.textContent!==label) b.textContent=label;
  });
  const tray=document.querySelector('.compare-tray');
  if(tray) {
    tray.hidden=!ids.length || location.pathname === '/compare';
    tray.querySelector('span').textContent=ids.length+' of 3 homes selected';
  }
}
export function setupCompare() {
  const tray=document.createElement('aside');
  tray.className='compare-tray'; tray.hidden=true;
  tray.innerHTML='<span></span><a href="/compare">Compare homes →</a><button type="button" data-clear-compare>Clear</button>';
  document.body.append(tray);
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-compare]');
    if(b) {
      const ids=getCompare(), id=b.dataset.compare;
      if(ids.includes(id)) setCompare(ids.filter(x=>x!==id));
      else if(ids.length<3) setCompare([...ids,id]);
      else { tray.hidden=false; tray.querySelector('span').textContent='Remove a home to add another'; }
    }
    if(e.target.closest('[data-clear-compare]')) setCompare([]);
  });
  new MutationObserver(records=>{
    if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1 && (n.matches?.('[data-compare]') || n.querySelector?.('[data-compare]'))))) refresh();
  }).observe(document.getElementById('app'),{childList:true,subtree:true});
  refresh();
}
