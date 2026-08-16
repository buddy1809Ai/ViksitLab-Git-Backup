import { generateLocalChat } from './services/ai/localExperimentEngine.js';

console.log('══════════════════════════════════════════════════════════════════════');
console.log('VIKSITAI TIER 3 (OFFLINE LOCAL ENGINE) DYNAMIC REASONING VALIDATION');
console.log('══════════════════════════════════════════════════════════════════════\n');

const testCases = [
  {
    exp: { id: 'ohm', title: "Ohm's Law Circuit Lab", formula: 'V = I * R', theory: "Ohm's law states that current is proportional to voltage." },
    sim: { parameters: [{ name: 'Voltage (V)', value: 12, unit: 'V' }, { name: 'Resistance (R)', value: 4, unit: 'Ω' }], derived: { current: 3, unit: 'A' } },
    question: 'hii',
    lang: 'en'
  },
  {
    exp: { id: 'ohm', title: "Ohm's Law Circuit Lab", formula: 'V = I * R', theory: "Ohm's law states that current is proportional to voltage." },
    sim: { parameters: [{ name: 'Voltage (V)', value: 12, unit: 'V' }, { name: 'Resistance (R)', value: 4, unit: 'Ω' }], derived: { current: 3, unit: 'A' } },
    question: 'what is the current voltage?',
    lang: 'en'
  },
  {
    exp: { id: 'ohm', title: "Ohm's Law Circuit Lab", formula: 'V = I * R', theory: "Ohm's law states that current is proportional to voltage." },
    sim: { parameters: [{ name: 'Voltage (V)', value: 12, unit: 'V' }, { name: 'Resistance (R)', value: 4, unit: 'Ω' }], derived: { current: 3, unit: 'A' } },
    question: 'explain this in simple words',
    lang: 'en'
  },
  {
    exp: { id: 'ohm', title: "Ohm's Law Circuit Lab", formula: 'V = I * R', theory: "Ohm's law states that current is proportional to voltage." },
    sim: { parameters: [{ name: 'Voltage (V)', value: 12, unit: 'V' }, { name: 'Resistance (R)', value: 4, unit: 'Ω' }], derived: { current: 3, unit: 'A' } },
    question: 'give me an example',
    lang: 'en'
  },
  {
    exp: { id: 'titration', title: 'Acid-Base Titration Lab', formula: 'M1 * V1 = M2 * V2', theory: 'Neutralization occurs at equivalence point.' },
    sim: { parameters: [{ name: 'Titrant Volume', value: 25, unit: 'mL' }], derived: { pH: 7.0 } },
    question: 'What happens when I increase the main variable?',
    lang: 'en'
  },
  {
    exp: { id: 'plant_synth', title: 'Plant Transpiration Lab', formula: 'E = g * VPD', theory: 'Transpiration rate depends on atmospheric VPD and wind.' },
    sim: { parameters: [{ name: 'Wind Speed', value: 20, unit: 'km/h' }], derived: { rate: 6.2 } },
    question: 'Why does increasing wind speed affect the result?',
    lang: 'en'
  }
];

testCases.forEach((tc, idx) => {
  const res = generateLocalChat(tc.question, { experiment: tc.exp, simulation: tc.sim }, [], tc.lang);
  console.log(`[Tier 3 Test ${idx + 1}] Exp: "${tc.exp.title}" | Question: "${tc.question}"`);
  console.log(`Reply: "${res.reply}"\n`);
});
