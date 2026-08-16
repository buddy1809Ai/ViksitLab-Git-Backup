import http from 'http';

const DEV_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6InN0dWRlbnRfc2FuZGJveF91c2VyIiwiaWF0IjoxNzg2Nzc0MjUyfQ.eZQ3F8dkRwNyAvBiu9QGSu1fHXUwjCFAQCsdVU-QUNw';

const request = (path, method = 'GET', body = null) => new Promise((resolve, reject) => {
  const data = body ? JSON.stringify(body) : null;
  const options = {
    hostname: 'localhost',
    port: 5001,
    path,
    method,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${DEV_TOKEN}`,
      ...(data ? { 'Content-Length': Buffer.byteLength(data) } : {})
    }
  };

  const req = http.request(options, res => {
    let raw = '';
    res.on('data', d => raw += d);
    res.on('end', () => {
      try { resolve({ status: res.statusCode, data: JSON.parse(raw) }); }
      catch { resolve({ status: res.statusCode, data: raw }); }
    });
  });
  req.on('error', reject);
  if (data) req.write(data);
  req.end();
});

console.log('--- Testing Performance API Endpoints ---');

// 1. Log an activity
console.log('1. Logging Activity...');
const actRes = await request('/api/performance/activity', 'POST', {
  experimentId: 'respiratory',
  experimentTitle: 'Human Respiratory Gas Exchange Simulator',
  subject: 'Biology',
  eventType: 'EXPERIMENT_OPENED'
});
console.log('Activity response status:', actRes.status, actRes.data?.message || actRes.data);

// 2. Save a quiz attempt
console.log('2. Saving Quiz Attempt...');
const quizRes = await request('/api/performance/quiz-attempt', 'POST', {
  experimentId: 'respiratory',
  experimentTitle: 'Human Respiratory Gas Exchange Simulator',
  subject: 'Biology',
  questions: [
    { id: 1, question: 'What is Fick\'s Law?', options: ['A', 'B', 'C', 'D'], correctOptionId: 'A', concept: 'Diffusion' }
  ],
  answers: [
    { questionId: 1, selectedOptionId: 'A', isCorrect: true, timeTakenSeconds: 5 }
  ],
  score: 1,
  totalQuestions: 1,
  accuracy: 100,
  concepts: ['Diffusion'],
  durationSeconds: 15,
  language: 'en'
});
console.log('Quiz Attempt response status:', quizRes.status, quizRes.data?.message || quizRes.data);

// 3. Get performance summary
console.log('3. Fetching Performance Summary...');
const sumRes = await request('/api/performance', 'GET');
console.log('Summary response status:', sumRes.status);
console.log('Summary data:', JSON.stringify(sumRes.data?.data || sumRes.data, null, 2));

// 4. Get activity history
console.log('4. Fetching Activity History...');
const histRes = await request('/api/performance/history', 'GET');
console.log('History response status:', histRes.status);
console.log('History count:', (histRes.data?.data || histRes.data || []).length);

// 5. Get AI Insight
console.log('5. Fetching AI Insight...');
const insightRes = await request('/api/performance/ai-insight', 'GET');
console.log('AI Insight status:', insightRes.status);
console.log('AI Insight narrative:', insightRes.data?.data?.narrative || insightRes.data);

console.log('--- Performance API Tests Completed ---');
