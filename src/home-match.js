import { escapeHtml, money } from './shell.js';
import { icon } from './icons.js';

export function mountHomeMatch(properties) {
  const section = document.querySelector('#home-match');
  if (!section) return;
  const form = section.querySelector('form');
  const city = form.elements.city;
  const cities = [...new Set(properties.map(p => p.city))].sort();
  for (const name of cities) city.add(new Option(name, name));
  function update() {
    const data = new FormData(form);
    const budget = Number(data.get('budget'));
    const preferredCity = data.get('city');
    const priority = data.get('priority');
    const ranked = properties.filter(p => p.price <= budget).map(p => {
      let score = 0;
      const reasons = ['Within budget'];
      if (preferredCity && p.city === preferredCity) { score += 4; reasons.push('Preferred city'); }
      if (priority === 'space') { score += p.area / 1500; reasons.push('Space priority'); }
      if (priority === 'villa' && p.type === 'Villa') { score += 3; reasons.push('Villa preference'); }
      if (priority === 'value') { score += 5 * (1 - p.price / budget); reasons.push('Lower price priority'); }
      return { p, score, reasons };
    }).sort((a,b) => b.score-a.score || a.p.price-b.p.price).slice(0,3);
    section.querySelector('.match-results').innerHTML = ranked.map(({p,reasons}, i) => `
      <a class="match-card" href="/properties/${encodeURIComponent(p.id)}">
        <div class="match-photo"><img src="${escapeHtml(p.image)}" alt="" loading="lazy"/><span>0${i+1}</span></div>
        <div class="match-card-body"><small>${escapeHtml(p.city)} · ${escapeHtml(p.type)}</small>
        <strong>${escapeHtml(p.name)}</strong><div class="match-price">${money(p.price)} ${icon('diagonal',17)}</div>
        <div class="match-reasons">${reasons.map(r=>`<span>${r}</span>`).join('')}</div></div>
      </a>`).join('') || '<p class="empty-state">No homes within this budget. Try a higher budget.</p>';
    section.querySelector('.match-status').textContent = ranked.length + ' suggested homes';
  }
  form.addEventListener('change', update);
  form.addEventListener('submit', e => { e.preventDefault(); update(); });
  update();
}
