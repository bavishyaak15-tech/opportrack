import 'dotenv/config';
import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../app.js';
import { extractAnnouncement } from '../services/aiService.js';

test('health endpoint reports API liveness without claiming database connectivity', async () => {
  const response = await request(app).get('/health');
  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(typeof response.body.data.databaseConnected, 'boolean');
  assert.equal(response.body.data.databaseConnected, false);
});

test('CORS accepts the Vercel origin when CLIENT_URL has a trailing slash', async () => {
  const response = await request(app)
    .get('/health')
    .set('Origin', 'https://opportrack-ten.vercel.app');
  assert.equal(response.status, 200);
  assert.equal(response.headers['access-control-allow-origin'], 'https://opportrack-ten.vercel.app');
});

test('protected application routes reject requests without a JWT', async () => {
  const response = await request(app).get('/api/applications/my');
  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
});

test('opportunity IDs are validated before database access', async () => {
  const response = await request(app).get('/api/opportunities/not-an-object-id');
  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

test('public registration rejects invalid fields before persistence', async () => {
  const response = await request(app).post('/api/auth/register').send({
    name: 'A',
    email: 'not-an-email',
    password: 'short',
    role: 'admin',
  });
  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
  assert.ok(response.body.data.details.length > 0);
});

test('AI extraction fails closed when no Gemini key is configured', async (t) => {
  if (process.env.GEMINI_API_KEY) {
    t.skip('A Gemini key is configured; this test avoids making an external API request.');
    return;
  }
  await assert.rejects(
    extractAnnouncement('This is a sufficiently long opportunity announcement for validation.'),
    (error) => error.statusCode === 503,
  );
});

test('unknown routes return the standard 404 response', async () => {
  const response = await request(app).get('/api/no-such-route');
  assert.equal(response.status, 404);
  assert.equal(response.body.success, false);
});
