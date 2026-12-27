const http = require('http');
const fs = require('fs');
const path = require('path');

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

const uploadFile = (path, file, headers = {}) => new Promise((resolve, reject) => {
  const fileBuffer = fs.readFileSync(file);
  const boundary = '----FormBoundary' + Date.now();
  const body = Buffer.concat([
    Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="resume"; filename="${file.split('/').pop()}"\r\nContent-Type: application/pdf\r\n\r\n`),
    fileBuffer,
    Buffer.from(`\r\n--${boundary}--\r\n`)
  ]);

  const req = http.request({
    hostname: 'localhost',
    port: 5000,
    path: `/api${path}`,
    method: 'POST',
    headers: {
      'Content-Type': `multipart/form-data; boundary=${boundary}`,
      'Content-Length': body.length,
      ...headers
    },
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
  req.write(body);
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
  let resumeId = null;

  // Setup
  await test('Setup: Register user', async () => {
    const { status, data } = await api('POST', '/auth/register', {
      name: `Resume Test ${Date.now()}`,
      email: `resume${Date.now()}@example.com`,
      password: 'Password123!'
    });
    if (status !== 201) throw new Error(`Expected 201, got ${status}`);
    userToken = data.token;
  });

  // Create sample PDF for testing (minimal valid PDF)
  const samplePdfPath = 'sample_resume.pdf';
  if (!fs.existsSync(samplePdfPath)) {
    const minimalPdf = Buffer.from([
      0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a,
      0x34, 0x20, 0x30, 0x20, 0x6f, 0x62, 0x6a, 0x0a,
      0x3c, 0x3c, 0x2f, 0x54, 0x79, 0x70, 0x65, 0x20, 0x2f, 0x43, 0x61, 0x74, 0x61, 0x6c, 0x6f, 0x67,
      0x2f, 0x50, 0x61, 0x67, 0x65, 0x73, 0x20, 0x33, 0x20, 0x30, 0x20, 0x52, 0x3e, 0x3e, 0x0a, 0x65,
      0x6e, 0x64, 0x6f, 0x62, 0x6a, 0x0a, 0x78, 0x72, 0x65, 0x66, 0x0a, 0x30, 0x20, 0x35, 0x0a,
      0x30, 0x30, 0x30, 0x30, 0x30, 0x30, 0x30, 0x30, 0x30, 0x20, 0x36, 0x35, 0x35, 0x33, 0x35, 0x20,
      0x66, 0x0a, 0x74, 0x72, 0x61, 0x69, 0x6c, 0x65, 0x72, 0x0a, 0x3c, 0x3c, 0x2f, 0x53, 0x69, 0x7a,
      0x65, 0x20, 0x35, 0x3e, 0x3e, 0x0a, 0x73, 0x74, 0x61, 0x72, 0x74, 0x78, 0x72, 0x65, 0x66, 0x0a,
      0x34, 0x35, 0x0a, 0x25, 0x25, 0x45, 0x4f, 0x46
    ]);
    fs.writeFileSync(samplePdfPath, minimalPdf);
  }

  // Upload resume
  await test('Resume: Upload PDF', async () => {
    const { status, data } = await uploadFile('/resumes', samplePdfPath, { Authorization: `Bearer ${userToken}` });
    if (status !== 201) throw new Error(`Expected 201, got ${status}. ${JSON.stringify(data)}`);
    if (!data.resume?._id) throw new Error('Missing resume ID');
    resumeId = data.resume._id;
  });

  // Get resume
  await test('Resume: Get resume details', async () => {
    const { status, data } = await api('GET', `/resumes/${resumeId}`, null, { Authorization: `Bearer ${userToken}` });
    if (status !== 200) throw new Error(`Expected 200, got ${status}`);
    if (!data.resume) throw new Error('Missing resume');
  });

  // List resumes
  await test('Resume: List user resumes', async () => {
    const { status, data } = await api('GET', '/resumes', null, { Authorization: `Bearer ${userToken}` });
    if (status !== 200) throw new Error(`Expected 200, got ${status}`);
    if (!Array.isArray(data.resumes)) throw new Error('Missing resumes array');
    if (!data.resumes.find(r => r._id === resumeId)) throw new Error('Resume not in list');
  });

  // Download resume file
  await test('Resume: Download resume file', async () => {
    const { status } = await api('GET', `/resumes/${resumeId}/file`, null, { Authorization: `Bearer ${userToken}` });
    if (status !== 200) throw new Error(`Expected 200, got ${status}`);
  });

  // Cleanup
  if (fs.existsSync(samplePdfPath)) fs.unlinkSync(samplePdfPath);

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
