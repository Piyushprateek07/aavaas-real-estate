import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { icon, brandMark } from './icons.js';
import { header, setupMenu } from './shell.js';
import { mountHomeMatch } from './home-match.js';
import { compareButton } from './compare.js';

gsap.registerPlugin(ScrollTrigger);
const app = document.querySelector('#app');
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = price => `₹${price.toFixed(1)} Cr`;
const contours = Array.from({ length: 19 }, (_, i) => {
  const d = i * 15;
  return `<path d="M ${520 + d} -120 C ${400 + d} 40, ${820 + d} 52, ${720 + d} 210 S ${950 + d} 380, ${1140 + d} 280 S ${1420 + d} 140, 1670 ${260 + d}"/>`;
}).join('');
app.innerHTML = `
  <div class="landing" id="top">
    <div class="sky-day" aria-hidden="true"></div>
    <svg class="contours" viewBox="0 0 1600 600" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${contours}</svg>
    ${header()}
    <main>
      <section class="hero wrap" aria-labelledby="hero-title">
        <div class="hero-grid">
          <div class="hero-copy">
            <div class="eyebrow"><span class="eyebrow-line"></span> THE INDIA HOME COLLECTION</div>
            <h1 id="hero-title">Spaces for<br/><em>living well.</em></h1>
            <p>Discover distinctive homes across India.</p>
          </div>
          <div class="hero-stage">
            <div class="glass-card">
              <div class="card-image">
                <img class="hero-fallback" src="/images/india-31737842.jpg" alt="Contemporary villa surrounded by tropical greenery" fetchpriority="high"/>
                <div class="image-shade" aria-hidden="true"></div>
                <div class="spotlight-tag"><span></span> PROPERTY SPOTLIGHT</div>
              </div>
              <div class="glass-caption">
                <div><div class="spotlight-name">The Garden House</div><div class="spotlight-location">Bengaluru · Villa</div></div>
                <button class="spotlight-open icon-button" type="button" aria-label="View featured property">${icon('diagonal', 22)}</button>
              </div>
            </div>
            <div class="stage-controls">
              <div class="slide-progress" aria-label="Choose spotlight property"></div>
              <div class="slide-nav">
                <span class="slide-number">01 / 04</span>
                <button class="small-icon" type="button" data-prev aria-label="Previous spotlight property">${icon('left', 18)}</button>
                <button class="small-icon" type="button" data-next aria-label="Next spotlight property">${icon('right', 18)}</button>
              </div>
            </div>
          </div>
        </div>
        <form class="search-panel" id="search-form">
          <div class="search-field">
            <span class="field-icon">${icon('pin', 24)}</span>
            <label for="city"><span>Location</span><select id="city" name="city"><option value="">All locations</option></select></label>
            <span class="select-chevron">${icon('down', 16)}</span>
          </div>
          <div class="search-field">
            <span class="field-icon">${icon('home', 24)}</span>
            <label for="type"><span>Property type</span><select id="type" name="type"><option value="">All property types</option><option>Villa</option><option>Independent house</option></select></label>
            <span class="select-chevron">${icon('down', 16)}</span>
          </div>
          <div class="search-field">
            <span class="field-icon">${icon('wallet', 24)}</span>
            <label for="budget"><span>Budget</span><select id="budget" name="maxPrice"><option value="">Any budget</option><option value="2">Up to ₹2 Cr</option><option value="3">Up to ₹3 Cr</option><option value="5">Up to ₹5 Cr</option><option value="10">Up to ₹10 Cr</option></select></label>
            <span class="select-chevron">${icon('down', 16)}</span>
          </div>
          <button class="primary-button search-button" type="submit">${icon('search', 21)} Search homes</button>
        </form>
      </section>
    </main>
  </div>
  <section class="match-section section-pad" id="home-match" aria-labelledby="match-title">
    <div class="wrap">
      <div class="match-heading"><div><div class="section-kicker"><span></span> PERSONAL HOME MATCH</div>
        <h2 id="match-title">A home for your life.</h2></div>
        <p>Set your preferences and discover a shortlist drawn from the collection.</p></div>
      <div class="match-layout">
        <form class="match-form">
          <label>Preferred city<select name="city"><option value="">Anywhere in India</option></select></label>
          <label>Maximum budget<select name="budget"><option value="3">₹3 Cr</option><option value="5" selected>₹5 Cr</option><option value="10">₹10 Cr</option></select></label>
          <label>What matters most?<select name="priority"><option value="space">More space</option><option value="value">Lower price</option><option value="villa">Villa living</option></select></label>
          <p class="match-note">Matches update as you change your preferences. City is a preference and budget is a limit.</p>
        </form>
        <div><div class="match-status" role="status"></div><div class="match-results"></div></div>
      </div>
    </div>
  </section>
  <section class="collection section-pad" id="collection" aria-labelledby="collection-title">
    <div class="wrap">
      <div class="section-heading">
        <div><div class="section-kicker"><span></span> THE COLLECTION</div><h2 id="collection-title">Featured homes</h2></div>
        <button class="text-button" id="view-all" type="button">View all homes ${icon('arrow', 20)}</button>
      </div>
      <p class="results-status" role="status" hidden></p>
      <div class="property-grid" id="property-grid"></div>
    </div>
  </section>
  <section class="locations section-pad" id="locations" aria-labelledby="locations-title">
    <div class="wrap">
      <div class="section-kicker"><span></span> EXPLORE BY CITY</div>
      <h2 id="locations-title">Find your city</h2>
      <div class="city-list"></div>
    </div>
  </section>
  <section class="approach section-pad" id="approach" aria-labelledby="approach-title">
    <div class="wrap approach-inner">
      <div><div class="section-kicker"><span></span> OUR APPROACH</div><h2 id="approach-title">A considered collection.</h2>
      <p>Aavaas brings together distinctive homes and a personal approach to finding your next place.</p>
      <a class="primary-button" href="/insights">Plan your home budget ${icon('diagonal', 19)}</a></div>
      <div class="approach-art" aria-hidden="true">${brandMark}</div>
    </div>
  </section>
  <footer class="site-footer"><div class="wrap"><a class="brand" href="#top">${brandMark}<span>Aavaas</span></a><span>India home collection · Demo listings</span><a href="#top">Back to top ↑</a></div></footer>
  <dialog id="modal" aria-labelledby="modal-title"><div class="modal-content"></div></dialog>
`;

let properties = [];
let spotlightIndex = 0;
let mode = 'featured';
let activeResults = [];
let glass;
let saved = new Set();
try { saved = new Set(JSON.parse(localStorage.getItem('aavaas-saved') || '[]')); } catch { /* Storage may be unavailable. */ }
const $ = selector => document.querySelector(selector);
const modal = $('#modal');
const modalContent = $('.modal-content');
const featured = () => properties.filter(p => p.featured).slice(0, 4);
const spotlight = () => featured()[spotlightIndex];
function updateSpotlight() {
  const p = spotlight();
  if (!p) return;
  $('.hero-fallback').src = p.image;
  $('.hero-fallback').alt = `${p.name}, a ${p.type.toLowerCase()} in ${p.city}`;
  $('.spotlight-name').textContent = p.name;
  $('.spotlight-location').textContent = `${p.city} · ${p.type}`;
  $('.slide-number').textContent = `${String(spotlightIndex + 1).padStart(2, '0')} / ${String(featured().length).padStart(2, '0')}`;
  $('.slide-progress').innerHTML = featured().map((item, i) => `<button type="button" class="progress-segment ${i === spotlightIndex ? 'current' : ''}" data-slide="${i}" aria-label="Show ${escapeHtml(item.name)}" aria-pressed="${i === spotlightIndex}"></button>`).join('');
  glass?.setImage(p.image);
}
function updateSaved() {
  const count = $('.saved-count');
  if (!count) return;
  count.textContent = saved.size;
  count.hidden = saved.size === 0;
  $('.saved-toggle').classList.toggle('is-saved', saved.size > 0);
}
function toggleSaved(id) {
  if (saved.has(id)) saved.delete(id); else saved.add(id);
  try { localStorage.setItem('aavaas-saved', JSON.stringify([...saved])); } catch { /* Storage is optional. */ }
  updateSaved();
  renderCards();
}
function cardMarkup(p) {
  const isSaved = saved.has(p.id);
  return `<article class="property-card">
    <div class="property-image">
      <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)} exterior" loading="lazy"/>
      <span class="type-tag">${escapeHtml(p.type)}</span>
      <button class="save-home icon-button ${isSaved ? 'is-saved' : ''}" type="button" data-save="${escapeHtml(p.id)}" aria-label="${isSaved ? 'Remove from' : 'Add to'} saved homes" aria-pressed="${isSaved}">${icon('heart', 20)}</button>
    </div>
    <div class="property-info">
      <div class="property-location">${icon('pin', 15)} ${escapeHtml(p.neighborhood)}, ${escapeHtml(p.city)}</div>
      <button class="property-title" type="button" data-property="${escapeHtml(p.id)}">${escapeHtml(p.name)} ${icon('diagonal', 19)}</button>
      <div class="property-meta"><span>${icon('bed', 17)} ${p.beds} beds</span><span>${icon('area', 17)} ${p.area.toLocaleString('en-IN')} sq ft</span></div>
      <div class="property-price">${money(p.price)}</div>
      ${compareButton(escapeHtml(p.id))}
    </div>
  </article>`;
}
function renderCards() {
  const list = mode === 'featured' ? properties.filter(p => p.featured) : mode === 'saved' ? properties.filter(p => saved.has(p.id)) : activeResults;
  $('#property-grid').innerHTML = list.length ? list.map(cardMarkup).join('') : '<div class="empty-state">No homes to show here yet. Explore the collection to find your place.</div>';
  const titles = { featured: 'Featured homes', all: 'All homes', saved: 'Saved homes', search: 'Search results' };
  $('#collection-title').textContent = titles[mode];
  $('#view-all').innerHTML = mode === 'all' ? `Featured homes ${icon('arrow', 20)}` : `View all homes ${icon('arrow', 20)}`;
  const status = $('.results-status');
  status.hidden = mode === 'featured';
  status.textContent = `${list.length} ${list.length === 1 ? 'home' : 'homes'} ${mode === 'saved' ? 'saved' : 'found'}`;
}
function goToCollection() { $('#collection').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' }); }
async function searchHomes() {
  const button = $('.search-button');
  button.disabled = true;
  const params = new URLSearchParams(new FormData($('#search-form')));
  for (const [key, value] of [...params]) if (!value) params.delete(key);
  try {
    const response = await fetch(`/api/properties?${params}`);
    if (!response.ok) throw new Error('Search failed. Please try again.');
    activeResults = (await response.json()).properties;
    mode = 'search'; renderCards(); goToCollection();
    button.classList.add('success');
    setTimeout(() => button.classList.remove('success'), 900);
  } catch (error) {
    showMessage(error.message);
  } finally { button.disabled = false; }
}
function openModal(content) {
  modalContent.innerHTML = `<button class="modal-close icon-button" type="button" aria-label="Close dialog">${icon('close', 21)}</button>${content}`;
  if (!modal.open) modal.showModal();
}
function showMessage(message) {
  openModal(`<h2 id="modal-title">Something went wrong</h2><p>${escapeHtml(message)}</p><button class="primary-button" type="button" data-close>Close</button>`);
}
function showProperty(id) {
  const p = properties.find(item => item.id === id);
  if (!p) return;
  openModal(`<img class="modal-property-image" src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)} exterior"/>
    <div class="section-kicker"><span></span> ${escapeHtml(p.type)}</div>
    <h2 id="modal-title">${escapeHtml(p.name)}</h2>
    <div class="modal-location">${icon('pin', 17)} ${escapeHtml(p.neighborhood)}, ${escapeHtml(p.city)}</div>
    <p>${escapeHtml(p.description)}</p>
    <div class="modal-facts">${p.beds} beds · ${p.baths} baths · ${p.area.toLocaleString('en-IN')} sq ft</div>
    <a class="detail-link" href="/properties/${encodeURIComponent(p.id)}">Open full property page →</a>
    <div class="modal-bottom"><strong>${money(p.price)}</strong><button class="primary-button" type="button" data-inquire="${escapeHtml(p.id)}">Enquire ${icon('diagonal', 18)}</button></div>`);
}
function showInquiry(id = '') {
  const p = properties.find(item => item.id === id);
  openModal(`<div class="section-kicker"><span></span> GET IN TOUCH</div><h2 id="modal-title">${p ? 'Enquire about this home' : 'Contact Aavaas'}</h2>
    <p>${p ? escapeHtml(p.name) : 'Tell us what you are looking for and our team can follow up.'}</p>
    <form class="inquiry-form" data-property-id="${escapeHtml(id)}">
      <label>Your name<input name="name" required minlength="2" maxlength="100" autocomplete="name" placeholder="Full name"/></label>
      <label>Email address<input name="email" type="email" required maxlength="254" autocomplete="email" placeholder="you@example.com"/></label>
      <label>Message <textarea name="message" maxlength="2000" rows="3" placeholder="How can we help?"></textarea></label>
      <p class="form-error" role="alert" hidden></p>
      <button class="primary-button" type="submit">Send inquiry ${icon('arrow', 18)}</button>
    </form>`);
}

$('#search-form').addEventListener('submit', event => { event.preventDefault(); searchHomes(); });
document.addEventListener('submit', async event => {
  if (!event.target.matches('.inquiry-form')) return;
  event.preventDefault();
  const form = event.target;
  const button = form.querySelector('button[type=submit]');
  const error = form.querySelector('.form-error');
  const data = Object.fromEntries(new FormData(form));
  if (form.dataset.propertyId) data.propertyId = form.dataset.propertyId;
  button.disabled = true; error.hidden = true;
  try {
    const response = await fetch('/api/inquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || 'Unable to send your inquiry. Please try again.');
    openModal(`<div class="success-mark">${icon('check', 30)}</div><h2 id="modal-title">Inquiry received</h2><p>Your inquiry has been saved. Thank you for contacting Aavaas.</p><button class="primary-button success" type="button" data-close>Done ${icon('check', 18)}</button>`);
  } catch (e) { error.textContent = e.message; error.hidden = false; button.disabled = false; }
});
document.addEventListener('click', event => {
  const button = event.target.closest('button, a');
  if (!button) return;
  if (button.tagName === 'BUTTON') {
    button.classList.add('is-confirmed');
    setTimeout(() => button.classList.remove('is-confirmed'), 500);
  }
  if (button.matches('[data-close], .modal-close')) { modal.close(); return; }
  if (button.matches('[data-contact]')) showInquiry();
  if (button.matches('[data-inquire]')) showInquiry(button.dataset.inquire);
  if (button.matches('[data-property]')) showProperty(button.dataset.property);
  if (button.matches('.spotlight-open') && spotlight()) showProperty(spotlight().id);
  if (button.matches('[data-save]')) toggleSaved(button.dataset.save);
  if (button.matches('.saved-toggle')) { mode = 'saved'; renderCards(); goToCollection(); }
  if (button.matches('#view-all') && mode === 'featured') { location.href = '/properties'; return; }
  if (button.matches('#view-all')) { mode = mode === 'all' ? 'featured' : 'all'; activeResults = properties; renderCards(); }
  if (button.matches('[data-prev], [data-next], [data-slide]') && featured().length) {
    const length = featured().length;
    spotlightIndex = button.hasAttribute('data-slide') ? Number(button.dataset.slide) : (spotlightIndex + (button.hasAttribute('data-next') ? 1 : -1) + length) % length;
    updateSpotlight();
  }
  if (button.matches('[data-city]')) { $('#city').value = button.dataset.city; $('#type').value = ''; $('#budget').value = ''; searchHomes(); }

});
modal.addEventListener('click', event => { if (event.target === modal) modal.close(); });
updateSaved();
setupMenu();
async function init() {
  try {
    const response = await fetch('/api/properties');
    if (!response.ok) throw new Error('The property collection could not be loaded.');
    properties = (await response.json()).properties;
    const cities = [...new Set(properties.map(p => p.city))].sort();
    $('#city').insertAdjacentHTML('beforeend', cities.map(city => `<option value="${escapeHtml(city)}">${escapeHtml(city)}</option>`).join(''));
    $('.city-list').innerHTML = cities.map(city => `<button class="city-chip" type="button" data-city="${escapeHtml(city)}">${icon('pin', 17)} ${escapeHtml(city)} ${icon('diagonal', 15)}</button>`).join('');
    renderCards(); updateSpotlight();
    mountHomeMatch(properties);
    try {
      const { createGlassCard } = await import('./glass.js');
      glass = createGlassCard($('.hero-stage'), $('.card-image'));
      glass.setImage(spotlight().image);
    } catch (error) { console.warn('3D preview unavailable, using image fallback.', error); }
  } catch (error) {
    $('#property-grid').innerHTML = `<div class="empty-state">${escapeHtml(error.message)} Refresh to try again.</div>`;
  }
}
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  gsap.to('.sky-day', { opacity: 0.85, ease: 'none', scrollTrigger: { trigger: '.landing', start: 'top top', end: 'bottom top', scrub: 0.8 } });
  gsap.to('.contours', { y: 90, opacity: 0.12, ease: 'none', scrollTrigger: { trigger: '.landing', start: 'top top', end: 'bottom top', scrub: 0.8 } });
}
init();
