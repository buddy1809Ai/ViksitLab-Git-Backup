import { aiProviderManager } from './services/ai/providerManager.js';
import { generateLocalLabReport, normalizeExperimentContext } from './services/ai/localExperimentEngine.js';
import dotenv from 'dotenv';
dotenv.config();

console.log('════════════════════════════════════════════════════════════════════════');
console.log('VIKSITLAB REPORT CONTRACT & AI LATENCY BENCHMARK SUITE');
console.log('════════════════════════════════════════════════════════════════════════\n');

let totalTests = 0;
let passedTests = 0;

function assert(condition, testName, detail = '') {
  totalTests++;
  if (condition) {
    console.log(`  [PASS] ${testName}`);
    passedTests++;
  } else {
    console.error(`  [FAIL] ${testName} - ${detail}`);
  }
}

async function runBenchmark() {
  // ── TEST 1: OHM'S LAW REPORT ───────────────────────────────────────────────
  console.log('TEST 1: Ohm\'s Law Practical Record Data Integrity');
  const ohmContext = {
    experiment: {
      id: 'ohm',
      title: "Ohm's Law Circuit Interactive Lab",
      subject: 'Physics',
      formula: 'V = I * R',
      theory: 'Current flowing through a conductor is directly proportional to potential difference.',
      objective: 'To determine electrical current through a known resistor at given potential.'
    },
    simulation: {
      parameters: [
        { name: 'Voltage (V)', value: 12, unit: 'V' },
        { name: 'Resistance (R)', value: 4, unit: 'Ω' }
      ],
      derived: {
        current: 3,
        unit: 'A'
      }
    },
    student: { name: 'Priya Sharma' }
  };

  const ohmReport = await aiProviderManager.generateLabReport(ohmContext.experiment, ohmContext.simulation, ohmContext.student, 'en');
  
  assert(ohmReport.subject === 'Physics', 'Subject is dynamically preserved as Physics', `Got: ${ohmReport.subject}`);
  assert(ohmReport.title.includes("Ohm's Law"), 'Report title is populated correctly', `Got: ${ohmReport.title}`);
  assert(typeof ohmReport.calculations === 'string' && ohmReport.calculations.length > 50, 'Calculations is non-empty formatted text (NOT [])', `Got: ${JSON.stringify(ohmReport.calculations)}`);
  assert(ohmReport.calculations.includes('12') && ohmReport.calculations.includes('4'), 'Calculations include active live parameters 12 V and 4 Ω');
  assert(ohmReport.results.includes('3') || ohmReport.results.includes('current'), 'Results mention derived output 3 A');
  assert(Array.isArray(ohmReport.observationTable) && ohmReport.observationTable.length > 0, 'Observation table is populated with trial rows');

  // ── TEST 2: LIVE STATE CHANGE (VOLTAGE 12V -> 20V) ─────────────────────────
  console.log('\nTEST 2: Live Parameter Modulation (Voltage 12V -> 20V)');
  const ohmModContext = {
    ...ohmContext,
    simulation: {
      parameters: [
        { name: 'Voltage (V)', value: 20, unit: 'V' },
        { name: 'Resistance (R)', value: 4, unit: 'Ω' }
      ],
      derived: {
        current: 5,
        unit: 'A'
      }
    }
  };

  const ohmModReport = await aiProviderManager.generateLabReport(ohmModContext.experiment, ohmModContext.simulation, ohmModContext.student, 'en');
  assert(ohmModReport.calculations.includes('20'), 'Modified report reflects 20 V in calculations');
  assert(ohmModReport.results.includes('5') || ohmModReport.results.includes('20'), 'Modified report reflects 5 A in results');

  // ── TEST 3: CHEMISTRY EXPERIMENT (Acid-Base Titration) ─────────────────────
  console.log('\nTEST 3: Chemistry Laboratory Isolation (Acid-Base Titration)');
  const titrationContext = {
    experiment: {
      id: 'titration',
      title: 'Acid-Base Neutralization Titration',
      subject: 'Chemistry',
      formula: 'M1 * V1 = M2 * V2',
      theory: 'Titration neutralizes acid with base to reach the stoichiometric equivalence point.',
      objective: 'To determine unknown concentration of hydrochloric acid using standardized sodium hydroxide.'
    },
    simulation: {
      parameters: [
        { name: 'Titrant Volume (NaOH)', value: 25, unit: 'mL' },
        { name: 'Analyte Volume (HCl)', value: 25, unit: 'mL' }
      ],
      derived: {
        pH: 7.0,
        equivalencePoint: 'Reached'
      }
    },
    student: { name: 'Aarav Patel' }
  };

  const titrationReport = await aiProviderManager.generateLabReport(titrationContext.experiment, titrationContext.simulation, titrationContext.student, 'en');
  assert(titrationReport.subject === 'Chemistry', 'Subject is strictly preserved as Chemistry', `Got: ${titrationReport.subject}`);
  assert(!titrationReport.calculations.includes('Ohm') && !titrationReport.calculations.includes('Resistor'), 'Zero Ohm / Physics cross-contamination in chemistry report');
  assert(titrationReport.calculations.includes('Titrant Volume'), 'Chemistry calculations reflect titration parameters');

  // ── TEST 4: BIOLOGY EXPERIMENT (Photosynthesis Rate) ───────────────────────
  console.log('\nTEST 4: Biology Laboratory Isolation (Photosynthesis Rate)');
  const bioContext = {
    experiment: {
      id: 'photosynthesis',
      title: 'Light Intensity vs. Photosynthesis Rate',
      subject: 'Biology',
      formula: 'Rate = ΔO2 / Δt',
      theory: 'Light-dependent reactions in chloroplast thylakoids produce oxygen proportional to photon flux.',
      objective: 'To measure O2 evolution in Elodea under varying light distances.'
    },
    simulation: {
      parameters: [
        { name: 'Light Intensity', value: 80, unit: 'μmol/m²/s' },
        { name: 'Temperature', value: 24, unit: '°C' }
      ],
      derived: {
        oxygenBubblesPerMinute: 42,
        unit: 'bubbles/min'
      }
    },
    student: { name: 'Sneha Roy' }
  };

  const bioReport = await aiProviderManager.generateLabReport(bioContext.experiment, bioContext.simulation, bioContext.student, 'en');
  assert(bioReport.subject === 'Biology', 'Subject is strictly preserved as Biology', `Got: ${bioReport.subject}`);
  assert(!bioReport.calculations.includes('Voltage') && !bioReport.calculations.includes('HCl'), 'Zero physics / chemistry contamination in biology report');
  assert(bioReport.calculations.includes('Light Intensity'), 'Biology calculations reflect light intensity parameters');

  // ── TEST 5: SYNTHETIC UNKNOWN EXPERIMENT (Solar Cell Efficiency) ───────────
  console.log('\nTEST 5: Synthetic Unknown Experiment (Solar Cell Efficiency)');
  const syntheticContext = {
    experiment: {
      id: 'solar-cell-synth-99',
      title: 'Photovoltaic Solar Cell Energy Efficiency Practical',
      subject: 'Renewable Energy Systems',
      formula: 'η = (P_out / P_in) * 100',
      theory: 'Silicon p-n junction photovoltaic cell converts incident luminous power into electrical power.',
      objective: 'To determine electrical conversion efficiency under concentrated solar simulator illumination.'
    },
    simulation: {
      parameters: [
        { name: 'Input Luminous Power (P_in)', value: 10, unit: 'W' },
        { name: 'Output Electrical Power (P_out)', value: 2.5, unit: 'W' }
      ],
      derived: {
        efficiency: 25.0,
        unit: '%'
      }
    },
    student: { name: 'Kavya Nair' }
  };

  const synthReport = await aiProviderManager.generateLabReport(syntheticContext.experiment, syntheticContext.simulation, syntheticContext.student, 'en');
  assert(synthReport.subject === 'Renewable Energy Systems', 'Subject dynamically mirrors unknown subject');
  assert(synthReport.calculations.includes('Input Luminous Power') && synthReport.calculations.includes('Output Electrical Power'), 'Calculations dynamically evaluate unknown parameters');
  assert(synthReport.calculations.includes('η = (P_out / P_in) * 100'), 'Calculations include unknown formula');
  assert(synthReport.observationTable.length > 0, 'Observation table populated for synthetic experiment');

  // ── TEST 6: CHAT LATENCY BENCHMARKING ──────────────────────────────────────
  console.log('\nTEST 6: Chat Latency & Provider Profiling');

  const queries = [
    { label: 'Casual Greeting', msg: 'hii' },
    { label: 'Direct Telemetry Query', msg: 'Explain the current experiment.' },
    { label: 'Follow-up Reasoning', msg: 'Why does current change when voltage increases?' }
  ];

  for (const q of queries) {
    const t0 = Date.now();
    const chatRes = await aiProviderManager.generateChat(q.msg, ohmContext, [], 'en');
    const elapsed = Date.now() - t0;

    console.log(`  Query: "${q.msg}"`);
    console.log(`    → Provider: ${chatRes.provider}`);
    console.log(`    → Model: ${chatRes.model || 'auto'}`);
    console.log(`    → Fallback Used: ${chatRes.fallbackUsed}`);
    console.log(`    → Latency: ${elapsed} ms`);
    assert(elapsed < 6000, `Tiered failover latency is within bounded SLA (${elapsed}ms < 6000ms)`);
    assert(chatRes.text && chatRes.text.length > 10, 'Returned valid non-empty response');
  }

  // ── SUMMARY ───────────────────────────────────────────────────────────────
  console.log('\n════════════════════════════════════════════════════════════════════════');
  console.log(`REPORT & LATENCY BENCHMARK RESULT: ${passedTests} / ${totalTests} PASSED (${Math.round((passedTests / totalTests) * 100)}%)`);
  console.log('════════════════════════════════════════════════════════════════════════');

  if (passedTests === totalTests) {
    process.exit(0);
  } else {
    process.exit(1);
  }
}

runBenchmark().catch(err => {
  console.error('Fatal benchmark error:', err);
  process.exit(1);
});
