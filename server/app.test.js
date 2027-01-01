import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from './app.js';

test('catalog filters and secure inquiry validation', async () => {
  const { app, db } = createApp();
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const catalog = await fetch(base + '/api/properties?city=Bengaluru');
    assert.equal((await catalog.json()).properties.length, 1);
    assert.equal((await fetch(base + '/api/properties?maxPrice=-1')).status, 400);
    const post = (body, headers = {}) => fetch(base + '/api/inquiries', {
      method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body)
    });
    assert.equal((await post({ name: 'Asha Rao', email: 'asha@example.com', propertyId: 'garden-house' })).status, 201);
    assert.equal((await post({ name: 'A', email: 'bad' })).status, 400);
    assert.equal((await post({ name: 'Asha Rao', email: 'asha@example.com' }, { origin: 'https://evil.example' })).status, 403);
    assert.equal((await post({ name: 'Asha Rao', email: 'asha@example.com', propertyId: 'missing' })).status, 400);
    assert.equal(db.prepare('SELECT count(*) AS count FROM inquiries').get().count, 1);
  } finally {
    await new Promise(resolve => server.close(resolve));
    db.close();
  }
});
