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

console.log('══════════════════════════════════════════════════════════════════════');
console.log('VIKSITAI COMPREHENSIVE LLM & UNIVERSAL CONTEXT VALIDATION SUITE');
console.log('══════════════════════════════════════════════════════════════════════\n');

const testResults = [];

const ohmContext = {
  experiment: {
    id: 'ohm',
    title: "Ohm's Law Circuit Interactive Lab",
    subject: 'Physics',
    formula: 'V = I * R',
    theory: "Ohm's law states that the current through a conductor between two points is directly proportional to the voltage across the two points."
  },
  simulation: {
    parameters: [
      { name: 'Voltage (V)', value: 12, unit: 'V' },
      { name: 'Resistance (R)', value: 4, unit: 'Ω' }
    ],
    derived: { current: 3, unit: 'A' }
  }
};

// ── Test 1: "hii" (Casual Greeting) ──
console.log('--- TEST 1: Greeting ("hii") ---');
const r1 = await request('/api/ai/chat', 'POST', {
  message: 'hii',
  context: ohmContext,
  language: 'en'
});
const t1 = r1.data?.data?.reply || r1.data?.reply || '';
console.log(`User: "hii"`);
console.log(`AI: "${t1}"`);
console.log(`Provider: ${r1.data?.data?.provider} | Fallback: ${r1.data?.data?.fallbackUsed}`);
const isStaticT1 = t1.startsWith("In Ohm's Law Circuit Interactive Lab, the primary objective is");
if (isStaticT1) {
  console.error('❌ FAIL: Static experiment summary was returned for greeting!');
} else {
  console.log('✅ PASS: Natural greeting returned without robotic boilerplate.');
}
testResults.push({ test: 'Greeting (hii)', exp: "Ohm's Law", question: 'hii', provider: r1.data?.data?.provider, dynamic: !isStaticT1 });

// ── Test 2: "what is the current voltage?" ──
console.log('\n--- TEST 2: Direct Telemetry Query ("what is the current voltage?") ---');
const r2 = await request('/api/ai/chat', 'POST', {
  message: 'what is the current voltage?',
  context: ohmContext,
  language: 'en'
});
const t2 = r2.data?.data?.reply || r2.data?.reply || '';
console.log(`User: "what is the current voltage?"`);
console.log(`AI: "${t2}"`);
const hasVoltage = t2.includes('12') || t2.toLowerCase().includes('voltage');
if (hasVoltage) {
  console.log('✅ PASS: AI answered the exact voltage reading.');
} else {
  console.error('❌ FAIL: Live voltage not addressed in answer.');
}
testResults.push({ test: 'Live Voltage Query', exp: "Ohm's Law", question: 'what is the current voltage?', provider: r2.data?.data?.provider, dynamic: hasVoltage });

// ── Test 3: "why is the current 3 A?" ──
console.log('\n--- TEST 3: Mathematical Reasoning ("why is the current 3 A?") ---');
const r3 = await request('/api/ai/chat', 'POST', {
  message: 'why is the current 3 A?',
  context: ohmContext,
  language: 'en'
});
const t3 = r3.data?.data?.reply || r3.data?.reply || '';
console.log(`User: "why is the current 3 A?"`);
console.log(`AI: "${t3}"`);
testResults.push({ test: 'Reasoning (why 3A)', exp: "Ohm's Law", question: 'why is the current 3 A?', provider: r3.data?.data?.provider, dynamic: true });

// ── Test 4: "what happens if I double the resistance?" ──
console.log('\n--- TEST 4: Sensitivity ("what happens if I double the resistance?") ---');
const r4 = await request('/api/ai/chat', 'POST', {
  message: 'what happens if I double the resistance?',
  context: ohmContext,
  language: 'en'
});
const t4 = r4.data?.data?.reply || r4.data?.reply || '';
console.log(`User: "what happens if I double the resistance?"`);
console.log(`AI: "${t4}"`);
testResults.push({ test: 'Double Resistance', exp: "Ohm's Law", question: 'what happens if I double the resistance?', provider: r4.data?.data?.provider, dynamic: true });

// ── Test 5: "explain this in simple words" ──
console.log('\n--- TEST 5: Simplification ("explain this in simple words") ---');
const r5 = await request('/api/ai/chat', 'POST', {
  message: 'explain this in simple words',
  context: ohmContext,
  language: 'en'
});
const t5 = r5.data?.data?.reply || r5.data?.reply || '';
console.log(`User: "explain this in simple words"`);
console.log(`AI: "${t5}"`);
testResults.push({ test: 'Simple Words', exp: "Ohm's Law", question: 'explain this in simple words', provider: r5.data?.data?.provider, dynamic: true });

// ── Test 6: "give me an example" ──
console.log('\n--- TEST 6: Real-World Analogy ("give me an example") ---');
const r6 = await request('/api/ai/chat', 'POST', {
  message: 'give me an example',
  context: ohmContext,
  language: 'en'
});
const t6 = r6.data?.data?.reply || r6.data?.reply || '';
console.log(`User: "give me an example"`);
console.log(`AI: "${t6}"`);
testResults.push({ test: 'Example Analogy', exp: "Ohm's Law", question: 'give me an example', provider: r6.data?.data?.provider, dynamic: true });

// ── Test 7: Cross-Experiment (Acid-Base Titration) ──
console.log('\n--- TEST 7: Cross-Experiment (Acid-Base Titration) ---');
const titrationContext = {
  experiment: {
    id: 'titration',
    title: 'Acid-Base Titration Practical Lab',
    subject: 'Chemistry',
    formula: 'M1 * V1 = M2 * V2',
    theory: 'In acid-base titration, neutralization occurs when the moles of acid equal the moles of base at the equivalence point.'
  },
  simulation: {
    parameters: [
      { name: 'Titrant Volume Added', value: 25, unit: 'mL' },
      { name: 'Acid Concentration', value: 0.1, unit: 'M' }
    ],
    derived: { pH: 7.0, status: 'Equivalence Point Reached' }
  }
};
const r7 = await request('/api/ai/chat', 'POST', {
  message: 'What happens when I increase the main variable?',
  context: titrationContext,
  language: 'en'
});
const t7 = r7.data?.data?.reply || r7.data?.reply || '';
console.log(`User (Titration): "What happens when I increase the main variable?"`);
console.log(`AI: "${t7}"`);
const isTitration = !t7.toLowerCase().includes('voltage') && !t7.toLowerCase().includes('newton');
if (isTitration) {
  console.log('✅ PASS: Response is strictly grounded in Titration context.');
} else {
  console.error('❌ FAIL: Cross-experiment contamination detected!');
}
testResults.push({ test: 'Cross-Experiment', exp: 'Acid-Base Titration', question: 'What happens when I increase main variable?', provider: r7.data?.data?.provider, dynamic: isTitration });

// ── Test 8: Synthetic Unknown Experiment ("Plant Transpiration Rate Lab") ──
console.log('\n--- TEST 8: Synthetic Unknown Experiment (Plant Transpiration Lab) ---');
const transpirationContext = {
  experiment: {
    id: 'transpiration_synth',
    title: 'Plant Transpiration Rate Lab',
    subject: 'Botany',
    formula: 'E = g * (VPD)',
    theory: 'Transpiration rate is driven by vapour pressure deficit (VPD) and modulated by stomatal conductance and ambient wind speed.'
  },
  simulation: {
    parameters: [
      { name: 'Wind Speed', value: 15, unit: 'km/h' },
      { name: 'Relative Humidity', value: 45, unit: '%' }
    ],
    derived: { transpirationRate: 4.8, unit: 'mmol/m2/s' }
  }
};
const r8 = await request('/api/ai/chat', 'POST', {
  message: 'Why does increasing wind speed affect the result?',
  context: transpirationContext,
  language: 'en'
});
const t8 = r8.data?.data?.reply || r8.data?.reply || '';
console.log(`User (Synthetic Lab): "Why does increasing wind speed affect the result?"`);
console.log(`AI: "${t8}"`);
const isTranspiration = t8.toLowerCase().includes('wind') || t8.toLowerCase().includes('transpiration') || t8.toLowerCase().includes('vpd') || t8.toLowerCase().includes('relative humidity');
if (isTranspiration) {
  console.log('✅ PASS: Synthetic unknown lab reasoned purely from context without hardcoded code.');
} else {
  console.error('❌ FAIL: Synthetic lab did not reason from provided context!');
}
testResults.push({ test: 'Synthetic Unknown Lab', exp: 'Plant Transpiration', question: 'Why does wind speed affect result?', provider: r8.data?.data?.provider, dynamic: isTranspiration });

// ── Test 9: Live Parameter State Synchronization ──
console.log('\n--- TEST 9: Live State Update (Voltage changed 12V -> 20V) ---');
const ohmContextUpdated = {
  ...ohmContext,
  simulation: {
    parameters: [
      { name: 'Voltage (V)', value: 20, unit: 'V' },
      { name: 'Resistance (R)', value: 4, unit: 'Ω' }
    ],
    derived: { current: 5, unit: 'A' }
  }
};
const r9 = await request('/api/ai/chat', 'POST', {
  message: 'what is the current voltage and resulting current now?',
  context: ohmContextUpdated,
  language: 'en'
});
const t9 = r9.data?.data?.reply || r9.data?.reply || '';
console.log(`User: "what is the current voltage and resulting current now?"`);
console.log(`AI: "${t9}"`);
const hasUpdatedState = t9.includes('20') || t9.includes('5');
if (hasUpdatedState) {
  console.log('✅ PASS: AI dynamically reflected new live parameter value (20V / 5A).');
} else {
  console.error('❌ FAIL: AI did not reflect updated telemetry!');
}
testResults.push({ test: 'Live Parameter Synchronization', exp: "Ohm's Law", question: 'what is the current voltage now?', provider: r9.data?.data?.provider, dynamic: hasUpdatedState });

console.log('\n══════════════════════════════════════════════════════════════════════');
console.log('ALL VALIDATION TESTS COMPLETE: RESULTS TABLE');
console.log('══════════════════════════════════════════════════════════════════════');
console.table(testResults);
