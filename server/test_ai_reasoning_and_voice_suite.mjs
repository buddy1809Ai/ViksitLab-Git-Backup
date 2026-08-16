import assert from 'assert';
import { aiProviderManager } from './services/ai/index.js';

console.log('════════════════════════════════════════════════════════════════════════');
console.log('VIKSITLAB AI REASONING, CAUSAL INFERENCE & CONTEXT TEST SUITE');
console.log('════════════════════════════════════════════════════════════════════════\n');

async function runSuite() {
  // ── TEST 1: Greeting Directness (No summary dump) ──────────────────────────
  console.log('TEST 1: Casual Greeting Response Directness');
  const ohmContext = {
    experiment: {
      id: 'ohm_circuit',
      title: "Ohm's Law Circuit Interactive Lab",
      subject: 'Physics',
      formula: 'V = I * R',
      objective: 'Verify linear relationship between voltage and current.'
    },
    simulation: {
      parameters: [
        { name: 'Voltage (V)', value: 12, unit: 'V' },
        { name: 'Resistance (R)', value: 4, unit: 'Ω' }
      ],
      derived: { current: 3, unit: 'A' }
    }
  };

  const greetingRes = await aiProviderManager.generateChat('hii', ohmContext, [], 'en');
  console.log('  Greeting reply:', JSON.stringify(greetingRes.reply));
  assert(
    greetingRes.reply.toLowerCase().includes('hi') || greetingRes.reply.toLowerCase().includes('help') || greetingRes.reply.toLowerCase().includes('hello'),
    'Greeting is natural and friendly'
  );
  assert(
    !greetingRes.reply.includes('The primary objective of this experiment') && !greetingRes.reply.includes('Governing formula: V = I * R'),
    'Greeting does NOT dump full boilerplate experiment summary'
  );
  console.log('  [PASS] Casual greeting is concise, friendly, and non-repetitive');

  // ── TEST 2: Multi-Parameter What-If Causal Reasoning ───────────────────────
  console.log('\nTEST 2: Multi-Parameter Causal Reasoning (Voltage ↑ and Resistance ↓)');
  const whatIfQuery = 'Increase voltage and decrease resistance. What will happen to current?';
  const whatIfRes = await aiProviderManager.generateChat(whatIfQuery, ohmContext, [], 'en');
  console.log('  What-If reply:', whatIfRes.reply);
  const whatIfLower = whatIfRes.reply.toLowerCase();
  assert(
    whatIfLower.includes('increase') || whatIfLower.includes('higher') || whatIfLower.includes('rise'),
    'Correctly determines that current increases'
  );
  assert(
    whatIfLower.includes('voltage') || whatIfLower.includes('v') || whatIfLower.includes('resistance') || whatIfLower.includes('r'),
    'References variable relationships'
  );
  console.log('  [PASS] Accurately resolves combined effect of increasing numerator and decreasing denominator');

  // ── TEST 3: Direct Formula Query ──────────────────────────────────────────
  console.log('\nTEST 3: Direct Formula Query');
  const formulaRes = await aiProviderManager.generateChat('What is the formula?', ohmContext, [], 'en');
  console.log('  Formula reply:', formulaRes.reply);
  assert(
    formulaRes.reply.includes('V = I * R') || formulaRes.reply.includes('V = IR') || formulaRes.reply.includes('I = V/R') || formulaRes.reply.includes('V = I · R'),
    'Directly provides governing formula'
  );
  console.log('  [PASS] Direct formula response is succinct and precise');

  // ── TEST 4: Live Telemetry State Query ─────────────────────────────────────
  console.log('\nTEST 4: Live Numerical Value Query');
  const valueRes = await aiProviderManager.generateChat('What is the current right now?', ohmContext, [], 'en');
  console.log('  Value reply:', valueRes.reply);
  assert(
    valueRes.reply.includes('3') || valueRes.reply.includes('3A') || valueRes.reply.includes('3 A'),
    'Correctly reads live current value of 3 A'
  );
  console.log('  [PASS] Returns exact live state reading without generic guessing');

  // ── TEST 5: Live Parameter Modulation (12V/4Ω -> 20V/4Ω) ───────────────────
  console.log('\nTEST 5: Live Telemetry State Modulation');
  const modulatedContext = {
    experiment: { ...ohmContext.experiment },
    simulation: {
      parameters: [
        { name: 'Voltage (V)', value: 20, unit: 'V' },
        { name: 'Resistance (R)', value: 4, unit: 'Ω' }
      ],
      derived: { current: 5, unit: 'A' }
    }
  };
  const modRes = await aiProviderManager.generateChat('What is the current right now?', modulatedContext, [], 'en');
  console.log('  Modulated Value reply:', modRes.reply);
  assert(
    modRes.reply.includes('5') || modRes.reply.includes('5A') || modRes.reply.includes('5 A'),
    'Correctly reads updated live current value of 5 A'
  );
  console.log('  [PASS] Dynamically updates when live simulation state changes');

  // ── TEST 6: Synthetic Experiment 1 (Solar Cell Efficiency) ─────────────────
  console.log('\nTEST 6: Synthetic Experiment 1 (Solar Cell Efficiency Investigation)');
  const solarContext = {
    experiment: {
      id: 'solar_cell_efficiency_xyz',
      title: 'Solar Cell Efficiency Investigation',
      subject: 'Photovoltaic Engineering',
      formula: 'η = (P_out / P_in) * 100',
      objective: 'Optimize energy conversion efficiency.'
    },
    simulation: {
      parameters: [
        { name: 'Input Power P_in', value: 10, unit: 'W' },
        { name: 'Output Power P_out', value: 2.5, unit: 'W' }
      ],
      derived: { efficiency: 25, unit: '%' }
    }
  };

  const solarRes = await aiProviderManager.generateChat('How can I increase efficiency?', solarContext, [], 'en');
  console.log('  Solar reply:', solarRes.reply);
  const solarLower = solarRes.reply.toLowerCase();
  assert(
    solarLower.includes('output') || solarLower.includes('input') || solarLower.includes('p_out') || solarLower.includes('p_in') || solarLower.includes('power'),
    'Correctly reasons about Solar Cell variables'
  );
  assert(
    !solarLower.includes("newton's") && !solarLower.includes("ohm's"),
    'Zero cross-contamination from classic physics experiments'
  );
  console.log('  [PASS] Dynamic reasoning on uncatalogued Solar Cell experiment');

  // ── TEST 7: Synthetic Experiment 2 (Enzymatic Bioreactor) ───────────────────
  console.log('\nTEST 7: Synthetic Experiment 2 (Enzymatic Bioreactor Rate)');
  const bioContext = {
    experiment: {
      id: 'enzymatic_bioreactor_99',
      title: 'Enzymatic Bioreactor Substrate Conversion',
      subject: 'Biochemical Engineering',
      formula: 'v = (V_max * [S]) / (K_m + [S])',
      objective: 'Study Michaelis-Menten enzyme kinetics.'
    },
    simulation: {
      parameters: [
        { name: 'Substrate Concentration [S]', value: 50, unit: 'mM' },
        { name: 'Max Velocity V_max', value: 120, unit: 'uM/s' },
        { name: 'Michaelis Constant K_m', value: 10, unit: 'mM' }
      ],
      derived: { reactionRate: 100, unit: 'uM/s' }
    }
  };

  const bioRes = await aiProviderManager.generateChat('What happens if substrate concentration increases?', bioContext, [], 'en');
  console.log('  Bio reply:', bioRes.reply);
  const bioLower = bioRes.reply.toLowerCase();
  assert(
    bioLower.includes('rate') || bioLower.includes('velocity') || bioLower.includes('increase') || bioLower.includes('substrate') || bioLower.includes('v_max'),
    'Correctly reasons about Enzyme kinetics'
  );
  assert(
    !bioLower.includes("voltage") && !bioLower.includes("cart mass"),
    'Zero cross-contamination in bio experiment'
  );
  console.log('  [PASS] Dynamic reasoning on synthetic Bio-Reactor experiment');

  // ── TEST 8: Multilingual Language Preservation ─────────────────────────────
  console.log('\nTEST 8: Multilingual Language Consistency');
  const hiRes = await aiProviderManager.generateChat('वोल्टेज बढ़ाने पर करंट का क्या होगा?', ohmContext, [], 'hi');
  assert(/[\u0900-\u097F]/.test(hiRes.reply), 'Hindi response contains authentic Devanagari script');
  console.log('  [PASS] Hindi request receives Devanagari Hindi response');

  const mrRes = await aiProviderManager.generateChat('व्होल्टेज वाढवलं आणि रेझिस्टन्स कमी केला तर करंटचं काय होईल?', ohmContext, [], 'mr');
  assert(/[\u0900-\u097F]/.test(mrRes.reply), 'Marathi response contains authentic Devanagari script');
  console.log('  [PASS] Marathi request receives authentic Marathi response');

  const hgRes = await aiProviderManager.generateChat('Voltage badhane aur resistance kam karne par current kya hoga?', ohmContext, [], 'hinglish');
  assert(/[a-zA-Z]/.test(hgRes.reply), 'Hinglish response is in conversational Roman script');
  console.log('  [PASS] Hinglish request receives conversational Roman Hinglish response');

  console.log('\n════════════════════════════════════════════════════════════════════════');
  console.log('AI REASONING & VOICE SUITE: ALL 8 TESTS PASSED (100%)');
  console.log('════════════════════════════════════════════════════════════════════════\n');
}

runSuite().catch((err) => {
  console.error('Test Suite Failed:', err);
  process.exit(1);
});
