// tests/auth.test.js
const request = require('supertest');
const { createApp } = require('./helpers/createApp');
const User = require('../..//models/User');

let app;
beforeAll(() => { app = createApp(); });

describe('Auth', () => {
  test('register + login works', async () => {
    const reg = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Alice', email: 'alice@test.com', password: 'secret123' })
      .expect(201);

    expect(reg.body.token).toBeTruthy();

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'alice@test.com', password: 'secret123' })
      .expect(200);

    expect(login.body.user.email).toBe('alice@test.com');
    expect(login.body.token).toBeTruthy();

    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${login.body.token}`)
      .expect(200);

    expect(me.body.user.name).toBe('Alice');

    const user = await User.findOne({ email: 'alice@test.com' }).select('+passwordHash');
    expect(user).toBeTruthy();
    expect(user.passwordHash).toBeTruthy();
  });
});
