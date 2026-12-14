require('dotenv').config();
const assert = require('node:assert/strict');
const http = require('node:http');
const mongoose = require('mongoose');
const app = require('../server');
const connectDB = require('../config/db');
const User = require('../models/User');
const Roadmap = require('../models/Roadmap');
const Topic = require('../models/Topic');
const UserProgress = require('../models/UserProgress');
const PreparationSession = require('../models/PreparationSession');
const ReadinessHistory = require('../models/ReadinessHistory');

const request = async (baseUrl, path, { method = 'GET', body, token } = {}) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  return { status: res.status, data };
};

const runTests = async () => {
  await connectDB();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  const testEmailA = `verify_a_${Date.now()}@placify.test`;
  const testEmailB = `verify_b_${Date.now()}@placify.test`;
  let userAId = null;
  let userBId = null;

  try {
    // 1. Health check
    const health = await request(baseUrl, '/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.data.status, 'ok');

    // 2. Protected route rejects unauthenticated access
    const unauth = await request(baseUrl, '/api/auth/me');
    assert.equal(unauth.status, 401);

    // 3. Register User A & User B
    const regA = await request(baseUrl, '/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Test Candidate A',
        email: testEmailA,
        password: 'Password123!',
        college: 'IIT Demo',
        graduationYear: 2027,
      },
    });
    assert.equal(regA.status, 201);
    assert.ok(regA.data.token);
    assert.equal(regA.data.user.password, undefined);
    const tokenA = regA.data.token;
    userAId = regA.data.user._id;

    const regB = await request(baseUrl, '/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Test Candidate B',
        email: testEmailB,
        password: 'Password123!',
      },
    });
    assert.equal(regB.status, 201);
    const tokenB = regB.data.token;
    userBId = regB.data.user._id;

    // 4. Login verification
    const loginA = await request(baseUrl, '/api/auth/login', {
      method: 'POST',
      body: { email: testEmailA, password: 'Password123!' },
    });
    assert.equal(loginA.status, 200);
    assert.ok(loginA.data.token);

    // 5. Profile get & update
    const profileGet = await request(baseUrl, '/api/users/profile', { token: tokenA });
    assert.equal(profileGet.status, 200);
    assert.equal(profileGet.data.user.email, testEmailA);

    const profilePut = await request(baseUrl, '/api/users/profile', {
      method: 'PUT',
      token: tokenA,
      body: { college: 'NIT Warangal', dailyAvailableHours: 3 },
    });
    assert.equal(profilePut.status, 200);
    assert.equal(profilePut.data.user.college, 'NIT Warangal');

    // 6. Generate personalized roadmap
    const genRes = await request(baseUrl, '/api/roadmaps/generate', {
      method: 'POST',
      token: tokenA,
      body: {
        company: 'Google',
        role: 'SDE-1',
        skillLevel: 'Intermediate',
        durationDays: 60,
        dailyHours: 3,
        dsaProficiency: 30,
        coreSubjects: { dbms: 75, os: 55, cn: 50 },
        oopProficiency: 60,
        markOnboardingComplete: true,
      },
    });
    assert.equal(genRes.status, 201);
    const roadmapId = genRes.data.data.roadmap._id;
    const topics = genRes.data.data.topics;
    assert.ok(topics.length >= 12);

    // 7. Cross-user authorization check (User B cannot access User A's roadmap)
    const forbiddenRoadmap = await request(baseUrl, `/api/roadmaps/${roadmapId}`, { token: tokenB });
    assert.equal(forbiddenRoadmap.status, 403);

    // 8. Progress update + Readiness recalculation
    const progressListRes = await request(baseUrl, '/api/progress', { token: tokenA });
    assert.equal(progressListRes.status, 200);
    assert.equal(progressListRes.data.data.length, topics.length);

    const firstProgress = progressListRes.data.data[0];
    const updateProg = await request(baseUrl, `/api/progress/${firstProgress._id}`, {
      method: 'PUT',
      token: tokenA,
      body: { status: 'completed', proficiency: 85, problemsSolved: 6, notes: 'Mastered sliding window.' },
    });
    assert.equal(updateProg.status, 200);
    assert.equal(updateProg.data.data.status, 'completed');
    assert.ok(updateProg.data.readiness.overallScore >= 0);

    // 9. Preparation session logging
    const sessRes = await request(baseUrl, '/api/sessions', {
      method: 'POST',
      token: tokenA,
      body: {
        topicId: topics[1]._id,
        durationMinutes: 90,
        problemsSolved: 4,
        difficultyMix: { easy: 1, medium: 2, hard: 1 },
        notes: 'Solved stack problems',
        focusRating: 5,
      },
    });
    assert.equal(sessRes.status, 201);
    assert.equal(sessRes.data.data.durationMinutes, 90);

    // 10. Readiness & Analytics endpoints
    const [readinessRes, historyRes, dashRes, perfRes, analyticsReadinessRes] = await Promise.all([
      request(baseUrl, '/api/readiness', { token: tokenA }),
      request(baseUrl, '/api/readiness/history', { token: tokenA }),
      request(baseUrl, '/api/analytics/dashboard', { token: tokenA }),
      request(baseUrl, '/api/analytics/performance', { token: tokenA }),
      request(baseUrl, '/api/analytics/readiness', { token: tokenA }),
    ]);

    assert.equal(readinessRes.status, 200);
    assert.ok(readinessRes.data.data.recommendations.length > 0);
    assert.equal(historyRes.status, 200);
    assert.ok(historyRes.data.data.length >= 1);
    assert.equal(dashRes.status, 200);
    assert.equal(dashRes.data.data.stats.completedTopics, 1);
    assert.equal(perfRes.status, 200);
    assert.ok(perfRes.data.data.weeklyHours.length === 6);
    assert.equal(analyticsReadinessRes.status, 200);

    console.log('ALL E2E API TESTS PASSED! Readiness score:', readinessRes.data.data.overallScore);
  } finally {
    // Clean up test user records so DB remains clean
    const ids = [userAId, userBId].filter(Boolean);
    if (ids.length) {
      await Promise.all([
        User.deleteMany({ _id: { $in: ids } }),
        Roadmap.deleteMany({ user: { $in: ids } }),
        Topic.deleteMany({ user: { $in: ids } }),
        UserProgress.deleteMany({ user: { $in: ids } }),
        PreparationSession.deleteMany({ user: { $in: ids } }),
        ReadinessHistory.deleteMany({ user: { $in: ids } }),
      ]);
    }
    server.close();
    await mongoose.disconnect();
  }
};

runTests().catch((err) => {
  console.error('E2E TEST FAILED:', err);
  process.exit(1);
});
