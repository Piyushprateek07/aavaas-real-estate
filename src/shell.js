import { icon, brandMark } from './icons.js';
export const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
export const money = n => '₹' + Number(n).toLocaleString('en-IN', {maximumFractionDigits:2}) + ' Cr';
export function header(path = '/') {
  const links = [['/','Home'],['/properties','Properties'],['/insights','Home planner'],['/compare','Compare']];
  return `<header class="site-header"><div class="header-inner wrap">
    <a class="brand" href="/" aria-label="Aavaas home">${brandMark}<span>Aavaas</span></a>
    <nav class="desktop-nav" aria-label="Main navigation">${links.map(([url,label]) => `<a ${path === url ? 'class="nav-active" aria-current="page"' : ''} href="${url}">${label}</a>`).join('')}</nav>
    <div class="header-actions"><a class="icon-button" href="/properties?saved=1" aria-label="Saved homes">${icon('heart',22)}</a>
    <a class="contact-button" href="/contact">Contact us ${icon('diagonal',17)}</a>
    <button class="icon-button mobile-menu" type="button" aria-label="Open navigation" aria-expanded="false">${icon('menu',22)}</button></div>
    </div><nav class="mobile-nav" aria-label="Mobile navigation" hidden>
    ${[...links,['/contact','Contact us']].map(([url,label])=>`<a href="${url}">${label}</a>`).join('')}</nav></header>`;
}
export function setupMenu() {
  document.querySelector('.mobile-menu')?.addEventListener('click', e => {
    const nav = document.querySelector('.mobile-nav');
    nav.hidden = !nav.hidden;
    e.currentTarget.setAttribute('aria-expanded', String(!nav.hidden));
  });
}
export function footer() {
  return `<footer class="site-footer"><div class="wrap"><a class="brand" href="/">${brandMark}<span>Aavaas</span></a><span>India home collection · Demo listings</span><a href="/contact">Contact us</a></div></footer>`;
}
