import 'dotenv/config';
import {
  generateChatResponse,
  generateHintResponse,
  generateQuizResponse,
  generateLabReportResponse
} from '../services/aiService.js';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  [PASS] ${message}`);
    passed++;
  } else {
    console.error(`  [FAIL] ${message}`);
    failed++;
  }
}

console.log('════════════════════════════════════════════════════════════════');
console.log('VIKSITLAB: CROSS-EXPERIMENT CONTAMINATION REGRESSION TEST SUITE');
console.log('════════════════════════════════════════════════════════════════\n');

// ─────────────────────────────────────────────────────────────────────────────
// 1. Ohm's Law Circuit Isolation
// ─────────────────────────────────────────────────────────────────────────────
console.log('TEST 1: Ohm\'s Law Circuit — Strict Context Isolation');
{
  const ohmContext = {
    experiment: {
      id: 'ohm',
      title: "Ohm's Law Circuit Interactive Lab",
      subject: 'Physics',
      difficulty: 'Easy',
      objective: 'To demonstrate the mathematical relationship between Voltage, Current, and Resistance in a DC electric circuit (V = IR).',
      theory: "Ohm's Law states that current flowing through a conductor between two points is directly proportional to voltage across the two points.",
      formula: 'V = IR'
    },
    simulation: {
      isRunning: true,
      parameters: [
        { name: 'Voltage (V)', value: 12.0, unit: 'V' },
        { name: 'Resistance (R)', value: 4.0, unit: 'Ω' }
      ],
      derived: {
        current: 3.0,
        unit: 'A'
      },
      observations: ['Linear V-I curve observed across standard resistor.']
    }
  };

  const res = await generateChatResponse('What is the formula for this experiment?', ohmContext, [], 'en');
  console.log(`  [Ohm Response]: "${res.reply}"`);

  assert(
    res.reply.includes("Ohm's Law") || res.reply.includes('V = IR') || res.reply.includes('Voltage') || res.reply.includes('Resistance'),
    'Ohm response accurately contains Ohm\'s Law concepts'
  );
  assert(
    !res.reply.includes("Newton's Second Law") && !res.reply.includes('Cart Mass') && !res.reply.includes('Applied Force') && !res.reply.includes('F = ma'),
    'Ohm response has ZERO Newton Second Law contamination'
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. Cell Mitosis 3D Isolation
// ─────────────────────────────────────────────────────────────────────────────
console.log('\nTEST 2: Cell Mitosis 3D — Strict Context Isolation');
{
  const mitosisContext = {
    experiment: {
      id: 'mitosis',
      title: 'Cell Mitosis 3D Stage Lab',
      subject: 'Biology',
      difficulty: 'Easy',
      objective: 'To observe eukaryotic cell division stages: Prophase, Metaphase, Anaphase, and Telophase.',
      theory: 'Mitosis is a process of nuclear division in eukaryotic cells that occurs when a parent cell divides to produce two identical daughter cells.',
      formula: 'Mitosis Stages (P-M-A-T)'
    },
    simulation: {
      isRunning: true,
      parameters: [
        { name: 'Mitosis Stage', value: 2, unit: 'Phase' },
        { name: 'Microscope Lens', value: 400, unit: 'x' }
      ],
      derived: {
        activeStage: 'Metaphase',
        unit: 'Phase'
      },
      observations: ['Chromosomes aligned at the equatorial plate during Metaphase.']
    }
  };

  const res = await generateChatResponse('What happens during metaphase?', mitosisContext, [], 'en');
  console.log(`  [Mitosis Response]: "${res.reply}"`);

  assert(
    res.reply.includes('Cell Mitosis') || res.reply.includes('Metaphase') || res.reply.includes('chromosomes') || res.reply.includes('Mitosis Stages'),
    'Mitosis response accurately contains biology/mitosis concepts'
  );
  assert(
    !res.reply.includes("Newton's Second Law") && !res.reply.includes('Cart Mass') && !res.reply.includes('Applied Force') && !res.reply.includes('F = ma'),
    'Mitosis response has ZERO Newton Second Law contamination'
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. Photosynthesis Rate Isolation
// ─────────────────────────────────────────────────────────────────────────────
console.log('\nTEST 3: Photosynthesis Rate — Strict Context Isolation');
{
  const photoContext = {
    experiment: {
      id: 'photosynthesis',
      title: 'Photosynthesis Rate & Limiting Factors Lab',
      subject: 'Biology',
      difficulty: 'Medium',
      objective: 'To measure how light intensity and CO2 concentration influence oxygen production rate in aquatic plants.',
      theory: 'Photosynthesis converts light energy into chemical energy: 6CO2 + 6H2O + Light -> C6H12O6 + 6O2.',
      formula: '6CO2 + 6H2O + Light -> C6H12O6 + 6O2'
    },
    simulation: {
      isRunning: true,
      parameters: [
        { name: 'Light Intensity', value: 80, unit: '%' },
        { name: 'CO2 Concentration', value: 500, unit: 'ppm' }
      ],
      derived: {
        oxygenBubbleRate: 57.0,
        unit: 'bubbles/min'
      },
      observations: ['High rate of oxygen bubbling from Hydrilla stem under 80% light.']
    }
  };

  const res = await generateChatResponse('How does light intensity affect the photosynthesis rate?', photoContext, [], 'en');
  console.log(`  [Photosynthesis Response]: "${res.reply}"`);

  assert(
    res.reply.includes('Photosynthesis') || res.reply.includes('Light Intensity') || res.reply.includes('CO2') || res.reply.includes('oxygen'),
    'Photosynthesis response accurately contains photosynthesis concepts'
  );
  assert(
    !res.reply.includes("Newton's Second Law") && !res.reply.includes('Cart Mass') && !res.reply.includes('Applied Force'),
    'Photosynthesis response has ZERO Newton Second Law contamination'
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. Acid-Base Titration Isolation
// ─────────────────────────────────────────────────────────────────────────────
console.log('\nTEST 4: Acid-Base Titration — Strict Context Isolation');
{
  const titrationContext = {
    experiment: {
      id: 'titration',
      title: 'Acid-Base Titration Lab',
      subject: 'Chemistry',
      difficulty: 'Hard',
      objective: 'To determine unknown acid concentration using volumetric neutralisation analysis with Phenolphthalein indicator.',
      theory: 'At equivalence point, moles of acid equal moles of base (M1V1 = M2V2). Phenolphthalein changes from colorless to light pink at pH 8.2-10.',
      formula: 'M1 * V1 = M2 * V2'
    },
    simulation: {
      isRunning: true,
      parameters: [
        { name: 'NaOH Volume Added', value: 25.0, unit: 'mL' },
        { name: 'HCl Molarity', value: 0.1, unit: 'M' }
      ],
      derived: {
        ph: 7.0,
        indicatorColor: 'Pink',
        unit: 'pH'
      },
      observations: ['Neutralisation endpoint reached with permanent faint pink coloration.']
    }
  };

  const res = await generateChatResponse('How do I identify the endpoint of the titration?', titrationContext, [], 'en');
  console.log(`  [Titration Response]: "${res.reply}"`);

  assert(
    res.reply.includes('Titration') || res.reply.includes('NaOH') || res.reply.includes('M1 * V1') || res.reply.includes('neutralisation'),
    'Titration response accurately contains titration concepts'
  );
  assert(
    !res.reply.includes("Newton's Second Law") && !res.reply.includes('Cart Mass') && !res.reply.includes('Applied Force') && !res.reply.includes('F = ma'),
    'Titration response has ZERO Newton Second Law contamination'
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. Brand-New Synthetic Experiment "Planetary Orbit Dynamics Lab"
// ─────────────────────────────────────────────────────────────────────────────
console.log('\nTEST 5: Brand-New Synthetic Experiment — Planetary Orbit Dynamics Lab');
{
  const syntheticContext = {
    experiment: {
      id: 'planetary_orbit_kepler',
      title: 'Planetary Orbit Dynamics Lab',
      subject: 'Astrophysics',
      difficulty: 'Advanced',
      objective: 'To verify Kepler\'s Third Law relating orbital period to orbital semi-major axis radius.',
      theory: 'The square of the orbital period of a planet is directly proportional to the cube of the semi-major axis of its orbit.',
      formula: 'T² = (4π²/GM)r³'
    },
    simulation: {
      isRunning: true,
      parameters: [
        { name: 'Orbital Radius r', value: 1.496e11, unit: 'm' },
        { name: 'Central Mass M', value: 1.989e30, unit: 'kg' }
      ],
      derived: {
        orbitalPeriodYears: 1.0,
        unit: 'years'
      },
      observations: ['Stable elliptical orbit simulated around central solar mass.']
    }
  };

  const res = await generateChatResponse('What relationship does this experiment demonstrate?', syntheticContext, [], 'en');
  console.log(`  [Planetary Orbit Response]: "${res.reply}"`);

  assert(
    res.reply.includes('Planetary Orbit Dynamics') && (res.reply.includes('T²') || res.reply.includes('orbital') || res.reply.includes('Kepler')),
    'AI accurately reasoned about synthetic Planetary Orbit experiment'
  );
  assert(
    !res.reply.includes("Newton's Second Law") && !res.reply.includes('Cart Mass') && !res.reply.includes('Applied Force'),
    'Synthetic experiment has ZERO Newton Second Law contamination'
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. Live Parameter Dynamic Sensitivity
// ─────────────────────────────────────────────────────────────────────────────
console.log('\nTEST 6: Live Parameter Dynamic Sensitivity (Voltage 10V -> 20V)');
{
  const ohm10V = {
    experiment: { id: 'ohm', title: "Ohm's Law Circuit", formula: 'V = IR' },
    simulation: { parameters: [{ name: 'Voltage', value: 10, unit: 'V' }, { name: 'Resistance', value: 5, unit: 'Ω' }], derived: { current: 2, unit: 'A' } }
  };
  const ohm20V = {
    experiment: { id: 'ohm', title: "Ohm's Law Circuit", formula: 'V = IR' },
    simulation: { parameters: [{ name: 'Voltage', value: 20, unit: 'V' }, { name: 'Resistance', value: 5, unit: 'Ω' }], derived: { current: 4, unit: 'A' } }
  };

  const res10 = await generateChatResponse('What is the current?', ohm10V, [], 'en');
  const res20 = await generateChatResponse('What is the current?', ohm20V, [], 'en');

  assert(res10.reply.includes('Voltage = 10 V') && res10.reply.includes('current = 2 A'), 'AI dynamically reflected Voltage=10V / Current=2A');
  assert(res20.reply.includes('Voltage = 20 V') && res20.reply.includes('current = 4 A'), 'AI dynamically reflected Voltage=20V / Current=4A');
}

console.log('\n================================================================');
console.log(`REGRESSION SUITE RESULTS: ${passed} PASSED / ${passed + failed} TOTAL (${failed} FAILED)`);
console.log('================================================================\n');

if (failed > 0) process.exit(1);
else process.exit(0);
