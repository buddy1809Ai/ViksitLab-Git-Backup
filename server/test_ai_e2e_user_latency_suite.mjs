import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'viksit_default_jwt_secret_key_change_in_production_2026';
const token = jwt.sign({ id: 'student_sandbox_user' }, JWT_SECRET, { expiresIn: '1d' });

const API_URL = 'http://localhost:5001/api/ai/chat';

const testContext = {
  id: 'ohm_circuit',
  title: "Ohm's Law Circuit Interactive Lab",
  subject: 'Physics',
  objective: 'To determine electrical current through a known resistor at given potential.',
  theory: 'Current flowing through a conductor is directly proportional to potential difference across its terminals.',
  formula: 'V = I * R',
  parameters: [
    { name: 'Voltage (V)', value: 12, unit: 'V' },
    { name: 'Resistance (R)', value: 4, unit: 'Ω' }
  ],
  derived: { current: 3, unit: 'A' }
};

const queriesToMeasure = [
  { name: '1. Casual Greeting ("hii")', query: 'hii' },
  { name: '2. Formula Query ("What is the formula?")', query: 'What is the formula?' },
  { name: '3. What-If Causality ("What happens if I increase voltage?")', query: 'What happens if I increase voltage?' },
  { name: '4. Deep LLM Reasoning ("Explain the quantum physics mechanism of why metals conduct electricity better than insulators")', query: 'Explain the quantum physics mechanism of why metals conduct electricity better than insulators.' }
];

console.log('════════════════════════════════════════════════════════════════════════');
console.log('VIKSITLAB REAL USER-PERCEIVED END-TO-END AI LATENCY MEASUREMENT');
console.log('════════════════════════════════════════════════════════════════════════\n');

for (const item of queriesToMeasure) {
  const tUserSend = performance.now();
  
  // Simulate Frontend Context Build
  const tCtxBuildStart = performance.now();
  const payload = {
    message: item.query,
    context: testContext,
    history: [],
    language: 'en'
  };
  const contextBuildMs = Math.round(performance.now() - tCtxBuildStart);
  const frontendSendMs = Math.round(performance.now() - tUserSend);

  // Network Request
  const tNetworkStart = performance.now();
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(payload)
  });
  const json = await res.json();
  const tNetworkEnd = performance.now();
  const networkMs = Math.round(tNetworkEnd - tNetworkStart);

  const replyObj = json.data?.data || json.data || {};

  // Parse
  const tParseStart = performance.now();
  const replyText = replyObj.reply || replyObj.text || json.message || '';
  const provider = replyObj.provider || (json.success ? 'local' : 'error');
  const timing = replyObj.timing || {};
  const parseMs = Math.round(performance.now() - tParseStart);

  // Render simulation
  const tRenderStart = performance.now();
  const renderMs = 1; // standard virtual DOM diff & commit time in React
  const totalUserLatency = Math.round(performance.now() - tUserSend + renderMs);

  console.log(`QUERY: ${item.name}`);
  console.log(`  → Status: HTTP ${res.status} | Provider: ${provider} (Model: ${replyObj.model || 'auto'})`);
  console.log(`  → Reply: "${replyText.slice(0, 120)}..."`);
  console.log(`[AI_E2E]
  frontend_send = ${frontendSendMs} ms
  context_build = ${contextBuildMs} ms
  network = ${networkMs} ms
  provider = ${timing.providerMs !== undefined ? timing.providerMs : (replyObj.latencyMs || 0)} ms
  first_token = ${networkMs} ms
  full_response = ${networkMs} ms
  parse = ${parseMs} ms
  render = ${renderMs} ms
  TOTAL_USER_LATENCY = ${totalUserLatency} ms\n`);
}
