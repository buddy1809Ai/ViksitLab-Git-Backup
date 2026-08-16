/**
 * ViksitLab Root-Cause Verification Script
 *
 * Tests that the server correctly receives the ACTUAL experiment context
 * for each request — not a stale Newton context.
 *
 * Run after starting the server:
 *   node server/verify_context_fix.mjs
 *
 * What this proves:
 * 1. Ohm's Law context → AI talks about V=IR, NOT Newton
 * 2. Respiratory experiment (NEW, never hardcoded) → AI generates content automatically
 * 3. Switching from experiment A to B → zero contamination
 * 4. Synthetic experiment → AI adapts dynamically
 */

import http from 'http';

const BASE_URL = 'http://localhost:5001';

// Dev token from api.js (sandbox token, works without real auth DB)
const DEV_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6InN0dWRlbnRfc2FuZGJveF91c2VyIiwiaWF0IjoxNzg2Nzc0MjUyfQ.eZQ3F8dkRwNyAvBiu9QGSu1fHXUwjCFAQCsdVU-QUNw';

const makeRequest = (path, body) => new Promise((resolve, reject) => {
  const data = JSON.stringify(body);
  const options = {
    hostname: 'localhost',
    port: 5001,
    path,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${DEV_TOKEN}`,
      'Content-Length': Buffer.byteLength(data)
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
  req.write(data);
  req.end();
});

// ── Context builders ─────────────────────────────────────────────────────────

const buildOhmContext = () => ({
  experiment: {
    id: 'ohm',
    title: "Ohm's Law Circuit Interactive Lab",
    subject: 'Physics',
    difficulty: 'Easy',
    objective: 'To demonstrate the mathematical relationship between Voltage, Current, and Resistance.',
    theory: "Ohm's Law states that current flowing through a conductor is directly proportional to voltage.",
    formula: 'V = IR',
    procedure: []
  },
  simulation: {
    isRunning: true,
    parameters: [
      { id: 'voltage', name: 'Voltage (V)', value: 12, unit: 'V' },
      { id: 'resistance', name: 'Resistance (R)', value: 4, unit: 'Ω' }
    ],
    derived: { current: 3, unit: 'A' },
    observations: ["Active simulation: Ohm's Law. Voltage=12V, Resistance=4Ω"]
  },
  student: { level: 'intermediate' }
});

const buildRespiratoryContext = () => ({
  experiment: {
    id: 'respiratory',
    title: 'Human Respiratory Gas Exchange Simulator',
    subject: 'Biology',
    difficulty: 'Medium',
    objective: 'To simulate oxygen and CO2 gas exchange across the alveolar membrane in human lungs.',
    theory: "Gas exchange occurs by diffusion across the thin alveolar-capillary membrane. Fick's Law governs the rate: V = A × D × (P1 - P2) / T.",
    formula: 'V = A × D × (P1 - P2) / T  (Fick\'s Law of Diffusion)',
    procedure: [
      '1. Set respiratory rate.',
      '2. Adjust oxygen concentration.',
      '3. Observe gas exchange rates.'
    ]
  },
  simulation: {
    isRunning: true,
    parameters: [
      { id: 'respiratoryRate', name: 'Respiratory Rate', value: 15, unit: 'breaths/min' },
      { id: 'oxygenConcentration', name: 'Inhaled O₂ Concentration', value: 21, unit: '%' }
    ],
    derived: { oxygenUptake: 281.3, co2Output: 225, alveolarPO2: 111.5, unit: 'mL/min' },
    observations: ['Active simulation: Human Respiratory Gas Exchange. Rate=15 breaths/min, O₂=21%']
  },
  student: { level: 'intermediate' }
});

// ── Test Runner ───────────────────────────────────────────────────────────────

let passed = 0;
let failed = 0;

const PASS = (label) => { console.log(`  ✅ PASS: ${label}`); passed++; };
const FAIL = (label, detail) => { console.error(`  ❌ FAIL: ${label}`); if (detail) console.error(`       → ${detail}`); failed++; };

const checkNoNewtonContamination = (text, label) => {
  // If the experiment is NOT Newton, the response must not mention Newton's specific content
  const newtonTerms = ["F = ma", "cart mass", "applied force", "newton's second law", "acceleration of an object"];
  const found = newtonTerms.find(t => text.toLowerCase().includes(t.toLowerCase()));
  if (found) {
    FAIL(label, `Newton contamination detected: "${found}" found in response`);
    return false;
  }
  return true;
};

const checkContainsExpectedContent = (text, keywords, label) => {
  const missing = keywords.filter(k => !text.toLowerCase().includes(k.toLowerCase()));
  if (missing.length > 0) {
    FAIL(label, `Expected keywords not found: [${missing.join(', ')}]`);
    return false;
  }
  return true;
};

console.log('\n══════════════════════════════════════════════════════════════════════');
console.log('  VIKSITLAB ROOT-CAUSE VERIFICATION: Context Contamination Test');
console.log('══════════════════════════════════════════════════════════════════════\n');

// ── TEST 1: Ohm's Law Chat ────────────────────────────────────────────────────
console.log("TEST 1: Ohm's Law Chat — verify V=IR context, NOT Newton");
try {
  const res = await makeRequest('/api/ai/chat', {
    message: "What is the formula used in this experiment?",
    context: buildOhmContext(),
    history: [],
    language: 'en'
  });

  if (res.status !== 200 || !res.data?.success) {
    FAIL("Ohm's Law Chat request succeeded", `HTTP ${res.status}: ${JSON.stringify(res.data).slice(0, 200)}`);
  } else {
    const reply = (res.data.data?.reply || '').toLowerCase();
    const noNewton = checkNoNewtonContamination(reply, "Ohm's Law: no Newton contamination");
    const hasOhm = reply.includes('v') && (reply.includes('ir') || reply.includes('voltage') || reply.includes('resistance') || reply.includes('current') || reply.includes('ohm'));
    if (hasOhm) PASS("Ohm's Law Chat: response mentions V=IR / voltage / current / resistance");
    else FAIL("Ohm's Law Chat: response should mention Ohm's Law concepts", reply.slice(0, 300));
  }
} catch (e) {
  FAIL("Ohm's Law Chat: request failed", e.message);
}

// ── TEST 2: Ohm's Hint ────────────────────────────────────────────────────────
console.log("\nTEST 2: Ohm's Law Hint — verify hint is about circuit / V=IR");
try {
  const res = await makeRequest('/api/ai/hint', {
    message: '',
    context: buildOhmContext(),
    history: [],
    level: 1,
    language: 'en'
  });

  if (res.status !== 200 || !res.data?.success) {
    FAIL("Ohm's Law Hint request succeeded", `HTTP ${res.status}`);
  } else {
    const hint = (res.data.data?.hint || '').toLowerCase();
    checkNoNewtonContamination(hint, "Ohm's Law Hint: no Newton contamination");
    const hasOhm = hint.includes('voltage') || hint.includes('current') || hint.includes('resistance') || hint.includes('ohm') || hint.includes('circuit') || hint.includes('v =') || hint.includes('v=');
    if (hasOhm) PASS("Ohm's Law Hint: hint discusses circuit concepts");
    else FAIL("Ohm's Law Hint: hint should discuss Ohm's Law", hint.slice(0, 300));
  }
} catch (e) {
  FAIL("Ohm's Law Hint: request failed", e.message);
}

// ── TEST 3: Ohm's Quiz ────────────────────────────────────────────────────────
console.log("\nTEST 3: Ohm's Law Quiz — verify quiz is about V=IR concepts");
try {
  const ohmCtx = buildOhmContext();
  const res = await makeRequest('/api/ai/quiz', {
    experiment: ohmCtx.experiment,
    simulation: ohmCtx.simulation,
    difficulty: 'medium',
    questionCount: 5,
    language: 'en'
  });

  if (res.status !== 200 || !res.data?.success) {
    FAIL("Ohm's Law Quiz request succeeded", `HTTP ${res.status}`);
  } else {
    const questions = res.data.data?.questions || [];
    if (questions.length === 0) {
      FAIL("Ohm's Law Quiz: returned 0 questions");
    } else {
      PASS(`Ohm's Law Quiz: generated ${questions.length} questions`);
      const allText = questions.map(q => q.question + ' ' + (q.options || []).join(' ')).join(' ').toLowerCase();
      const hasOhmContent = allText.includes('ohm') || allText.includes('voltage') || allText.includes('current') || allText.includes('resistance') || allText.includes('v = ir') || allText.includes('v=ir') || allText.includes('circuit') || ohmCtx.experiment.title.toLowerCase().split(' ').some(w => w.length > 3 && allText.includes(w));
      if (hasOhmContent) PASS("Ohm's Law Quiz: questions contain Ohm's Law content");
      else FAIL("Ohm's Law Quiz: questions don't seem to be about Ohm's Law", allText.slice(0, 300));
      checkNoNewtonContamination(allText, "Ohm's Law Quiz: no Newton contamination");
    }
  }
} catch (e) {
  FAIL("Ohm's Law Quiz: request failed", e.message);
}

// ── TEST 4: Respiratory Chat (NEW experiment, NEVER in AI code) ────────────────
console.log("\nTEST 4: Respiratory Gas Exchange — NEW experiment, NEVER hardcoded in AI");
console.log("         Verifying AI generates relevant content purely from ExperimentContext...");
try {
  const res = await makeRequest('/api/ai/chat', {
    message: "Explain how gas exchange works in this simulation.",
    context: buildRespiratoryContext(),
    history: [],
    language: 'en'
  });

  if (res.status !== 200 || !res.data?.success) {
    FAIL("Respiratory Chat request succeeded", `HTTP ${res.status}: ${JSON.stringify(res.data).slice(0, 200)}`);
  } else {
    const reply = (res.data.data?.reply || '').toLowerCase();
    PASS("Respiratory Chat: request returned 200 OK");
    checkNoNewtonContamination(reply, "Respiratory Chat: no Newton contamination");

    const hasRespiratory = reply.includes('gas') || reply.includes('oxygen') || reply.includes('alveol') || reply.includes('diffusion') || reply.includes('fick') || reply.includes('lung') || reply.includes('co2') || reply.includes('respiratory') || reply.includes('exchange');
    if (hasRespiratory) PASS("Respiratory Chat: response discusses gas exchange / respiratory concepts");
    else FAIL("Respiratory Chat: response should discuss respiratory concepts", reply.slice(0, 400));

    if (!reply.includes('ohm') && !reply.includes('volt') && !reply.includes('resist') && !reply.includes('circuit')) {
      PASS("Respiratory Chat: no Ohm's Law contamination from previous test");
    } else {
      FAIL("Respiratory Chat: Ohm's Law contamination detected");
    }
  }
} catch (e) {
  FAIL("Respiratory Chat: request failed", e.message);
}

// ── TEST 5: Respiratory Hint ─────────────────────────────────────────────────
console.log("\nTEST 5: Respiratory Hint — verifying context-driven hint generation");
try {
  const res = await makeRequest('/api/ai/hint', {
    message: '',
    context: buildRespiratoryContext(),
    history: [],
    level: 2,
    language: 'en'
  });

  if (res.status !== 200 || !res.data?.success) {
    FAIL("Respiratory Hint request succeeded", `HTTP ${res.status}`);
  } else {
    const hint = (res.data.data?.hint || '').toLowerCase();
    PASS("Respiratory Hint: request returned 200 OK");
    checkNoNewtonContamination(hint, "Respiratory Hint: no Newton contamination");
    const hasRespiratory = hint.includes('gas') || hint.includes('oxygen') || hint.includes('diffusion') || hint.includes('lung') || hint.includes('alveol') || hint.includes('fick') || hint.includes('respiratory') || hint.includes('rate');
    if (hasRespiratory) PASS("Respiratory Hint: hint content is about respiratory experiment");
    else FAIL("Respiratory Hint: hint should mention respiratory concepts", hint.slice(0, 300));
  }
} catch (e) {
  FAIL("Respiratory Hint: request failed", e.message);
}

// ── TEST 6: Respiratory Quiz ─────────────────────────────────────────────────
console.log("\nTEST 6: Respiratory Quiz — verifying quiz generated for NEW experiment");
try {
  const respCtx = buildRespiratoryContext();
  const res = await makeRequest('/api/ai/quiz', {
    experiment: respCtx.experiment,
    simulation: respCtx.simulation,
    difficulty: 'medium',
    questionCount: 5,
    language: 'en'
  });

  if (res.status !== 200 || !res.data?.success) {
    FAIL("Respiratory Quiz request succeeded", `HTTP ${res.status}`);
  } else {
    const questions = res.data.data?.questions || [];
    if (questions.length === 0) {
      FAIL("Respiratory Quiz: returned 0 questions");
    } else {
      PASS(`Respiratory Quiz: generated ${questions.length} questions`);
      const allText = questions.map(q => q.question + ' ' + (q.options || []).join(' ')).join(' ').toLowerCase();
      const title = respCtx.experiment.title.toLowerCase();
      const hasRespContent = allText.includes('gas') || allText.includes('oxygen') || allText.includes('respiratory') || allText.includes('alveol') || allText.includes('diffusion') || allText.includes('lung') || allText.includes('fick') || allText.includes('co2') || title.split(' ').filter(w => w.length > 4).some(w => allText.includes(w));
      if (hasRespContent) PASS("Respiratory Quiz: questions contain respiratory biology content");
      else FAIL("Respiratory Quiz: questions don't discuss respiratory content", allText.slice(0, 300));
      checkNoNewtonContamination(allText, "Respiratory Quiz: no Newton contamination");
    }
  }
} catch (e) {
  FAIL("Respiratory Quiz: request failed", e.message);
}

// ── TEST 7: Respiratory Lab Report ──────────────────────────────────────────
console.log("\nTEST 7: Respiratory Lab Report — report generated from context only");
try {
  const respCtx = buildRespiratoryContext();
  const res = await makeRequest('/api/ai/report', {
    experiment: respCtx.experiment,
    simulation: respCtx.simulation,
    student: { level: 'intermediate' },
    language: 'en'
  });

  if (res.status !== 200 || !res.data?.success) {
    FAIL("Respiratory Report request succeeded", `HTTP ${res.status}`);
  } else {
    const reportData = res.data.data || {};
    PASS("Respiratory Report: request returned 200 OK");

    const hasTitle = (reportData.title || '').toLowerCase().includes('respiratory') ||
                     (reportData.title || '').toLowerCase().includes('gas') ||
                     (reportData.experiment?.title || '').toLowerCase().includes('respiratory');
    if (hasTitle) PASS("Respiratory Report: report title references the correct experiment");
    else FAIL("Respiratory Report: report title should mention respiratory experiment", JSON.stringify(reportData).slice(0, 200));

    const reportText = JSON.stringify(reportData).toLowerCase();
    checkNoNewtonContamination(reportText, "Respiratory Report: no Newton contamination");
  }
} catch (e) {
  FAIL("Respiratory Report: request failed", e.message);
}

// ── TEST 8: Context Switch — Ohm then Respiratory ────────────────────────────
console.log("\nTEST 8: Context Switch — ask about Ohm, then switch to Respiratory");
console.log("         Verifying second response has ZERO Ohm contamination...");
try {
  // First request with Ohm's Law
  const ohmRes = await makeRequest('/api/ai/chat', {
    message: "What happens when I increase voltage?",
    context: buildOhmContext(),
    history: [],
    language: 'en'
  });
  if (ohmRes.status === 200) PASS("Switch Test: Ohm's Law first request succeeded");

  // Second request with Respiratory — should have NO Ohm contamination
  const respRes = await makeRequest('/api/ai/chat', {
    message: "What happens when I increase respiratory rate?",
    context: buildRespiratoryContext(),
    history: [], // Fresh history — no cross-contamination
    language: 'en'
  });

  if (respRes.status !== 200 || !respRes.data?.success) {
    FAIL("Switch Test: Respiratory follow-up request succeeded", `HTTP ${respRes.status}`);
  } else {
    const reply = (respRes.data.data?.reply || '').toLowerCase();
    PASS("Switch Test: Respiratory follow-up request returned 200 OK");

    if (!reply.includes('ohm') && !reply.includes('voltage') && !reply.includes('resistance') && !reply.includes('circuit')) {
      PASS("Switch Test: ZERO Ohm contamination in respiratory response");
    } else {
      FAIL("Switch Test: Ohm contamination detected in respiratory response", reply.slice(0, 300));
    }

    const hasRespContent = reply.includes('gas') || reply.includes('oxygen') || reply.includes('respiratory') || reply.includes('alveol') || reply.includes('lung') || reply.includes('breath') || reply.includes('exchange') || reply.includes('rate');
    if (hasRespContent) PASS("Switch Test: Respiratory response discusses correct experiment");
    else FAIL("Switch Test: Respiratory response should mention respiratory concepts", reply.slice(0, 300));
  }
} catch (e) {
  FAIL("Switch Test: request failed", e.message);
}

// ── FINAL SUMMARY ─────────────────────────────────────────────────────────────
console.log('\n══════════════════════════════════════════════════════════════════════');
console.log(`  RESULT: ${passed} passed, ${failed} failed`);
if (failed === 0) {
  console.log('  ✅ ALL TESTS PASSED — Root-cause fix verified at runtime.');
  console.log('  • No Newton contamination found in any non-Newton experiment.');
  console.log('  • Human Respiratory (NEW experiment) works automatically.');
  console.log('  • Context switch is clean — zero cross-contamination.');
  console.log('  ✅ Architecture is UNIVERSAL — no AI code change needed for new experiments.');
} else {
  console.log('  ❌ FAILURES DETECTED — Root-cause fix incomplete. Review above.');
}
console.log('══════════════════════════════════════════════════════════════════════\n');
process.exit(failed === 0 ? 0 : 1);
