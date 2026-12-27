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
  let interviewId = null;
  let questionId = null;

  // Setup
  await test('Setup: Register user', async () => {
    const { status, data } = await api('POST', '/auth/register', {
      name: `Interview Test ${Date.now()}`,
      email: `interview${Date.now()}@example.com`,
      password: 'Password123!'
    });
    if (status !== 201) throw new Error(`Expected 201, got ${status}`);
    userToken = data.token;
  });

  // Start interview
  await test('Interview: Start v2 interview', async () => {
    const { status, data } = await api('POST', '/interviews/v2', {
      type: 'technical',
      role: 'Software Engineer',
      difficulty: 'medium',
      questionCount: 2,
      timeLimitSeconds: 1800,
      customInstructions: 'Test interview'
    }, { Authorization: `Bearer ${userToken}` });
    if (status !== 201) throw new Error(`Expected 201, got ${status}. ${JSON.stringify(data)}`);
    if (!data.interview?._id) throw new Error('Missing interview ID');
    interviewId = data.interview._id;
  });

  // Get session info
  await test('Interview: Get session snapshot', async () => {
    const { status, data } = await api('GET', `/interviews/v2/${interviewId}/session`, null, { Authorization: `Bearer ${userToken}` });
    if (status !== 200) throw new Error(`Expected 200, got ${status}. ${JSON.stringify(data)}`);
    if (!data) throw new Error('Missing session data');
  });

  // Get next question
  await test('Interview: Get next question', async () => {
    const { status, data } = await api('GET', `/interviews/v2/${interviewId}/next`, null, { Authorization: `Bearer ${userToken}` });
    if (status !== 200) throw new Error(`Expected 200, got ${status}. ${JSON.stringify(data)}`);
    if (!data.nextQuestion?._id) throw new Error('Missing nextQuestion ID');
    questionId = data.nextQuestion._id;
  });

  // Submit answer
  await test('Interview: Submit answer', async () => {
    const { status, data } = await api('POST', `/interviews/v2/${interviewId}/answer`, {
      questionId,
      answer: 'I would approach this by first understanding the requirements and then breaking down the problem into manageable components. For example, in system design, I would consider scalability, reliability, and maintainability.',
      transcript: 'This is a transcript of my answer',
      responseDurationSeconds: 120
    }, { Authorization: `Bearer ${userToken}` });
    if (status !== 200) throw new Error(`Expected 200, got ${status}. ${JSON.stringify(data)}`);
    if (!data.question) throw new Error('Missing question in response');
  });

  // Get another question
  let secondQuestionId = null;
  await test('Interview: Get second question', async () => {
    const { status, data } = await api('GET', `/interviews/v2/${interviewId}/next`, null, { Authorization: `Bearer ${userToken}` });
    if (status !== 200) throw new Error(`Expected 200, got ${status}. ${JSON.stringify(data)}`);
    if (!data.nextQuestion?._id) throw new Error('Missing nextQuestion ID');
    secondQuestionId = data.nextQuestion._id;
  });

  // Submit second answer
  await test('Interview: Submit second answer', async () => {
    const { status, data } = await api('POST', `/interviews/v2/${interviewId}/answer`, {
      questionId: secondQuestionId,
      answer: 'This is my answer to the second question. I would use caching to improve performance and implement retry logic for fault tolerance.',
      transcript: 'Transcript of second answer',
      responseDurationSeconds: 90
    }, { Authorization: `Bearer ${userToken}` });
    if (status !== 200) throw new Error(`Expected 200, got ${status}`);
  });

  // End interview
  await test('Interview: End interview', async () => {
    const { status, data } = await api('POST', `/interviews/v2/${interviewId}/end`, {
      durationSeconds: 300
    }, { Authorization: `Bearer ${userToken}` });
    if (status !== 200) throw new Error(`Expected 200, got ${status}`);
    if (!data.interview) throw new Error('Missing interview in response');
    if (data.interview.status !== 'completed') throw new Error('Interview not marked as completed');
  });

  // Get report
  await test('Interview: Get report', async () => {
    const { status, data } = await api('GET', `/interviews/v2/${interviewId}/report`, null, { Authorization: `Bearer ${userToken}` });
    if (status !== 200) throw new Error(`Expected 200, got ${status}`);
    if (!data.report) throw new Error('Missing report');
    if (!Array.isArray(data.questions)) throw new Error('Missing questions array');
  });

  // Get history
  await test('Interview: Get interview history', async () => {
    const { status, data } = await api('GET', '/interviews/v2', null, { Authorization: `Bearer ${userToken}` });
    if (status !== 200) throw new Error(`Expected 200, got ${status}. ${JSON.stringify(data)}`);
    if (!Array.isArray(data.interviews)) throw new Error('Missing interviews array');
    const completed = data.interviews.find(i => i._id === interviewId);
    if (!completed) throw new Error('Completed interview not in history');
  });

  // Get feedback
  await test('Interview: Get interview feedback', async () => {
    const { status, data } = await api('GET', `/interviews/v2/${interviewId}/feedback`, null, { Authorization: `Bearer ${userToken}` });
    if (status !== 200) throw new Error(`Expected 200, got ${status}`);
    if (!data.feedback) throw new Error('Missing feedback');
    if (!Array.isArray(data.feedback)) throw new Error('Feedback is not an array');
  });

  // Get analytics
  await test('Interview: Get analytics', async () => {
    const { status, data } = await api('GET', '/interviews/v2/analytics', null, { Authorization: `Bearer ${userToken}` });
    if (status !== 200) throw new Error(`Expected 200, got ${status}`);
    if (!data.analytics) throw new Error('Missing analytics');
  });

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
