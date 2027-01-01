import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { mkdirSync } from 'node:fs';
import { z } from 'zod';
import { openDatabase } from './database.js';

const schema = z.array(z.object({
  id: z.string().regex(/^[a-z0-9-]{1,80}$/),
  name: z.string().trim().min(2).max(120),
  city: z.string().trim().min(2).max(80),
  neighborhood: z.string().trim().min(2).max(100),
  type: z.enum(['Villa', 'Independent house']),
  price: z.number().positive(),
  beds: z.number().int().positive(),
  baths: z.number().int().positive(),
  area: z.number().int().positive(),
  image: z.string().regex(/^\/images\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/),
  featured: z.boolean().default(false),
  description: z.string().trim().min(1).max(2000)
}).strict()).min(1).max(1000);
if (!process.argv[2]) {
  console.error('Usage: npm run import:properties -- path/to/properties.json');
  process.exit(1);
}
const rows = schema.parse(JSON.parse(readFileSync(process.argv[2], 'utf8')));
const dir = resolve(process.env.DATA_DIR || '.data');
mkdirSync(dir, { recursive: true, mode: 0o700 });
const db = openDatabase(resolve(dir, 'aavaas.sqlite'));
const upsert = db.prepare(`INSERT INTO properties VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET name=excluded.name, city=excluded.city,
  neighborhood=excluded.neighborhood, type=excluded.type, price=excluded.price,
  beds=excluded.beds, baths=excluded.baths, area=excluded.area, image=excluded.image,
  featured=excluded.featured, description=excluded.description`);
db.exec('BEGIN');
try {
  for (const p of rows) upsert.run(p.id,p.name,p.city,p.neighborhood,p.type,p.price,p.beds,p.baths,p.area,p.image,Number(p.featured),p.description);
  db.exec('COMMIT');
  console.log(`Imported ${rows.length} properties.`);
} catch (error) { db.exec('ROLLBACK'); throw error; }
finally { db.close(); }
