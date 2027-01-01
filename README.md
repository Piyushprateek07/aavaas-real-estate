# Aavaas

A responsive Indian real estate discovery website with a Three.js glass-card spotlight, GSAP ScrollTrigger transitions, a SQLite-backed property search API, saved homes and an inquiry form.

## Run locally

Use Node.js 22.13 or newer.

```sh
npm install
npm run dev
```

Open http://localhost:3000. Frontend changes reload automatically. Restart the server after changing backend files.

```sh
npm test
npm run build
npm start
```

The production server serves the built frontend and API together. Set `PORT` and `HOST` to override the listening address. Set `PUBLIC_ORIGIN` to the exact public origin, such as `https://homes.example.com`, when deploying behind a reverse proxy. Terminate TLS at the proxy and configure the proxy and host allowlist for your deployment. `DATA_DIR` controls the SQLite storage directory and defaults to `.data`.

## Design

The palette uses cream `#f8f4eb`, warm brown `#342c26` and terracotta `#b96340`. Playfair Display and Manrope are self-hosted. The spacing scale is 8, 16, 24, 32 and 48 pixels. The hero uses a 124-pixel desktop headline with responsive sizing. The core body and label sizes are 30 and 26 pixels, with smaller utility text for navigation, controls and metadata.

## Functionality and security

- Search by city, property type and budget. Browse details and save homes in browser local storage.
- Submit inquiries to a SQLite database using parameterized statements and validated JSON.
- Helmet security headers, a production content security policy, request size limits, rate limiting, origin checks and server-side validation protect the API.
- The 3D preview falls back to an image when WebGL is unavailable. Reduced-motion preferences are respected.

Listings, prices, addresses and descriptions are fictional demonstration data. The photos are illustrative and do not establish availability or represent the listed addresses. The initial catalog is seeded from `server/catalog.js` once. Subsequent changes are stored in SQLite. Inquiries are stored locally, with no email delivery or administrative dashboard. Protect and back up the database, define a retention policy, and add authenticated administration before using real customer data. Rate limits use in-memory storage and should be shared across instances in a multi-instance deployment.

## Imagery

Images are sourced from Pexels. Some are architectural visualizations. Source pages are listed below.

- [Modern luxury villa](https://www.pexels.com/photo/modern-luxury-villa-with-lush-greenery-outdoors-31737842/) by Sharath G
- [Villa in Arpora, Goa](https://www.pexels.com/photo/luxurious-villa-with-pool-in-arpora-goa-35808145/) by Lost Traveller
- [House in Kottayam](https://www.pexels.com/photo/large-country-style-house-with-balcony-under-blue-sky-20445164/) by NJ socialmedia
- [Modern architectural design](https://www.pexels.com/photo/modern-architectural-design-of-a-house-13041118/) by Bilal Mansuri
- [Modern house](https://www.pexels.com/photo/modern-house-9892601/) by Bilal Mansuri
- [Wooden house in Ajodhya](https://www.pexels.com/photo/modern-wooden-house-with-lush-garden-in-ajodhya-37129015/) by Rahul Bhagat
- [Courtyard in Prayagraj](https://www.pexels.com/photo/a-place-called-home-28220198/) by Sanjeev Singh
- [Home in Pinjore](https://www.pexels.com/photo/modern-architectural-home-with-greenery-38816767/) by TrustStone
- [Waterfront house in Kerala](https://www.pexels.com/photo/traditional-waterfront-house-in-kerala-india-35977911/) by Ritesh Mitha

Fonts are from Google Fonts.

## Manage properties

The `properties` table is created and seeded automatically on first startup. The API reads current database records on each request. The `inquiries` table stores submissions in the same database.

To add or update listings, place images in `public/images` and create a JSON array using this format.

```json
[
  {
    "id": "pune-residence",
    "name": "Pune Residence",
    "city": "Pune",
    "neighborhood": "Koregaon Park",
    "type": "Villa",
    "price": 4.2,
    "beds": 4,
    "baths": 3,
    "area": 3200,
    "image": "/images/india-31737842.jpg",
    "featured": false,
    "description": "A spacious contemporary villa."
  }
]
```

Run `npm run import:properties -- listings.json`. Matching IDs are updated. Prices are in crore rupees and areas in square feet. Rebuild the frontend before serving new images in production.

Additional illustrative photos are from Pexels [Calangute](https://www.pexels.com/photo/traditional-goan-house-with-palm-trees-india-31499206/), [Alappuzha](https://www.pexels.com/photo/traditional-kerala-house-in-lush-surroundings-39917503/), [Kochi](https://www.pexels.com/photo/traditional-kerala-house-with-red-tiled-roof-33075377/), [Kerala tiled architecture](https://www.pexels.com/photo/traditional-kerala-architecture-with-tiled-roof-33425724/), [wooden windows](https://www.pexels.com/photo/traditional-kerala-house-with-wooden-windows-29120121/) and [Ernakulam](https://www.pexels.com/photo/traditional-architecture-in-ernakulam-india-32520265/).

## Pages

- `/` — architectural homepage and interactive spotlight
- `/properties` — searchable collection and saved homes
- `/properties/:id` — individual property details
- `/insights` — interactive payment planner with budget-matched homes
- `/contact` — inquiry form, optionally linked to a property

The visual direction is inspired by [Vertex by Phenomenon Labs](https://dribbble.com/shots/27357269-Real-Estate-Website-Design-Vertex). The layout and branding are original to Aavaas.

## Personal Home Match

The homepage ranks database listings using your budget, preferred city and priority. Budget is a hard limit. City and lifestyle preferences influence ranking, with lower prices breaking ties. Suggestions link to the property detail pages.

## Comparison and exploration tools

- Compare up to three homes using the Compare buttons and the `/compare` page. Selections are saved in browser storage.
- Property detail pages include a sunlight simulator with date, time and assumed frontage controls. Solar positions are approximate, based on city coordinates and a hypothetical 3 m building.
- Neighborhood Lens queries public Overpass services for named OpenStreetMap places within 3 km of the city center. It caches successful responses for an hour. When services are unavailable, category links open city searches in Google Maps and the OpenStreetMap city map. These are city-center explorations, since demo listings lack surveyed coordinates. Production deployments should provision a reliable map data provider and add verified property coordinates.
