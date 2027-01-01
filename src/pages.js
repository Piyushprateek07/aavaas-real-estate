import { header, footer, setupMenu, escapeHtml as esc, money } from './shell.js';
import { icon } from './icons.js';
import { compareButton, getCompare, setCompare } from './compare.js';
import { mountExploreTools } from './explore-tools.js';

const app = document.querySelector('#app');
const path = location.pathname.replace(/\/$/, '');
const params = new URLSearchParams(location.search);
const $ = s => document.querySelector(s);
const content = document.createElement('main');
content.className = 'inner-main wrap';
app.innerHTML = header(path);
app.append(content);
app.insertAdjacentHTML('beforeend', footer());
setupMenu();
let properties = [];
let saved = new Set();
try { saved = new Set(JSON.parse(localStorage.getItem('aavaas-saved') || '[]')); } catch {}
const price = n => '₹' + Math.round(n).toLocaleString('en-IN');
async function loadProperties() {
  const r = await fetch('/api/properties');
  if (!r.ok) throw new Error('Unable to load properties.');
  properties = (await r.json()).properties;
}
function card(p) {
  const active = saved.has(p.id);
  return `<article class="property-card"><div class="property-image">
    <a href="/properties/${encodeURIComponent(p.id)}"><img src="${esc(p.image)}" alt="${esc(p.name)} exterior" loading="lazy"/></a>
    <span class="type-tag">${esc(p.type)}</span>
    <button class="save-home icon-button ${active ? 'is-saved' : ''}" data-save="${esc(p.id)}" aria-label="${active ? 'Remove from' : 'Add to'} saved homes" aria-pressed="${active}">${icon('heart')}</button>
    </div><div class="property-info"><div class="property-location">${icon('pin',15)} ${esc(p.neighborhood)}, ${esc(p.city)}</div>
    <a class="property-title" href="/properties/${encodeURIComponent(p.id)}">${esc(p.name)} ${icon('diagonal',19)}</a>
    <div class="property-meta"><span>${icon('bed',17)} ${p.beds} beds</span><span>${icon('area',17)} ${p.area.toLocaleString('en-IN')} sq ft</span></div>
    <div class="property-price">${money(p.price)}</div>${compareButton(esc(p.id))}</div></article>`;
}
function intro(kicker, title, text) {
  return `<div class="page-intro"><div class="section-kicker"><span></span> ${kicker}</div><h1>${title}</h1><p>${text}</p></div>`;
}
function browse() {
  const cities = [...new Set(properties.map(p => p.city))].sort();
  content.innerHTML = intro('PROPERTY COLLECTION','Explore homes','Discover homes across India, with filters that fit your search.') + `
    <form class="browse-filters">
    <label>City<select name="city"><option value="">All cities</option>${cities.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('')}</select></label>
    <label>Property type<select name="type"><option value="">All types</option><option>Villa</option><option>Independent house</option></select></label>
    <label>Maximum price<select name="max"><option value="">Any budget</option><option value="2">₹2 Cr</option><option value="3">₹3 Cr</option><option value="5">₹5 Cr</option><option value="10">₹10 Cr</option></select></label>
    <label class="saved-filter"><input type="checkbox" name="saved"/> Saved only</label>
    </form><p class="browse-count" role="status"></p><div class="property-grid"></div>`;
  const form = $('.browse-filters');
  form.elements.city.value = params.get('city') || '';
  form.elements.saved.checked = params.get('saved') === '1';
  if (params.has('max')) { const option = new Option('₹' + params.get('max') + ' Cr', params.get('max')); form.elements.max.add(option); form.elements.max.value = params.get('max'); }
  function render() {
    const f = new FormData(form);
    const list = properties.filter(p => (!f.get('city') || p.city === f.get('city')) &&
      (!f.get('type') || p.type === f.get('type')) && (!f.get('max') || p.price <= Number(f.get('max'))) &&
      (!f.get('saved') || saved.has(p.id)));
    $('.browse-count').textContent = `${list.length} homes found`;
    $('.property-grid').innerHTML = list.map(card).join('') || '<div class="empty-state">No matching homes. Try adjusting your filters.</div>';
  }
  form.addEventListener('change', render);
  form.addEventListener('submit', e => e.preventDefault());
  content.addEventListener('click', e => {
    const b = e.target.closest('[data-save]');
    if (!b) return;
    const id = b.dataset.save;
    saved.has(id) ? saved.delete(id) : saved.add(id);
    try { localStorage.setItem('aavaas-saved', JSON.stringify([...saved])); } catch {}
    render();
  });
  render();
}
function detail() {
  const p = properties.find(p => p.id === decodeURIComponent(path.split('/')[2] || ''));
  if (!p) { content.innerHTML = intro('PROPERTY','Home not found','This listing is unavailable.') + '<a class="primary-button" href="/properties">Explore homes</a>'; return; }
  document.title = p.name + ' — Aavaas';
  content.innerHTML = `<a class="back-link" href="/properties">← All properties</a>
    <div class="detail-layout"><div><div class="section-kicker"><span></span> ${esc(p.type)}</div>
    <h1 class="detail-heading">${esc(p.name)}</h1><p class="detail-location">${icon('pin')} ${esc(p.neighborhood)}, ${esc(p.city)}</p></div>
    <a class="primary-button" href="/contact?property=${encodeURIComponent(p.id)}">Enquire about home ${icon('diagonal')}</a></div>
    <img class="detail-hero" src="${esc(p.image)}" alt="${esc(p.name)} exterior"/>
    <div class="detail-facts"><div><small>Price</small><strong>${money(p.price)}</strong></div><div><small>Bedrooms</small><strong>${p.beds}</strong></div>
    <div><small>Bathrooms</small><strong>${p.baths}</strong></div><div><small>Floor area</small><strong>${p.area.toLocaleString('en-IN')} sq ft</strong></div></div>
    <div class="detail-tools">${compareButton(esc(p.id))}</div><div id="explore-tools"></div>
    <section class="detail-description"><h2>About this home</h2><p>${esc(p.description)}</p>
    <a class="text-button" href="/insights?price=${p.price}">Estimate monthly payments ${icon('arrow')}</a></section>
    <section class="related"><h2>More homes to explore</h2><div class="property-grid">${properties.filter(x=>x.id!==p.id).slice(0,3).map(card).join('')}</div></section>`;
  mountExploreTools(document.querySelector('#explore-tools'), p);
  content.addEventListener('click', e => {
    const b = e.target.closest('[data-save]'); if (!b) return;
    saved.has(b.dataset.save) ? saved.delete(b.dataset.save) : saved.add(b.dataset.save);
    try { localStorage.setItem('aavaas-saved', JSON.stringify([...saved])); } catch {}
    const active = saved.has(b.dataset.save);
    b.classList.toggle('is-saved', active); b.setAttribute('aria-pressed', String(active));
  });
}
function comparePage() {
  function render() {
    const selected=getCompare().map(id=>properties.find(p=>p.id===id)).filter(Boolean);
    content.innerHTML=intro('SIDE BY SIDE','Compare homes','Review up to three homes together.') +
      `<label class="compare-picker">Add a home <select id="compare-add"><option value="">Choose a property</option>${properties.filter(p=>!selected.includes(p)).map(p=>`<option value="${esc(p.id)}">${esc(p.name)} · ${esc(p.city)}</option>`).join('')}</select></label>` +
      (selected.length ? `<div class="compare-grid">${selected.map(p=>`<article class="compare-column">
        <img src="${esc(p.image)}" alt=""/><h2><a href="/properties/${encodeURIComponent(p.id)}">${esc(p.name)}</a></h2>
        <dl><div><dt>Price</dt><dd>${money(p.price)}</dd></div><div><dt>City</dt><dd>${esc(p.city)}</dd></div>
        <div><dt>Type</dt><dd>${esc(p.type)}</dd></div><div><dt>Bedrooms</dt><dd>${p.beds}</dd></div>
        <div><dt>Bathrooms</dt><dd>${p.baths}</dd></div><div><dt>Area</dt><dd>${p.area.toLocaleString('en-IN')} sq ft</dd></div></dl>
        <button class="compare-button" data-remove-compare="${esc(p.id)}">Remove</button></article>`).join('')}</div>` :
        '<div class="empty-state">Choose a home above to start comparing.</div>');
    $('#compare-add').disabled=selected.length>=3;
    $('#compare-add').addEventListener('change',e=>{if(e.target.value) setCompare([...getCompare(),e.target.value]);});
  }
  window.addEventListener('comparechange',render);
  content.addEventListener('click',e=>{const b=e.target.closest('[data-remove-compare]'); if(b) setCompare(getCompare().filter(id=>id!==b.dataset.removeCompare));});
  render();
}
function planner() {
  const initial = Number(params.get('price')) || 4.5;
  content.innerHTML = intro('INTERACTIVE HOME PLANNER','Plan your purchase','Explore how your down payment, loan term and interest rate affect monthly costs.') + `
    <div class="planner-layout"><form class="planner-controls">
      <label>Property price <output id="price-out"></output><input name="price" type="range" min="0.25" max="20" step="0.05" value="${Math.min(20,Math.max(.25,initial))}"/></label>
      <label>Down payment <output id="down-out"></output><input name="down" type="range" min="10" max="90" value="25"/></label>
      <label>Interest rate <output id="rate-out"></output><input name="rate" type="range" min="1" max="18" step=".1" value="8.5"/></label>
      <label>Loan term <output id="term-out"></output><input name="term" type="range" min="1" max="30" value="20"/></label>
    </form><section class="planner-result" aria-label="Payment estimate">
      <div class="section-kicker"><span></span> PAYMENT ESTIMATE</div>
      <div class="emi" aria-live="polite"></div><p>Estimated monthly payment</p>
      <div class="payment-chart"><div><strong>Loan</strong></div></div>
      <div class="payment-legend"></div>
      <a class="primary-button" href="/properties">Explore matching homes ${icon('arrow')}</a>
    </section></div><section class="related"><h2>Homes near your budget</h2><div class="property-grid"></div></section>
    <p class="estimate-note">Illustrative estimate using a fixed-rate amortizing loan. Taxes, fees and insurance are excluded. Actual lender terms may vary.</p>`;
  const form = $('.planner-controls');
  function update() {
    const f = new FormData(form);
    const p = Number(f.get('price')), down = Number(f.get('down')), rate = Number(f.get('rate')), term = Number(f.get('term'));
    const principal = p * 10000000 * (1-down/100), r=rate/1200, n=term*12;
    const emi = principal*r/(1-Math.pow(1+r,-n));
    const interest = Math.max(0,emi*n-principal);
    $('#price-out').textContent = money(p); $('#down-out').textContent = down+'%';
    $('#rate-out').textContent = rate.toFixed(1)+'%'; $('#term-out').textContent = term+' years';
    $('.emi').textContent = price(emi);
    const ratio = principal/(principal+interest)*100;
    $('.payment-chart').style.background = `conic-gradient(#62b4da 0% ${ratio}%, #d67b52 ${ratio}% 100%)`;
    $('.payment-legend').innerHTML = `<div><span>Down payment</span><b>${price(p*10000000*down/100)}</b></div><div><span>Loan principal</span><b>${price(principal)}</b></div><div><span>Total interest</span><b>${price(interest)}</b></div>`;
    $('.planner-result .primary-button').href = '/properties?max=' + p;
    $('.related .property-grid').innerHTML = properties.filter(x=>x.price<=p).slice(0,3).map(card).join('') || '<div class="empty-state">No homes within this price yet.</div>';
  }
  form.addEventListener('input', update); form.addEventListener('submit', e=>e.preventDefault()); update();
  content.addEventListener('click', e => {
    const b = e.target.closest('[data-save]'); if (!b) return;
    saved.has(b.dataset.save) ? saved.delete(b.dataset.save) : saved.add(b.dataset.save);
    try { localStorage.setItem('aavaas-saved', JSON.stringify([...saved])); } catch {}
    update();
  });
}
function contact() {
  const p = properties.find(x=>x.id===params.get('property'));
  content.innerHTML = intro('GET IN TOUCH','Contact Aavaas','Tell us about the home you are looking for.') + `
    <form class="inquiry-form contact-form">
    ${p ? `<p>Enquiry about <strong>${esc(p.name)}</strong></p>` : ''}
    <label>Your name<input name="name" required minlength="2" maxlength="100" autocomplete="name"/></label>
    <label>Email address<input name="email" type="email" required maxlength="254" autocomplete="email"/></label>
    <label>Message<textarea name="message" maxlength="2000" rows="5"></textarea></label>
    <p class="form-error" role="alert" hidden></p><button class="primary-button" type="submit">Send inquiry ${icon('arrow')}</button></form>`;
  const form = $('.contact-form');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (p) data.propertyId=p.id;
    const button = form.querySelector('button'); button.disabled=true;
    try {
      const r=await fetch('/api/inquiries',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
      const result=await r.json(); if(!r.ok) throw new Error(result.error || 'Unable to send inquiry.');
      form.innerHTML='<div class="success-mark">'+icon('check',30)+'</div><h2>Inquiry received</h2><p>Your inquiry has been saved.</p><a href="/properties" class="primary-button">Explore homes</a>';
    } catch(err) { const el=form.querySelector('.form-error'); el.textContent=err.message; el.hidden=false; button.disabled=false; }
  });
}
try {
  await loadProperties();
  if (path === '/properties') browse();
  else if (path.startsWith('/properties/')) detail();
  else if (path === '/compare') comparePage();
  else if (path === '/insights') planner();
  else if (path === '/contact') contact();
  else content.innerHTML = intro('404','Page not found','The page you requested is unavailable.') + '<a href="/" class="primary-button">Back home</a>';
} catch (error) { content.innerHTML = intro('CONNECTION','Unable to load',esc(error.message)); }
