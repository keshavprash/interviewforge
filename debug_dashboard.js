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
      } catch (e) { resolve({ status: res.statusCode, data, error: e.message }); }
    });
  });
  req.on('error', reject);
  if (body) req.write(JSON.stringify(body));
  req.end();
});

async function debug() {
  // Register
  const reg = await api('POST', '/auth/register', {
    name: 'DashboardDebug',
    email: `dash${Date.now()}@example.com`,
    password: 'Password123!'
  });
  const token = reg.data.token;
  console.log('Registered with token:', token ? 'OK' : 'MISSING');

  // Try dashboard
  const { status, data } = await api('GET', '/dashboard', null, { Authorization: `Bearer ${token}` });
  console.log('Dashboard Status:', status);
  console.log('Dashboard Response:', JSON.stringify(data, null, 2));
}

debug().then(() => process.exit(0)).catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
