import { mkdirSync, chmodSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import express from 'express';
import { createApp } from './app.js';

const production = process.env.NODE_ENV === 'production';
const dataDir = resolve(process.env.DATA_DIR || '.data');
mkdirSync(dataDir, { recursive: true, mode: 0o700 });
const databasePath = resolve(dataDir, 'aavaas.sqlite');
const { app, db } = createApp({ databasePath, production, publicOrigin: process.env.PUBLIC_ORIGIN || '' });
chmodSync(databasePath, 0o600);
let vite;
if (production) {
  if (!existsSync('dist/index.html')) throw new Error('Run npm run build before starting in production.');
  app.use(express.static(resolve('dist'), { index: 'index.html' }));
  app.get(['/', '/properties', '/properties/:id', '/insights', '/contact', '/compare'], (_req, res) => res.sendFile(resolve('dist/index.html')));
} else {
  const { createServer } = await import('vite');
  vite = await createServer({ server: { middlewareMode: true }, appType: 'spa' });
  app.use(vite.middlewares);
}
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || (production ? '0.0.0.0' : '127.0.0.1');
const server = app.listen(port, host, () => console.log(`Aavaas is listening at http://localhost:${port}`));
let shuttingDown = false;
async function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  await new Promise(resolve => server.close(resolve));
  if (vite) await vite.close();
  db.close();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
