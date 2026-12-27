const http = require('http');

function test(name, fn) {
  Promise.resolve().then(fn)
    .then(() => console.log(`✓ ${name}`))
    .catch(err => console.error(`✗ ${name}: ${err.message}`));
}

const api = (method, path, body) => new Promise((resolve, reject) => {
  const req = http.request({
    hostname: 'localhost',
    port: 5000,
    path,
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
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

test('1. Health check', async () => {
  const { status } = await api('GET', '/api/health', null);
  if (status !== 200) throw new Error(`Expected 200, got ${status}`);
});

test('2. Coding healthcheck', async () => {
  const { status, data } = await api('GET', '/api/coding/healthcheck', null);
  if (status !== 200) throw new Error(`Expected 200, got ${status}`);
  if (!data.ok) throw new Error('Health check failed');
});

test('3. List coding challenges', async () => {
  const { status, data } = await api('GET', '/api/coding/challenges', null);
  if (status !== 200) throw new Error(`Expected 200, got ${status}`);
  if (!Array.isArray(data.challenges)) throw new Error('Expected challenges array');
  console.log(`   Found ${data.challenges.length} challenges`);
});

test('4. Admin analytics (no auth - expect 401)', async () => {
  const { status } = await api('GET', '/api/admin/analytics', null);
  if (status !== 401) throw new Error(`Expected 401, got ${status}`);
});

test('5. Register user', async () => {
  const timestamp = Date.now();
  const { status, data } = await api('POST', '/api/auth/register', {
    name: `Test User ${timestamp}`,
    email: `test${timestamp}@example.com`,
    password: 'Password123!',
    provider: 'local'
  });
  if (status !== 201) throw new Error(`Expected 201, got ${status}. ${JSON.stringify(data)}`);
  if (!data.user || !data.token) throw new Error('Missing user or token in response');
  console.log(`   Registered user: ${data.user.email}`);
});

test('6. Leaderboard', async () => {
  const { status, data } = await api('GET', '/api/coding/leaderboard', null);
  if (status !== 200) throw new Error(`Expected 200, got ${status}`);
  if (!Array.isArray(data.leaders)) throw new Error('Expected leaders array');
});

setTimeout(() => process.exit(0), 5000);
