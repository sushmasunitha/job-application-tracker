const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const JobApplication = require('../src/models/JobApplication');

// Use TEST_MONGODB_URI to run against an existing MongoDB (e.g. a local instance);
// otherwise an in-memory MongoDB is downloaded and started automatically.
let mongod;

const valid = {
  company: 'Acme Corp',
  position: 'Frontend Developer',
  location: 'Remote',
  status: 'applied',
  appliedDate: '2026-12-01',
};

beforeAll(async () => {
  if (process.env.TEST_MONGODB_URI) {
    await mongoose.connect(process.env.TEST_MONGODB_URI);
  } else {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
  }
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

afterEach(async () => {
  await JobApplication.deleteMany({});
});

describe('POST /api/applications', () => {
  it('creates an application with defaults', async () => {
    const res = await request(app)
      .post('/api/applications')
      .send({ company: 'Acme', position: 'Dev' });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ company: 'Acme', position: 'Dev', status: 'applied' });
    expect(await JobApplication.countDocuments()).toBe(1);
  });

  it('rejects missing required fields with per-field details', async () => {
    const res = await request(app).post('/api/applications').send({});
    expect(res.status).toBe(400);
    expect(res.body.details).toHaveProperty('company');
    expect(res.body.details).toHaveProperty('position');
  });

  it('rejects an invalid status', async () => {
    const res = await request(app).post('/api/applications').send({ ...valid, status: 'ghosted' });
    expect(res.status).toBe(400);
    expect(res.body.details).toHaveProperty('status');
  });

  it('rejects an invalid job URL but accepts a valid one', async () => {
    const bad = await request(app).post('/api/applications').send({ ...valid, jobUrl: 'not a url' });
    expect(bad.status).toBe(400);
    expect(bad.body.details).toHaveProperty('jobUrl');
    const good = await request(app)
      .post('/api/applications')
      .send({ ...valid, jobUrl: 'https://example.com/jobs/1' });
    expect(good.status).toBe(201);
  });

  it('rejects an invalid date', async () => {
    const res = await request(app)
      .post('/api/applications')
      .send({ ...valid, appliedDate: 'not-a-date' });
    expect(res.status).toBe(400);
  });

  it('ignores non-whitelisted fields such as _id', async () => {
    const id = new mongoose.Types.ObjectId().toString();
    const res = await request(app).post('/api/applications').send({ ...valid, _id: id });
    expect(res.status).toBe(201);
    expect(res.body._id).not.toBe(id);
  });

  it('returns 400 for malformed JSON', async () => {
    const res = await request(app)
      .post('/api/applications')
      .set('Content-Type', 'application/json')
      .send('{"company": ');
    expect(res.status).toBe(400);
  });
});

describe('GET /api/applications', () => {
  beforeEach(async () => {
    await JobApplication.create([
      { ...valid, company: 'Alpha', position: 'Backend Engineer', appliedDate: '2026-11-01' },
      { ...valid, company: 'Beta', position: 'Designer', status: 'interview', appliedDate: '2026-12-01' },
      { ...valid, company: 'Gamma', position: 'Data Analyst', status: 'rejected', appliedDate: '2026-11-15' },
    ]);
  });

  it('lists newest applied first by default', async () => {
    const res = await request(app).get('/api/applications');
    expect(res.status).toBe(200);
    expect(res.body.map((a) => a.company)).toEqual(['Beta', 'Gamma', 'Alpha']);
  });

  it('filters by status', async () => {
    const res = await request(app).get('/api/applications?status=interview');
    expect(res.body).toHaveLength(1);
    expect(res.body[0].company).toBe('Beta');
  });

  it('searches company or position, case-insensitively and safely', async () => {
    const byPosition = await request(app).get('/api/applications?search=engineer');
    expect(byPosition.body.map((a) => a.company)).toEqual(['Alpha']);
    const byCompany = await request(app).get('/api/applications?search=GAMMA');
    expect(byCompany.body).toHaveLength(1);
    const weird = await request(app).get('/api/applications?search=' + encodeURIComponent('(['));
    expect(weird.status).toBe(200);
  });

  it('sorts by company', async () => {
    const res = await request(app).get('/api/applications?sort=company');
    expect(res.body.map((a) => a.company)).toEqual(['Alpha', 'Beta', 'Gamma']);
  });
});

describe('GET/PUT/DELETE /api/applications/:id', () => {
  it('gets, updates and deletes one application', async () => {
    const created = (await request(app).post('/api/applications').send(valid)).body;

    const got = await request(app).get(`/api/applications/${created._id}`);
    expect(got.status).toBe(200);

    const updated = await request(app)
      .put(`/api/applications/${created._id}`)
      .send({ status: 'offer' });
    expect(updated.status).toBe(200);
    expect(updated.body.status).toBe('offer');

    const bad = await request(app)
      .put(`/api/applications/${created._id}`)
      .send({ status: 'nope' });
    expect(bad.status).toBe(400);

    const cleared = await request(app)
      .put(`/api/applications/${created._id}`)
      .send({ followUpDate: '' });
    expect(cleared.status).toBe(200);
    expect(cleared.body.followUpDate).toBeNull();

    const del = await request(app).delete(`/api/applications/${created._id}`);
    expect(del.status).toBe(204);
    expect(await JobApplication.countDocuments()).toBe(0);
  });

  it('returns 404 for an unknown id and 400 for a malformed id', async () => {
    const missing = new mongoose.Types.ObjectId().toString();
    expect((await request(app).get(`/api/applications/${missing}`)).status).toBe(404);
    expect((await request(app).put(`/api/applications/${missing}`).send({ status: 'offer' })).status).toBe(404);
    expect((await request(app).delete(`/api/applications/${missing}`)).status).toBe(404);
    expect((await request(app).get('/api/applications/123')).status).toBe(400);
  });
});

describe('GET /api/applications/stats', () => {
  it('counts by status, response rate and due follow-ups', async () => {
    await JobApplication.create([
      { ...valid, status: 'wishlist' },
      { ...valid, status: 'applied', followUpDate: '2000-01-01' }, // follow-up overdue
      { ...valid, status: 'applied', followUpDate: '2999-01-01' }, // in the future
      { ...valid, status: 'interview' },
      { ...valid, status: 'rejected', followUpDate: '2000-01-01' }, // closed -> not counted
    ]);
    const res = await request(app).get('/api/applications/stats');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      total: 5,
      wishlist: 1,
      applied: 2,
      interview: 1,
      offer: 0,
      rejected: 1,
      followUpsDue: 1,
      responseRate: 50, // 2 responses of 4 submitted
    });
  });

  it('returns zeros when empty', async () => {
    const res = await request(app).get('/api/applications/stats');
    expect(res.body.total).toBe(0);
    expect(res.body.responseRate).toBe(0);
  });
});

describe('unknown routes', () => {
  it('returns 404 JSON', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('message');
  });
});
