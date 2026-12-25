const request = require('supertest');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = 'test-gizli-anahtar';

const app = require('../src/app');

describe('Poliklinik Randevu API Testleri', () => {
  test('1) GET /api/health -> 200 ve durum: ok donmeli', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ durum: 'ok' });
  });

  test('2) Olmayan endpoint -> 404 donmeli', async () => {
    const res = await request(app).get('/api/olmayan-adres');
    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty('mesaj');
  });

  test('3) Tokensiz GET /api/randevular -> 401 donmeli', async () => {
    const res = await request(app).get('/api/randevular');
    expect(res.statusCode).toBe(401);
  });

  test('4) Gecersiz token ile GET /api/randevular -> 401 donmeli', async () => {
    const res = await request(app)
      .get('/api/randevular')
      .set('Authorization', 'Bearer gecersiz-token');
    expect(res.statusCode).toBe(401);
  });

  test('5) Hasta rolu ile POST /api/poliklinikler -> 403 donmeli', async () => {
    const hastaToken = jwt.sign(
      { id: 1, email: 'hasta@ornek.com', rol: 'hasta' },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    const res = await request(app)
      .post('/api/poliklinikler')
      .set('Authorization', `Bearer ${hastaToken}`)
      .send({ ad: 'Kardiyoloji' });
    expect(res.statusCode).toBe(403);
  });

  test('6) Eksik/hatali veri ile POST /api/auth/register -> 400 donmeli', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ad: 'Ali', email: 'gecersiz-mail', sifre: '123' });
    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('hatalar');
  });
});
