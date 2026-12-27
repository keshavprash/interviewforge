const http = require('http');

const api = (method, path, body, headers = {}) => new Promise((resolve, reject) => {
  const req = http.request({
    hostname: 'localhost',
    port: 5000,
    path: `/api${path}`,
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
  }, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      try {
        resolve({ status: res.statusCode, data: JSON.parse(data) });
      } catch (e) { resolve({ status: res.statusCode, data }); }
    });
  });
  req.on('error', reject);
  if (body) req.write(JSON.stringify(body));
  req.end();
});

async function runTests() {
  let passed = 0, failed = 0;
  const test = async (name, fn) => {
    try {
      await fn();
      console.log(`✓ ${name}`);
      passed++;
    } catch (err) {
      console.error(`✗ ${name}: ${err.message}`);
      failed++;
    }
  };

  let userToken = null;
  let challengeSlug = null;
  let challengeId = null;
  let submissionId = null;

  // Setup
  await test('Setup: Register user', async () => {
    const { status, data } = await api('POST', '/auth/register', {
      name: `Coding Test ${Date.now()}`,
      email: `coding${Date.now()}@example.com`,
      password: 'Password123!'
    });
    if (status !== 201) throw new Error(`Expected 201, got ${status}`);
    userToken = data.token;
  });

  // Get challenges
  await test('Coding: List challenges', async () => {
    const { status, data } = await api('GET', '/coding/challenges', null, { Authorization: `Bearer ${userToken}` });
    if (status !== 200) throw new Error(`Expected 200, got ${status}`);
    if (!Array.isArray(data.challenges)) throw new Error('Missing challenges array');
    if (data.challenges.length > 0) {
      challengeSlug = data.challenges[0].slug;
      challengeId = data.challenges[0]._id;
    }
  });

  // Get challenge details
  if (challengeSlug) {
    await test('Coding: Get challenge details', async () => {
      const { status, data } = await api('GET', `/coding/challenges/${challengeSlug}`, null, { Authorization: `Bearer ${userToken}` });
      if (status !== 200) throw new Error(`Expected 200, got ${status}. ${JSON.stringify(data)}`);
      if (!data.challenge) throw new Error('Missing challenge');
      if (!data.challenge.testCases) throw new Error('Missing test cases');
    });

    // Submit solution
    await test('Coding: Submit solution', async () => {
      const { status, data } = await api('POST', `/coding/challenges/${challengeId}/submit`, {
        language: 'javascript',
        code: 'function solution(nums, target) { return [0, 1]; }'
      }, { Authorization: `Bearer ${userToken}` });
      if (status !== 201 && status !== 200) throw new Error(`Expected 200/201, got ${status}. ${JSON.stringify(data)}`);
      if (data.submission) submissionId = data.submission._id;
    });

    // Note: Get submission and stats endpoints don't exist yet
  }

  // Check Judge0 health
  await test('Coding: Check Judge0 health', async () => {
    const { status, data } = await api('GET', '/coding/healthcheck', null, { Authorization: `Bearer ${userToken}` });
    if (status !== 200) throw new Error(`Expected 200, got ${status}`);
    if (typeof data.judge0 === 'undefined') throw new Error('Missing judge0 status');
  });

  // Get leaderboard
  await test('Coding: Get leaderboard', async () => {
    const { status, data } = await api('GET', '/coding/leaderboard', null, { Authorization: `Bearer ${userToken}` });
    if (status !== 200) throw new Error(`Expected 200, got ${status}`);
    if (!Array.isArray(data.leaders)) throw new Error('Missing leaders array');
  });

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
