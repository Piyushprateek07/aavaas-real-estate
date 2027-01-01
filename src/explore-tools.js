import { cityCenters } from '../shared/city-centers.js';
import { escapeHtml as esc } from './shell.js';

const rad=Math.PI/180;
function solarPosition(date, hour, lat, lon) {
  const d=new Date(date+'T12:00:00Z');
  const day=Math.floor((d-Date.UTC(d.getUTCFullYear(),0,0))/86400000);
  const gamma=2*Math.PI/365*(day-1+(hour-12)/24);
  const eq=229.18*(.000075+.001868*Math.cos(gamma)-.032077*Math.sin(gamma)-.014615*Math.cos(2*gamma)-.040849*Math.sin(2*gamma));
  const dec=.006918-.399912*Math.cos(gamma)+.070257*Math.sin(gamma)-.006758*Math.cos(2*gamma)+.000907*Math.sin(2*gamma)-.002697*Math.cos(3*gamma)+.00148*Math.sin(3*gamma);
  const angle=(hour*60+eq+4*lon-330-720)/4*rad, phi=lat*rad;
  const altitude=Math.asin(Math.sin(phi)*Math.sin(dec)+Math.cos(phi)*Math.cos(dec)*Math.cos(angle))/rad;
  const azimuth=(Math.atan2(Math.sin(angle),Math.cos(angle)*Math.sin(phi)-Math.tan(dec)*Math.cos(phi))/rad+180+360)%360;
  return {altitude,azimuth};
}
export function mountExploreTools(target, property) {
  if(!target) return;
  const center=cityCenters[property.city];
  target.innerHTML=`<section class="explore-tool sunlight-tool">
    <div class="section-kicker"><span></span> LIGHT STUDY</div><h2>Sunlight simulator</h2>
    <p>Explore how the sun moves across a hypothetical building throughout the day.</p>
    ${center ? `<div class="sun-layout"><div class="sun-visual"><svg class="sun-diagram" viewBox="0 0 320 270" role="img" aria-label="Illustrative overhead sun and shadow diagram"></svg></div>
    <div class="sun-controls"><label>Date <input type="date" name="sun-date"/></label>
    <label>Time in India <output class="sun-time"></output><input type="range" name="sun-hour" min="5" max="20" step=".25" value="10"/></label>
    <label>Assumed front direction <output class="sun-bearing"></output><input type="range" name="sun-bearing" min="0" max="359" value="180"/></label>
    <div class="sun-readout" role="status"></div></div></div>
    <p class="tool-note">Approximate solar position for ${esc(property.city)}. The diagram assumes a 3 m building on level ground. Actual orientation, terrain and surrounding buildings are unverified.</p>` : '<p>City coordinates are unavailable for this listing.</p>'}
    </section>
    <section class="explore-tool neighborhood-tool">
    <div class="section-kicker"><span></span> LOCAL CONTEXT</div><h2>Neighborhood lens</h2>
    <p>Explore mapped schools, hospitals, cafés and transit around the approximate city center.</p>
    <button class="primary-button" type="button" data-load-nearby>Load nearby places</button>
    <div class="nearby-content" aria-live="polite"></div>
    <p class="tool-note">Places are from OpenStreetMap. Distances are straight-line estimates from the city center, not the property address.</p>
    </section>`;
  if(center) {
    const date=target.querySelector('[name=sun-date]'), hour=target.querySelector('[name=sun-hour]'), bearing=target.querySelector('[name=sun-bearing]');
    date.value=new Date(Date.now()+330*60000).toISOString().slice(0,10);
    function draw() {
      if(!date.value) return;
      const h=Number(hour.value), b=Number(bearing.value);
      const {altitude,azimuth}=solarPosition(date.value,h,...center);
      const minutes=Math.round(h*60);
      target.querySelector('.sun-time').textContent=String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');
      const dirs=['N','NE','E','SE','S','SW','W','NW'];
      target.querySelector('.sun-bearing').textContent=dirs[Math.round(b/45)%8]+' · '+b+'°';
      const lit=altitude>0, a=azimuth*rad;
      const length=lit ? 3/Math.tan(Math.max(1,altitude)*rad) : 0;
      const dx=-Math.sin(a)*Math.min(65,length*11), dy=Math.cos(a)*Math.min(65,length*11);
      const sx=160+Math.sin(a)*88, sy=132-Math.cos(a)*88;
      const svg=target.querySelector('.sun-diagram');
      svg.innerHTML=`<defs><pattern id="sun-grid" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" stroke="#d9c8ac" stroke-width=".7"/></pattern></defs>
        <rect width="320" height="270" rx="16" fill="url(#sun-grid)"/>
        <circle cx="160" cy="132" r="88" fill="none" stroke="#bcaa8e" stroke-dasharray="4 5"/>
        <g fill="#695746" font-size="12" text-anchor="middle" font-family="sans-serif"><text x="160" y="30">N</text><text x="160" y="246">S</text><text x="55" y="136">W</text><text x="265" y="136">E</text></g>
        ${lit ? `<path d="M136 112 L184 112 L184 152 L136 152 Z M136 112 L${136+dx} ${112+dy} L${184+dx} ${112+dy} L${184+dx} ${152+dy} L184 152 Z" fill="#91765a" opacity=".38"/>
          <circle cx="${sx}" cy="${sy}" r="11" fill="#d39536" stroke="#fff0c4" stroke-width="3"/>` : ''}
        <g transform="rotate(${b} 160 132)"><rect x="136" y="112" width="48" height="40" rx="4" fill="#c5a27d" stroke="#71563c" stroke-width="2"/>
        <path d="M151 152h18" stroke="#fff8e9" stroke-width="4"/><path d="M160 158v10m-5-5 5 5 5-5" fill="none" stroke="#71563c" stroke-width="2"/></g>`;
      target.querySelector('.sun-readout').textContent=lit ? `Sun altitude ${altitude.toFixed(1)}° · Azimuth ${azimuth.toFixed(0)}° · Shadow ${length.toFixed(1)} m` : 'Sun below the horizon · No direct sunlight';
    }
    [date,hour,bearing].forEach(el=>el.addEventListener('input',draw)); draw();
  }
  const button=target.querySelector('[data-load-nearby]'), panel=target.querySelector('.nearby-content');
  button.addEventListener('click',async()=>{
    button.disabled=true; panel.textContent='Loading mapped places…';
    try {
      const response=await fetch('/api/properties/'+encodeURIComponent(property.id)+'/neighborhood');
      const data=await response.json();
      if(!response.ok) throw new Error('Map service unavailable');
      const categories=['all','school','hospital','cafe','transit'];
      const labels={all:'All places',school:'Schools',hospital:'Hospitals',cafe:'Cafés',transit:'Transit'};
      panel.innerHTML=`<div class="nearby-filters">${categories.map(c=>`<button type="button" data-category="${c}" aria-pressed="${c==='all'}">${labels[c]}</button>`).join('')}</div>
        <div class="nearby-layout"><svg class="nearby-map" viewBox="0 0 300 260" role="img" aria-label="Schematic map of places relative to city center"></svg><div class="nearby-list"></div></div>
        <p class="tool-note">© <a href="https://www.openstreetmap.org/" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a> · Schematic view</p>`;
      function drawPlaces(category) {
        const places=data.places.filter(p=>category==='all'||p.category===category).slice(0,12);
        panel.querySelectorAll('[data-category]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===category)));
        const [lat,lon]=data.center;
        const colors={school:'#a16b37',hospital:'#b44e45',cafe:'#7c7540',transit:'#53747e'};
        panel.querySelector('.nearby-map').innerHTML=`<rect width="300" height="260" rx="14" fill="#eee3cf"/>
          ${[40,80,120].map(r=>`<ellipse cx="150" cy="130" rx="${r}" ry="${r*.9}" fill="none" stroke="#c7b69b" stroke-dasharray="4 4"/>`).join('')}
          <text x="150" y="16" text-anchor="middle" fill="#695746" font-size="12">N</text>
          ${places.map(p=>{const x=150+(p.lon-lon)*111.32*Math.cos(lat*rad)*36,y=130-(p.lat-lat)*111.32*36*.9;
            return `<circle cx="${x}" cy="${y}" r="5" fill="${colors[p.category]}"><title>${esc(p.name)}</title></circle>`;}).join('')}
          <circle cx="150" cy="130" r="7" fill="#342c26" stroke="#fff8e9" stroke-width="2"/>`;
        panel.querySelector('.nearby-list').innerHTML=places.map(p=>`<a href="https://www.openstreetmap.org/node/${Number(p.id)}" target="_blank" rel="noopener noreferrer"><strong>${esc(p.name)}</strong><small>${labels[p.category]} · ${p.distance.toFixed(1)} km</small></a>`).join('') || '<p>No named places found in this category.</p>';
      }
      panel.querySelectorAll('[data-category]').forEach(b=>b.addEventListener('click',()=>drawPlaces(b.dataset.category)));
      drawPlaces('all'); button.hidden=true;
    } catch {
      const categories=[['Schools','schools'],['Hospitals','hospitals'],['Cafés','cafes'],['Transit','public transit']];
      panel.innerHTML=`<p>Live place data is temporarily unavailable. Open a city search to explore these categories.</p>
        <div class="nearby-filters">${categories.map(([label,query])=>`<a class="map-search-link" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query+' in '+property.city)}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`).join('')}</div>
        ${center ? `<a class="map-search-link" href="https://www.openstreetmap.org/#map=13/${center[0]}/${center[1]}" target="_blank" rel="noopener noreferrer">Open city map ↗</a>` : ''}`;
    } finally { button.disabled=false; button.textContent='Retry nearby places'; }
  });
}
