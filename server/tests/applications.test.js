const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const Application = require('../src/models/Application');

let mongo;
beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});
afterEach(async () => { await mongoose.connection.db.dropDatabase(); });
afterAll(async () => { await mongoose.disconnect(); await mongo.stop(); });

const sample = { company: 'Frigga Cloud', role: 'Software Developer Intern' };

describe('Applications API', () => {
  test('creates an application', async () => {
    const res = await request(app).post('/api/applications').send(sample);
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('Applied');
  });

  test('rejects missing company', async () => {
    const res = await request(app).post('/api/applications').send({ role: 'Dev' });
    expect(res.status).toBe(400);
    expect(res.body.errors[0].field).toBe('company');
  });

  test('rejects invalid status and url', async () => {
    const res = await request(app).post('/api/applications').send({ ...sample, status: 'Nope', link: 'bad' });
    expect(res.status).toBe(400);
  });

  test('lists with search and status filter', async () => {
    await request(app).post('/api/applications').send(sample);
    await request(app).post('/api/applications').send({ company: 'Acme', role: 'QA', status: 'Offer' });
    const bySearch = await request(app).get('/api/applications?search=frigga');
    expect(bySearch.body.items).toHaveLength(1);
    expect(bySearch.body).toMatchObject({ page: 1, limit: 5, total: 1, totalPages: 1 });
    const byStatus = await request(app).get('/api/applications?status=Offer');
    expect(byStatus.body.items[0].company).toBe('Acme');
  });

  test('paginates filtered results and normalizes invalid pagination values', async () => {
    await Application.insertMany(
      ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo', 'Foxtrot'].map((company, index) => ({
        company,
        role: 'Developer',
        appliedDate: new Date(`2024-01-0${index + 1}`)
      }))
    );

    const page = await request(app).get('/api/applications?sort=company&page=2&limit=2');
    expect(page.body.items.map((item) => item.company)).toEqual(['Charlie', 'Delta']);
    expect(page.body).toMatchObject({ page: 2, limit: 2, total: 6, totalPages: 3 });

    const normalized = await request(app).get('/api/applications?page=0&limit=100');
    expect(normalized.body).toMatchObject({ page: 1, limit: 50, total: 6, totalPages: 1 });
  });

  test('updates and deletes', async () => {
    const { body } = await request(app).post('/api/applications').send(sample);
    const upd = await request(app).put(`/api/applications/${body._id}`).send({ status: 'Interview' });
    expect(upd.body.status).toBe('Interview');
    const del = await request(app).delete(`/api/applications/${body._id}`);
    expect(del.status).toBe(200);
    const again = await request(app).get(`/api/applications/${body._id}`);
    expect(again.status).toBe(404);
  });

  test('invalid id returns 400', async () => {
    const res = await request(app).get('/api/applications/123');
    expect(res.status).toBe(400);
  });

  test('stats counts by status', async () => {
    await request(app).post('/api/applications').send(sample);
    await request(app).post('/api/applications').send({ ...sample, status: 'Offer' });
    const res = await request(app).get('/api/applications/stats');
    expect(res.body).toMatchObject({ Applied: 1, Offer: 1, total: 2 });
  });
});
