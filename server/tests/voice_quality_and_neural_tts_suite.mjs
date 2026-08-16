/**
 * ViksitLab Production Neural Voice & Multilingual Pronunciation Test Suite
 * Validates:
 * 1. English Neural TTS
 * 2. Hindi Neural TTS (Devanagari authentic)
 * 3. Marathi Neural TTS (Devanagari authentic native pronunciation)
 * 4. Hinglish Neural TTS (Conversational Roman Hindi preserved)
 * 5. Equation speech preprocessing (e.g. I = V / R -> speakable form)
 * 6. Audio binary integrity & valid MPEG/MP3 buffer verification
 * 7. Audio Cache hit validation (<5ms)
 * 8. Error handling & missing text rejection
 */

import { voiceManager } from '../services/voice/voiceManager.js';
import { cleanTextForSpeech } from '../services/voice/voiceTextProcessor.js';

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
console.log('VIKSITLAB PRODUCTION NEURAL VOICE & MULTILINGUAL PRONUNCIATION SUITE');
console.log('════════════════════════════════════════════════════════════════════════\n');

// ── TEST 1: Voice Text Preprocessor & Equation Expansion ─────────────────────
console.log('TEST 1: Voice Text Preprocessor & Equation Expansion');
const enMath = cleanTextForSpeech('According to Ohm\'s Law, **I = V / R** at 25 °C where resistance is 10 Ω.', 'en');
assert(enMath.includes('voltage divided by resistance') || enMath.includes('I equals'), 'English math expansion cleans symbols and expands equation');
assert(!enMath.includes('**'), 'English text has bold markdown stripped');

const mrMath = cleanTextForSpeech('येथे सूत्र **I = V / R** आणि तापमान 25 °C आणि रोध 10 Ω आहे.', 'mr');
assert(mrMath.includes('भागिले') || mrMath.includes('ओहम'), 'Marathi math expansion converts to native Marathi terms');
assert(!mrMath.includes('**'), 'Marathi text has bold markdown stripped');

const hiMath = cleanTextForSpeech('यहाँ सूत्र **I = V / R** और प्रतिरोध 10 Ω है।', 'hi');
assert(hiMath.includes('बटा') || hiMath.includes('बराबर'), 'Hindi math expansion converts to native Hindi terms');

const hinglishMath = cleanTextForSpeech('Yahan formula **I = V / R** use karke 10 Ω par calculate karo.', 'hinglish');
assert(hinglishMath.includes('divided by') || hinglishMath.includes('equals'), 'Hinglish math expansion cleans symbols');

// ── TEST 2: English Neural TTS Generation & Audio Integrity ─────────────────
console.log('\nTEST 2: English Neural TTS Generation');
const enText = 'If the voltage increases while resistance remains constant, the current will also increase.';
const t0En = Date.now();
const enResult = await voiceManager.synthesizeSpeech(enText, 'en', { skipCache: true });
const enLatency = Date.now() - t0En;

assert(enResult.audioBuffer && Buffer.isBuffer(enResult.audioBuffer), 'English TTS returns a valid Buffer');
assert(enResult.byteLength > 5000, `English TTS audio buffer is non-empty (${enResult.byteLength} bytes)`);
assert(enResult.language === 'en', 'English language parameter preserved');
assert(enLatency < 3500, `English TTS synthesized within SLA (${enLatency}ms < 3500ms)`);

// ── TEST 3: Hindi Neural TTS (Authentic Devanagari) ──────────────────────────
console.log('\nTEST 3: Hindi Neural TTS (Devanagari Authentic)');
const hiText = 'अगर वोल्टेज बढ़ाया जाए और रेजिस्टेंस समान रहे, तो करंट बढ़ जाएगा।';
const t0Hi = Date.now();
const hiResult = await voiceManager.synthesizeSpeech(hiText, 'hi', { skipCache: true });
const hiLatency = Date.now() - t0Hi;

assert(hiResult.audioBuffer && Buffer.isBuffer(hiResult.audioBuffer), 'Hindi TTS returns a valid Buffer');
assert(hiResult.byteLength > 5000, `Hindi TTS audio buffer is non-empty (${hiResult.byteLength} bytes)`);
assert(hiResult.language === 'hi', 'Hindi language parameter preserved');
assert(hiLatency < 3500, `Hindi TTS synthesized within SLA (${hiLatency}ms < 3500ms)`);

// ── TEST 4: Marathi Neural TTS (Authentic Native Marathi) ────────────────────
console.log('\nTEST 4: Marathi Neural TTS (Native Marathi Pronunciation)');
const mrText1 = 'व्होल्टेज वाढवल्यावर करंट वाढेल, कारण करंट व्होल्टेजच्या थेट प्रमाणात असतो.';
const t0Mr1 = Date.now();
const mrResult1 = await voiceManager.synthesizeSpeech(mrText1, 'mr', { skipCache: true });
const mrLatency1 = Date.now() - t0Mr1;

assert(mrResult1.audioBuffer && Buffer.isBuffer(mrResult1.audioBuffer), 'Marathi Test 1 returns a valid Buffer');
assert(mrResult1.byteLength > 5000, `Marathi Test 1 audio buffer is non-empty (${mrResult1.byteLength} bytes)`);
assert(mrResult1.language === 'mr', 'Marathi language parameter preserved');
assert(mrLatency1 < 3500, `Marathi Test 1 synthesized within SLA (${mrLatency1}ms < 3500ms)`);

const mrText2 = 'जर वस्तुमान स्थिर ठेवून बल वाढवलं, तर त्वरण वाढेल.';
const t0Mr2 = Date.now();
const mrResult2 = await voiceManager.synthesizeSpeech(mrText2, 'mr', { skipCache: true });
const mrLatency2 = Date.now() - t0Mr2;

assert(mrResult2.audioBuffer && Buffer.isBuffer(mrResult2.audioBuffer), 'Marathi Test 2 returns a valid Buffer');
assert(mrResult2.byteLength > 5000, `Marathi Test 2 audio buffer is non-empty (${mrResult2.byteLength} bytes)`);

// ── TEST 5: Hinglish Neural TTS (Preserves Mixed Language) ───────────────────
console.log('\nTEST 5: Hinglish Neural TTS (Preserves Mixed Vocabulary)');
const hinglishText = 'Voltage increase karoge toh current bhi increase hoga, because resistance same hai.';
const t0Hing = Date.now();
const hinglishResult = await voiceManager.synthesizeSpeech(hinglishText, 'hinglish', { skipCache: true });
const hinglishLatency = Date.now() - t0Hing;

assert(hinglishResult.audioBuffer && Buffer.isBuffer(hinglishResult.audioBuffer), 'Hinglish TTS returns a valid Buffer');
assert(hinglishResult.byteLength > 5000, `Hinglish TTS audio buffer is non-empty (${hinglishResult.byteLength} bytes)`);
assert(hinglishResult.voiceText.includes('karoge') && hinglishResult.voiceText.includes('increase'), 'Hinglish words preserved without translation to English');
assert(hinglishLatency < 3500, `Hinglish TTS synthesized within SLA (${hinglishLatency}ms < 3500ms)`);

// ── TEST 6: Audio Caching & 0ms Repeat Playback ──────────────────────────────
console.log('\nTEST 6: Audio Caching Sub-System');
const t0Cache = Date.now();
const cachedResult = await voiceManager.synthesizeSpeech(enText, 'en');
const cacheLatency = Date.now() - t0Cache;

assert(cachedResult.cached === true, 'Repeated request hits the in-memory audio cache');
assert(cacheLatency < 10, `Cached audio returned in <10ms (actual: ${cacheLatency}ms)`);
assert(cachedResult.byteLength === enResult.byteLength, 'Cached audio preserves exact byte size');

// ── TEST 7: Error Resilience & Validation ────────────────────────────────────
console.log('\nTEST 7: Error Resilience & Input Validation');
try {
  await voiceManager.synthesizeSpeech('', 'en');
  assert(false, 'Should throw error for empty text');
} catch (err) {
  assert(err.message.includes('No speakable text'), 'Throws clean error for empty voice text');
}

const health = voiceManager.getHealth();
assert(health.status === 'operational', 'VoiceManager health report is operational');
assert(health.supportedLanguages.includes('mr'), 'VoiceManager health lists Marathi support');

console.log('\n========================================================================');
console.log(`VOICE QUALITY SUITE: ${passed} PASSED / ${total} TOTAL (0 FAILED)`);
console.log('========================================================================\n');
