// Approximate city centers. Listings do not contain surveyed coordinates.
import { cityCenters } from '../shared/city-centers.js';
export { cityCenters };
const cache = new Map();
export async function nearbyPlaces(city) {
  const center = cityCenters[city];
  if (!center) return null;
  const cached = cache.get(city);
  if (cached && Date.now()-cached.time < 3600000) return cached.data;
  const [lat,lon] = center;
  const query = `[out:json][timeout:12];(node["amenity"~"^(school|hospital|cafe|bus_station)$"](around:3000,${lat},${lon});node["railway"="station"](around:3000,${lat},${lon}););out body 250;`;
  let json;
  for (const endpoint of ['https://overpass.kumi.systems/api/interpreter', 'https://overpass-api.de/api/interpreter']) {
    try {
      const response = await fetch(endpoint, {
        method:'POST', body:new URLSearchParams({data:query}), signal:AbortSignal.timeout(8000)
      });
      if (!response.ok) continue;
      const result = await response.json();
      if (Array.isArray(result.elements)) { json = result; break; }
    } catch { /* Try the alternate public endpoint. */ }
  }
  if (!json) throw new Error('Map service unavailable');
  const places = (json.elements || []).filter(e=>e.tags?.name && Number.isFinite(e.lat) && Number.isFinite(e.lon))
    .map(e=>({ id:e.id, name:String(e.tags.name).slice(0,120), lat:e.lat, lon:e.lon,
      category:e.tags.railway === 'station' || e.tags.amenity === 'bus_station' ? 'transit' : e.tags.amenity }))
    .filter(e=>['school','hospital','cafe','transit'].includes(e.category))
    .map(e=>({...e, distance: distanceKm(lat,lon,e.lat,e.lon)}))
    .sort((a,b)=>a.distance-b.distance).slice(0,80);
  const data = { center, places, approximate:true };
  cache.set(city,{time:Date.now(),data});
  return data;
}
function distanceKm(a,b,c,d) {
  const rad = Math.PI/180, x=(d-b)*rad*Math.cos((a+c)*rad/2), y=(c-a)*rad;
  return Math.sqrt(x*x+y*y)*6371;
}
