import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { openDatabase, serializeProperty } from './database.js';
import { nearbyPlaces, cityCenters } from './neighborhood.js';

const querySchema = z.object({
  city: z.string().max(80).optional(),
  type: z.enum(['Villa', 'Independent house']).optional(),
  maxPrice: z.coerce.number().positive().max(10000).optional()
});
const inquirySchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email().max(254),
  message: z.string().trim().max(2000).default(''),
  propertyId: z.string().max(80).optional()
}).strict();

export function createApp({ databasePath = ':memory:', production = false, publicOrigin = '' } = {}) {
  const db = openDatabase(databasePath);
  const findProperty = db.prepare('SELECT * FROM properties WHERE id = ?');
  const insert = db.prepare('INSERT INTO inquiries (name, email, message, property_id) VALUES (?, ?, ?, ?)');
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet({
    contentSecurityPolicy: production ? {
      directives: {
        defaultSrc: ["'self'"], scriptSrc: ["'self'"], styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'blob:'], fontSrc: ["'self'"], connectSrc: ["'self'"],
        objectSrc: ["'none'"], frameAncestors: ["'none'"], upgradeInsecureRequests: null
      }
    } : false,
    strictTransportSecurity: production ? undefined : false
  }));
  app.use('/api', rateLimit({ windowMs: 60_000, limit: 180, standardHeaders: 'draft-8', legacyHeaders: false }));
  app.use('/api', express.json({ limit: '12kb', type: 'application/json' }));
  app.get('/api/properties', (req, res) => {
    const parsed = querySchema.safeParse(req.query);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid search filters.' });
    const { city, type, maxPrice } = parsed.data;
    const results = db.prepare(`SELECT * FROM properties
      WHERE (? = '' OR city = ? COLLATE NOCASE)
        AND (? = '' OR type = ?)
        AND (? = 0 OR price <= ?)
      ORDER BY featured DESC, rowid ASC`).all(city || '', city || '', type || '', type || '', maxPrice || 0, maxPrice || 0).map(serializeProperty);
    res.json({ properties: results });
  });
  app.get('/api/properties/:id', (req, res) => {
    const property = findProperty.get(req.params.id);
    if (!property) return res.status(404).json({ error: 'Property not found.' });
    res.json({ property: serializeProperty(property) });
  });
  app.get('/api/properties/:id/neighborhood', rateLimit({ windowMs: 60000, limit: 12 }), async (req, res) => {
    const property = findProperty.get(req.params.id);
    if (!property) return res.status(404).json({ error: 'Property not found.' });
    if (!cityCenters[property.city]) return res.status(404).json({ error: 'No city coordinates available.' });
    try { res.json(await nearbyPlaces(property.city)); }
    catch { res.status(503).json({ error: 'Map service is temporarily unavailable.' }); }
  });
  app.post('/api/inquiries',
    rateLimit({ windowMs: 15 * 60_000, limit: 10, standardHeaders: 'draft-8', legacyHeaders: false }),
    (req, res) => {
      if (!req.is('application/json')) return res.status(415).json({ error: 'JSON required.' });
      const origin = req.get('origin');
      const expectedOrigin = publicOrigin || `${req.protocol}://${req.get('host')}`;
      if (req.get('sec-fetch-site') === 'cross-site' || (origin && origin !== expectedOrigin)) {
        return res.status(403).json({ error: 'Request origin rejected.' });
      }
      const parsed = inquirySchema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ error: 'Please enter a valid name and email.' });
      const { name, email, message, propertyId } = parsed.data;
      if (propertyId && !findProperty.get(propertyId)) {
        return res.status(400).json({ error: 'Property not found.' });
      }
      insert.run(name, email, message, propertyId || null);
      res.status(201).json({ success: true });
    });
  app.use('/api', (_req, res) => res.status(404).json({ error: 'Endpoint not found.' }));
  app.use((err, _req, res, next) => {
    if (res.headersSent) return next(err);
    if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Request too large.' });
    if (err instanceof SyntaxError) return res.status(400).json({ error: 'Invalid JSON.' });
    console.error('Request failed:', err.message);
    res.status(500).json({ error: 'An unexpected error occurred.' });
  });
  return { app, db };
}
