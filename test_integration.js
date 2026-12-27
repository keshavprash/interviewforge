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
        resolve({ status: res.statusCode, data: JSON.parse(data), headers: res.headers });
      } catch (e) { resolve({ status: res.statusCode, data }); }
    });
  });
  req.on('error', reject);
  if (body) req.write(JSON.stringify(body));
  req.end();
});

async function runTests() {
  let passed = 0, failed = 0;
  let authToken = null;
  let userId = null;
  let registeredEmail = null;
  const registeredPassword = 'Password123!';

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

  // Run tests sequentially
  await test('Auth: Register user', async () => {
    const timestamp = Date.now();
    registeredEmail = `test${timestamp}@example.com`;
    const { status, data } = await api('POST', '/auth/register', {
      name: `Test User ${timestamp}`,
      email: registeredEmail,
      password: registeredPassword,
      provider: 'local'
    });
    if (status !== 201) throw new Error(`Expected 201, got ${status}`);
    if (!data.user || !data.token) throw new Error('Missing user or token');
    authToken = data.token;
    userId = data.user._id;
  });

  await test('Auth: Login user with registered credentials', async () => {
    if (!registeredEmail) throw new Error('No registered user');
    const { status, data } = await api('POST', '/auth/login', {
      email: registeredEmail,
      password: registeredPassword
    });
    if (status !== 200) throw new Error(`Expected 200, got ${status}`);
    if (!data.token) throw new Error('Missing token');
    authToken = data.token;
  });

  await test('Interview: Create v2 interview', async () => {
    if (!authToken) throw new Error('Not authenticated');
    const { status, data } = await api('POST', '/interviews/v2', {
      type: 'technical',
      role: 'Software Engineer',
      difficulty: 'medium',
      questionCount: 3,
      customInstructions: 'Test interview'
    }, { Authorization: `Bearer ${authToken}` });
    if (status !== 201) throw new Error(`Expected 201, got ${status}. ${JSON.stringify(data)}`);
    if (!data.interview) throw new Error('Missing interview');
  });

  await test('Coding: Submit code', async () => {
    if (!authToken) throw new Error('Not authenticated');
    const { data: challenges } = await api('GET', '/coding/challenges');
    if (!challenges.challenges?.length) {
      console.log('   (No challenges available)');
      return;
    }
    const challengeId = challenges.challenges[0]._id;
    const { status, data } = await api('POST', `/coding/challenges/${challengeId}/submit`, {
      language: 'javascript',
      code: 'console.log("test");'
    }, { Authorization: `Bearer ${authToken}` });
    if (status !== 201) throw new Error(`Expected 201, got ${status}`);
  });

  await test('Dashboard: Get dashboard metrics', async () => {
    if (!authToken) throw new Error('Not authenticated');
    const { status, data } = await api('GET', '/dashboard', null, { Authorization: `Bearer ${authToken}` });
    if (status !== 200) throw new Error(`Expected 200, got ${status}`);
    if (!data.interviews) throw new Error('Missing dashboard data');
  });

  await test('Admin: Create question (no auth - expect 401)', async () => {
    const { status } = await api('POST', '/admin/questions', {
      type: 'technical',
      prompt: 'Test question',
      difficulty: 'medium'
    });
    if (status !== 401) throw new Error(`Expected 401, got ${status}`);
  });

  await test('Public: Coding challenges list', async () => {
    const { status, data } = await api('GET', '/coding/challenges');
    if (status !== 200) throw new Error(`Expected 200, got ${status}`);
    if (!Array.isArray(data.challenges)) throw new Error('Expected challenges array');
  });

  await test('Public: Leaderboard', async () => {
    const { status, data } = await api('GET', '/coding/leaderboard');
    if (status !== 200) throw new Error(`Expected 200, got ${status}`);
    if (!Array.isArray(data.leaders)) throw new Error('Expected leaders array');
  });

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
