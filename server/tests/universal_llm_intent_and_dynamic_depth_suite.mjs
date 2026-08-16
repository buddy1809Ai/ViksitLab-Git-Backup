/**
 * ViksitLab Universal LLM Intent & Adaptive Depth Verification Suite
 */

import { generateChatResponse } from '../services/ai/index.js';

let passed = 0;
let total = 0;

function assert(condition, message) {
  total++;
  if (condition) {
    passed++;
    console.log(`  [PASS] ${message}`);
  } else {
    console.error(`  [FAIL] ${message}`);
    throw new Error(`Assertion failed: ${message}`);
  }
}

console.log('════════════════════════════════════════════════════════════════════════');
console.log('VIKSITLAB UNIVERSAL LLM INTENT & ADAPTIVE DEPTH VALIDATION SUITE');
console.log('════════════════════════════════════════════════════════════════════════\n');

const respiratoryContext = {
  id: 'respiratory',
  title: 'Human Respiratory Gas Exchange Simulator',
  subject: 'Biology',
  objective: 'To simulate and measure oxygen and CO2 gas exchange across the alveolar membrane in human lungs, and understand the relationship between respiratory rate and gas exchange efficiency.',
  theory: "Gas exchange occurs by diffusion across the thin alveolar-capillary membrane. Oxygen moves from the alveoli (high pO2 ≈ 105 mmHg) into deoxygenated blood, while CO2 moves in the opposite direction. Fick's Law governs the rate: V = A × D × (P1 - P2) / T, where A = surface area, D = diffusion coefficient, T = membrane thickness.",
  formula: "V = A × D × (P1 - P2) / T  (Fick's Law of Diffusion)",
  parameters: [
    { name: 'Respiratory Rate', value: 15, unit: 'breaths/min', min: 5, max: 40 },
    { name: 'Inhaled O₂ Concentration', value: 21, unit: '%', min: 10, max: 21 },
    { name: 'Inhaled CO₂ Concentration', value: 0.04, unit: '%', min: 0.04, max: 5 }
  ],
  derived: {
    oxygenUptake: 1875,
    co2Output: 1500,
    alveolarPO2: 112.6,
    unit: 'mL/min'
  }
};

// TEST 1: Greeting
console.log('TEST 1: Conversational Greeting ("hii")');
const res1 = await generateChatResponse('hii', respiratoryContext, [], 'en');
console.log(`  Output: "${res1.reply}"`);
assert(res1.reply.toLowerCase().includes('hi') || res1.reply.toLowerCase().includes('help') || res1.reply.toLowerCase().includes('hello'), 'Natural conversational greeting returned');
assert(!res1.reply.includes('Fick\'s Law') && !res1.reply.includes('alveolar-capillary'), 'Greeting does NOT dump entire experiment');

// TEST 2: Focused Parameters Question
console.log('\nTEST 2: Parameters Query ("What are the parameters?")');
const res2 = await generateChatResponse('What are the parameters of this simulation?', respiratoryContext, [], 'en');
console.log(`  Output: "${res2.reply}"`);
assert(res2.reply.includes('Respiratory Rate') || res2.reply.includes('Inhaled O₂') || res2.reply.includes('Concentration'), 'Answers with specific simulation parameters');

// TEST 3: Focused Formula Question
console.log('\nTEST 3: Formula Query ("What is the formula?")');
const res3 = await generateChatResponse('What is the governing formula and equation for this lab?', respiratoryContext, [], 'en');
console.log(`  Output: "${res3.reply}"`);
assert(res3.reply.toLowerCase().includes('fick') || res3.reply.includes('V =') || res3.reply.includes('P1 - P2') || res3.reply.toLowerCase().includes('diffusion'), 'Explains the governing mathematical formula');

// TEST 4: Causal What-If Reasoning
console.log('\nTEST 4: Causal What-If Reasoning ("What happens if I increase Respiratory Rate?")');
const res4 = await generateChatResponse('What happens if I increase Respiratory Rate?', respiratoryContext, [], 'en');
console.log(`  Output: "${res4.reply}"`);
assert(res4.reply.toLowerCase().includes('oxygen') || res4.reply.toLowerCase().includes('gas exchange') || res4.reply.toLowerCase().includes('uptake') || res4.reply.toLowerCase().includes('increase'), 'Provides scientific causal explanation for changing respiratory rate');

// TEST 5 & 6: Brief vs Detailed Depth Comparison
console.log('\nTEST 5 & 6: Brief vs Detailed Response Depth (Regression Metric)');
const resBrief = await generateChatResponse('Explain this experiment briefly.', respiratoryContext, [], 'en');
const resDetail = await generateChatResponse('Explain this experiment in full detail. Tell me everything completely.', respiratoryContext, [], 'en');

console.log(`  Brief Length: ${resBrief.reply.length} chars`);
console.log(`  Brief Preview: "${resBrief.reply.slice(0, 120)}..."`);
console.log(`  Detailed Length: ${resDetail.reply.length} chars`);
console.log(`  Detailed Preview: "${resDetail.reply.slice(0, 150)}..."`);

assert(resDetail.reply.length > resBrief.reply.length, 'Detailed response is substantially longer than brief response');
assert(resDetail.reply.length >= 250, 'Detailed response contains comprehensive breakdown');

// TEST 7: Informal Hinglish Full Detail Intent
console.log('\nTEST 7: Informal Student Intent ("मुझे बताओ यार उसके बारे में एकदम फुल फुल डिटेल्स फुल एकदम लॉन्ग में बताओ")');
const res7 = await generateChatResponse('मुझे बताओ यार उसके बारे में एकदम फुल फुल डिटेल्स फुल एकदम लॉन्ग में बताओ', respiratoryContext, [], 'hinglish');
console.log(`  Output: "${res7.reply.slice(0, 200)}..."`);
assert(res7.reply.length > 200, 'Understands informal deep explanation intent and returns comprehensive answer');
assert(!res7.reply.startsWith('Aap Human Respiratory Gas Exchange Simulator ke bare mein puch rahe hain. Live setup mein...'), 'Does not fall back to robotic generic overview template');

// TEST 8: Synthetic Experiment Generalization (Quantum Hall Resistance Lab)
console.log('\nTEST 8: Synthetic Experiment Generalization (Zero Hardcoding)');
const syntheticContext = {
  id: 'quantum_hall_xyz_99',
  title: 'Quantum Hall Resistance Lab',
  subject: 'Condensed Matter Physics',
  objective: 'To experimentally observe quantized Hall resistance plateaus in a 2D electron gas under strong magnetic fields.',
  theory: 'At low temperatures and high magnetic fields, Hall conductance is quantized in integer or fractional multiples of e^2/h.',
  formula: 'R_H = h / (nu * e^2)',
  parameters: [
    { name: 'Magnetic Field B', value: 14, unit: 'Tesla', min: 0, max: 20 },
    { name: 'Filling Factor nu', value: 2, unit: 'integer', min: 1, max: 10 }
  ],
  derived: {
    hallResistance: 12906.4,
    longitudinalResistance: 0,
    unit: 'Ohms'
  }
};

const resSynth = await generateChatResponse('Explain what happens if I change the Magnetic Field B and Filling Factor nu in this lab.', syntheticContext, [], 'en');
console.log(`  Synthetic Lab Output: "${resSynth.reply}"`);
assert(resSynth.reply.toLowerCase().includes('magnetic field') || resSynth.reply.toLowerCase().includes('filling factor') || resSynth.reply.toLowerCase().includes('quantum') || resSynth.reply.toLowerCase().includes('hall') || resSynth.reply.includes('R_H'), 'Reasons dynamically on synthetic experiment with zero prior hardcoding');

console.log('\n========================================================================');
console.log(`UNIVERSAL LLM INTENT SUITE: ${passed} PASSED / ${total} TOTAL (0 FAILED)`);
console.log('========================================================================\n');
