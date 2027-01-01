export const properties = [
  { id: 'garden-house', name: 'The Garden House', city: 'Bengaluru', neighborhood: 'Whitefield', type: 'Villa', price: 4.8, beds: 4, baths: 4, area: 4200, image: '/images/india-31737842.jpg', featured: true, description: 'A light-filled contemporary villa framed by tropical greenery, with generous living spaces and a private garden.' },
  { id: 'goa-villa', name: 'Arpora Courtyard Villa', city: 'Goa', neighborhood: 'Arpora', type: 'Villa', price: 5.6, beds: 4, baths: 4, area: 3900, image: '/images/india-35808145.jpg', featured: true, description: 'A tranquil villa with a private pool, shaded verandas and a generous garden setting.' },
  { id: 'malabar-retreat', name: 'Malabar Retreat', city: 'Kottayam', neighborhood: 'Kumarakom', type: 'Independent house', price: 2.4, beds: 4, baths: 3, area: 3100, image: '/images/india-20445164.jpg', featured: true, description: 'An inviting two-storey home with traditional proportions, balconies and a peaceful residential setting.' },
  { id: 'courtyard-residence', name: 'Courtyard Residence', city: 'Jaipur', neighborhood: 'Civil Lines', type: 'Villa', price: 3.6, beds: 4, baths: 4, area: 3600, image: '/images/india-13041118.jpg', featured: true, description: 'A contemporary residence with clean architectural lines, an open courtyard and leafy outdoor spaces.' },
  { id: 'urban-terrace', name: 'Urban Terrace', city: 'Mumbai', neighborhood: 'Bandra West', type: 'Independent house', price: 8.2, beds: 3, baths: 3, area: 2800, image: '/images/india-9892601.jpg', featured: true, description: 'A distinctive urban home with a sculptural facade, rooftop planting and thoughtfully arranged terraces.' },
  { id: 'woodland-home', name: 'Woodland Home', city: 'Ajodhya', neighborhood: 'Forest Road', type: 'Villa', price: 1.9, beds: 3, baths: 3, area: 2400, image: '/images/india-37129015.jpg', featured: true, description: 'A warm timber home nestled in lush greenery, ideal for a quieter pace of life.' },
  { id: 'heritage-courtyard', name: 'Heritage Courtyard', city: 'Prayagraj', neighborhood: 'Civil Lines', type: 'Independent house', price: 2.8, beds: 3, baths: 3, area: 2600, image: '/images/india-28220198.jpg', featured: false, description: 'A welcoming courtyard home with mature trees and a blend of traditional character and modern living.' },
  { id: 'palm-residence', name: 'Palm Residence', city: 'Pinjore', neighborhood: 'Garden Enclave', type: 'Villa', price: 3.2, beds: 4, baths: 4, area: 3400, image: '/images/india-38816767.jpg', featured: false, description: 'A contemporary home surrounded by greenery, with an airy facade and outdoor space.' },
  { id: 'river-house', name: 'River House', city: 'Kochi', neighborhood: 'Waterfront', type: 'Independent house', price: 2.1, beds: 3, baths: 2, area: 2300, image: '/images/india-35977911.jpg', featured: false, description: 'A characterful waterfront residence with a traditional red roof and serene views.' }
];

const additions = [
  ['calangute-home','Calangute Heritage Home','Goa','Calangute',3.1,3,3,2700,31499206,'A traditional Goan home with a tropical garden and distinctive heritage facade.'],
  ['kerala-garden','Kerala Garden House','Alappuzha','Garden District',2.2,3,3,2500,39917503,'A traditional tiled-roof home set amid lush garden greenery.'],
  ['kochi-courtyard','Kochi Courtyard','Kochi','Fort Kochi',3.4,4,3,3200,33075377,'A characterful Kerala residence with a red tiled roof and tropical surroundings.'],
  ['tile-roof-residence','Tile Roof Residence','Thrissur','Heritage Quarter',2.7,3,2,2300,33425724,'A traditional residence with a timber roof and whitewashed facade.'],
  ['wooden-veranda','Wooden Veranda House','Ernakulam','Old Town',3.8,4,3,3500,29120121,'A heritage-inspired house with wooden windows and a sloping tiled roof.'],
  ['green-courtyard','Green Courtyard Home','Ernakulam','Garden Road',2.9,3,3,2800,32520265,'A rustic home surrounded by mature tropical greenery.']
];
for (const [id,name,city,neighborhood,price,beds,baths,area,photo,description] of additions) {
  properties.push({ id,name,city,neighborhood,price,beds,baths,area,image:'/images/india-' + photo + '.jpg',description,type:'Independent house',featured:false });
}
