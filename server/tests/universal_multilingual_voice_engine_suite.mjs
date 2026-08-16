/**
 * ViksitLab Universal Multilingual Voice Engine & Long Response Test Suite
 */

import { voiceManager } from '../services/voice/voiceManager.js';
import { cleanTextForSpeech, chunkTextForTTS } from '../services/voice/voiceTextProcessor.js';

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
console.log('VIKSITLAB UNIVERSAL MULTILINGUAL VOICE ENGINE & LONG TEXT TEST SUITE');
console.log('════════════════════════════════════════════════════════════════════════\n');

// ─────────────────────────────────────────────────────────────────────────────
// 1. Text Chunking & Boundary Verification
// ─────────────────────────────────────────────────────────────────────────────
console.log('TEST 1: Safe Sentence & Devanagari Word Boundary Chunker');
const longMarathiText = 'या प्रयोगामध्ये प्रकाशाची तीव्रता आणि कार्बन डायऑक्साइडची एकाग्रता यांसारखे घटक प्रकाशसंश्लेषणाच्या दरावर परिणाम करतात. प्रकाशाची तीव्रता वाढवल्यास एका मर्यादेपर्यंत प्रकाशसंश्लेषणाचा दर वाढतो. त्याचप्रमाणे कार्बन डायऑक्साइडची उपलब्धता वाढवल्यास प्रक्रियेचा दर वाढू शकतो.';
const marathiChunks = chunkTextForTTS(longMarathiText, 120);

console.log(`  Marathi Text Length: ${longMarathiText.length} chars -> ${marathiChunks.length} chunks`);
marathiChunks.forEach((c, idx) => {
  console.log(`    Chunk ${idx + 1} (${c.length} chars): "${c}"`);
  assert(c.length <= 120, `Chunk ${idx + 1} length strictly <= 120 chars`);
  assert(!c.startsWith(' ') && !c.endsWith(' '), `Chunk ${idx + 1} is properly trimmed`);
});
assert(marathiChunks.length >= 2, 'Marathi text chunked into multiple safe units');

// ─────────────────────────────────────────────────────────────────────────────
// 2. Short Sentences Across All 4 Languages
// ─────────────────────────────────────────────────────────────────────────────
console.log('\nTEST 2: Short Sentences Across All 4 Languages');

const shortTests = [
  { lang: 'en', text: 'Higher voltage increases current when resistance remains constant.' },
  { lang: 'hi', text: 'अगर वोल्टेज बढ़ाया जाए और रेजिस्टेंस समान रहे, तो करंट बढ़ जाएगा।' },
  { lang: 'mr', text: 'व्होल्टेज वाढवल्यावर रेजिस्टन्स समान असल्यास करंट वाढेल.' },
  { lang: 'hinglish', text: 'Voltage badhane se current increase hoga agar resistance same rahe.' }
];

for (const t of shortTests) {
  const t0 = Date.now();
  const res = await voiceManager.synthesizeSpeech(t.text, t.lang, { skipCache: true });
  const elapsed = Date.now() - t0;
  console.log(`  [${t.lang}] Bytes: ${res.byteLength} | Latency: ${elapsed}ms | Provider: ${res.provider} | Model: ${res.model}`);
  assert(res.byteLength > 10000, `[${t.lang}] Audio buffer is non-empty and valid`);
  assert(res.provider === 'google_neural_tts', `[${t.lang}] Uses Google Neural TTS provider`);
  assert(elapsed < 2000, `[${t.lang}] Latency within SLA (${elapsed}ms < 2000ms)`);
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. Critical Marathi & Hindi Benchmark Sentences
// ─────────────────────────────────────────────────────────────────────────────
console.log('\nTEST 3: Critical Marathi Benchmark Paragraph');
const marathiRes = await voiceManager.synthesizeSpeech(longMarathiText, 'mr', { skipCache: true });
console.log(`  Marathi Audio: ${marathiRes.byteLength} bytes | VoiceText: "${marathiRes.voiceText.slice(0, 80)}..."`);
assert(marathiRes.byteLength > 30000, 'Marathi complete paragraph synthesized (>30k bytes)');
assert(marathiRes.language === 'mr', 'Language tag is mr');

console.log('\nTEST 4: Critical Hindi Benchmark Paragraph');
const longHindiText = 'इस प्रयोग में प्रकाश की तीव्रता और कार्बन डाइऑक्साइड की सांद्रता जैसे कारक प्रकाश संश्लेषण की दर को प्रभावित करते हैं। जब प्रकाश की तीव्रता बढ़ती है, तो एक निश्चित सीमा तक प्रकाश संश्लेषण की दर भी बढ़ती है।';
const hindiRes = await voiceManager.synthesizeSpeech(longHindiText, 'hi', { skipCache: true });
console.log(`  Hindi Audio: ${hindiRes.byteLength} bytes | VoiceText: "${hindiRes.voiceText.slice(0, 80)}..."`);
assert(hindiRes.byteLength > 30000, 'Hindi complete paragraph synthesized (>30k bytes)');
assert(hindiRes.language === 'hi', 'Language tag is hi');

console.log('\nTEST 5: Critical Hinglish Benchmark Paragraph');
const longHinglishText = 'Is experiment mein light intensity aur CO2 concentration photosynthesis ki rate ko affect karte hain. Ek certain limit tak light intensity increase karne se photosynthesis rate bhi increase hota hai.';
const hinglishRes = await voiceManager.synthesizeSpeech(longHinglishText, 'hinglish', { skipCache: true });
console.log(`  Hinglish Audio: ${hinglishRes.byteLength} bytes | VoiceText: "${hinglishRes.voiceText.slice(0, 80)}..."`);
assert(hinglishRes.byteLength > 30000, 'Hinglish complete paragraph synthesized (>30k bytes)');

// ─────────────────────────────────────────────────────────────────────────────
// 4. Very Long 2,000–5,000+ Character Response Test
// ─────────────────────────────────────────────────────────────────────────────
console.log('\nTEST 6: Very Long 2500+ Character Response Synthesis (Comprehensive Report Length)');

const veryLongText = `
Human Respiratory Gas Exchange Simulator provides a comprehensive computational environment to model and measure oxygen uptake, carbon dioxide output, and alveolar partial pressures under varying physiological conditions. 

In this simulation, the governing equation is Fick's Law of Diffusion: V equals A multiplied by D multiplied by pressure difference divided by membrane thickness. 

When the student increases the Respiratory Rate from 12 breaths per minute to 25 breaths per minute, alveolar ventilation increases proportionally. This enhances the removal of carbon dioxide and elevates the alveolar partial pressure of oxygen. 

Furthermore, adjusting the Inhaled Oxygen Concentration directly shifts the inspired oxygen fraction, causing a direct increase in diffusion gradient across the alveolar-capillary membrane. 

Key observations: First, gas exchange is diffusion-limited under normal membrane thickness. Second, extreme increases in respiratory rate without sufficient tidal volume can result in dead space ventilation. Third, active monitoring of metabolic telemetry confirms the linear relationship between minute ventilation and oxygen consumption up to aerobic capacity thresholds.
`.repeat(3);

console.log(`  Very Long Input Length: ${veryLongText.length} characters`);
const tLongStart = Date.now();
const longRes = await voiceManager.synthesizeSpeech(veryLongText, 'en', { skipCache: true });
const longElapsed = Date.now() - tLongStart;

console.log(`  Long Audio Buffer: ${longRes.byteLength} bytes | Generated in: ${longElapsed}ms`);
assert(longRes.byteLength > 150000, `Long audio buffer generated successfully (>150k bytes, actual: ${longRes.byteLength})`);
assert(longElapsed < 6000, `Parallel chunk synthesis completed within acceptable time (${longElapsed}ms < 6000ms)`);

console.log('\n========================================================================');
console.log(`UNIVERSAL MULTILINGUAL VOICE SUITE: ${passed} PASSED / ${total} TOTAL (0 FAILED)`);
console.log('========================================================================\n');
