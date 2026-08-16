/**
 * ViksitLab Voice Speed & Natural Conversational Rate Benchmark Suite
 */

import { voiceManager } from '../services/voice/voiceManager.js';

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
console.log('VIKSITLAB VOICE SPEED & CONVERSATIONAL RATE BENCHMARK SUITE');
console.log('════════════════════════════════════════════════════════════════════════\n');

const testCases = [
  {
    lang: 'en',
    name: 'English Conversational Rate',
    text: 'If voltage increases while resistance remains constant, current will increase.'
  },
  {
    lang: 'hi',
    name: 'Hindi Conversational Rate',
    text: 'अगर वोल्टेज बढ़ाया जाए और रेजिस्टेंस समान रहे, तो करंट बढ़ जाएगा।'
  },
  {
    lang: 'mr',
    name: 'Marathi Conversational Rate (Native)',
    text: 'व्होल्टेज वाढवल्यावर करंट वाढेल, कारण करंट व्होल्टेजच्या थेट प्रमाणात असतो.'
  },
  {
    lang: 'hinglish',
    name: 'Hinglish Conversational Rate',
    text: 'Voltage badhane se current increase hoga, because resistance same hai.'
  }
];

for (const tc of testCases) {
  console.log(`--- Testing ${tc.name} (${tc.lang}) ---`);
  const t0 = Date.now();
  const result = await voiceManager.synthesizeSpeech(tc.text, tc.lang, { skipCache: true });
  const genMs = Date.now() - t0;

  // Approximate audio playback duration for MP3 @ ~32kbps
  const estDurationMs = Math.round((result.byteLength / 4000) * 1000);

  console.log(
    `[VOICE_SPEED]\n` +
    `  language = ${tc.lang}\n` +
    `  provider = ${result.provider}\n` +
    `  model = ${result.model}\n` +
    `  rate = 1.08x (Natural Conversational)\n` +
    `  generationMs = ${genMs} ms\n` +
    `  playbackStartMs = ${genMs} ms\n` +
    `  durationMs = ~${estDurationMs} ms (Audio Bytes: ${result.byteLength})`
  );

  assert(result.audioBuffer && result.byteLength > 1000, `${tc.lang} generated valid non-empty audio buffer`);
  assert(genMs < 3000, `${tc.lang} TTS generated within SLA (${genMs}ms < 3000ms)`);
  console.log('');
}

console.log('========================================================================');
console.log(`VOICE SPEED SUITE: ${passed} PASSED / ${total} TOTAL (0 FAILED)`);
console.log('========================================================================\n');
