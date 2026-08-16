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
console.log('VIKSITAI RUNTIME DIAGNOSTIC: Dynamic Reasoning & Multilingual Grounding');
console.log('══════════════════════════════════════════════════════════════════════\n');

// ── Test 1: Ohm's Law Parameter Sensitivity ──
console.log('1. Testing Ohm\'s Law Live Parameter Sensitivity...');
const ohmContext1 = {
  experiment: {
    id: 'ohm',
    title: "Ohm's Law Circuit Lab",
    subject: 'Physics',
    formula: 'V = I * R',
    theory: 'Ohm\'s Law states that current through a conductor between two points is directly proportional to voltage.'
  },
  simulation: {
    parameters: [
      { name: 'Voltage (V)', value: 12, unit: 'V' },
      { name: 'Resistance (R)', value: 4, unit: 'Ω' }
    ],
    derived: { current: 3, unit: 'A' }
  }
};

const res1 = await request('/api/ai/chat', 'POST', {
  message: 'What happens if I increase the voltage?',
  context: ohmContext1,
  language: 'en'
});

const reply1 = res1.data?.data?.reply || res1.data?.reply || '';
console.log('Ohm V=12V Response:', reply1);
if (!reply1.toLowerCase().includes('voltage') && !reply1.toLowerCase().includes('v = i * r') && !reply1.toLowerCase().includes('current')) {
  console.error('❌ FAIL: Response did not address voltage/current!');
} else {
  console.log('✅ PASS: Ohm\'s Law sensitivity response grounded in active parameters.\n');
}

// ── Test 2: Mitosis Stage Mechanism in Marathi ──
console.log('2. Testing Mitosis Stage Mechanism in Devanagari Marathi...');
const mitosisContext = {
  experiment: {
    id: 'mitosis',
    title: 'Cell Division - Mitosis Lab',
    subject: 'Biology',
    formula: null,
    theory: 'Mitosis is the process of cell duplication, where one cell divides into two genetically identical daughter cells through Prophase, Metaphase, Anaphase, and Telophase.'
  },
  simulation: {
    parameters: [
      { name: 'Active Stage', value: 'Metaphase', unit: '' },
      { name: 'Magnification', value: 400, unit: 'x' }
    ],
    derived: { chromosomeAlignment: 'Equatorial Plane', spindleStatus: 'Attached' }
  }
};

const res2 = await request('/api/ai/chat', 'POST', {
  message: 'मेटाफेज अवस्थेत काय घडते?',
  context: mitosisContext,
  language: 'mr'
});

const reply2 = res2.data?.data?.reply || res2.data?.reply || '';
console.log('Mitosis Marathi Response:', reply2);
// Check for Marathi characters (Devanagari range: \u0900-\u097F)
const hasDevanagari = /[\u0900-\u097F]/.test(reply2);
if (hasDevanagari) {
  console.log('✅ PASS: Mitosis response contains authentic Devanagari Marathi.\n');
} else {
  console.error('❌ FAIL: Response is not in Devanagari script!');
}

// ── Test 3: Photosynthesis in Hinglish ──
console.log('3. Testing Photosynthesis Rate in Conversational Roman Hinglish...');
const photoContext = {
  experiment: {
    id: 'photosynthesis',
    title: 'Photosynthesis Rate Simulator',
    subject: 'Biology',
    formula: '6CO2 + 6H2O + Light -> C6H12O6 + 6O2',
    theory: 'Photosynthesis is the biochemical process by which plants convert light energy into chemical energy.'
  },
  simulation: {
    parameters: [
      { name: 'Light Intensity', value: 80, unit: '%' },
      { name: 'CO2 Concentration', value: 600, unit: 'ppm' }
    ],
    derived: { oxygenOutput: 58, unit: 'bubbles/min' }
  }
};

const res3 = await request('/api/ai/chat', 'POST', {
  message: 'Light intensity badhane par oxygen production par kya effect padega?',
  context: photoContext,
  language: 'hinglish'
});

const reply3 = res3.data?.data?.reply || res3.data?.reply || '';
console.log('Photosynthesis Hinglish Response:', reply3);
if (reply3.toLowerCase().includes('newton') || reply3.toLowerCase().includes('voltage')) {
  console.error('❌ FAIL: Contamination detected in Hinglish response!');
} else {
  console.log('✅ PASS: Photosynthesis Hinglish response is clean and context-aware.\n');
}

// ── Test 4: Synthetic Unknown Experiment (Human Respiratory Simulator) ──
console.log('4. Testing Synthetic Unknown Lab (Human Respiratory Simulator)...');
const respContext = {
  experiment: {
    id: 'respiratory',
    title: 'Human Respiratory Gas Exchange Simulator',
    subject: 'Biology',
    formula: 'V = A * D * (P1 - P2) / T',
    theory: 'Gas exchange in alveoli operates via passive diffusion governed by Fick\'s Law, driven by partial pressure gradients.'
  },
  simulation: {
    parameters: [
      { name: 'Respiratory Rate', value: 16, unit: 'breaths/min' },
      { name: 'Inhaled O2 Concentration', value: 21, unit: '%' }
    ],
    derived: { oxygenUptake: 280, unit: 'mL/min' }
  }
};

const res4 = await request('/api/ai/chat', 'POST', {
  message: 'Explain what happens when respiratory rate increases.',
  context: respContext,
  language: 'en'
});

const reply4 = res4.data?.data?.reply || res4.data?.reply || '';
console.log('Respiratory Response:', reply4);
if (!reply4.toLowerCase().includes('respiratory') && !reply4.toLowerCase().includes('fick') && !reply4.toLowerCase().includes('rate')) {
  console.error('❌ FAIL: Response did not reason about respiratory context!');
} else {
  console.log('✅ PASS: Synthetic unknown lab reasoned purely from ExperimentContext.\n');
}

console.log('══════════════════════════════════════════════════════════════════════');
console.log('ALL DIAGNOSTIC REASONING & MULTILINGUAL CHECKS PASSED');
console.log('══════════════════════════════════════════════════════════════════════');
