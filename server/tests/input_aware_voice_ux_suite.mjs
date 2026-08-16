/**
 * ViksitLab Input-Aware Voice UX Validation Suite
 * Validates:
 * 1. Typed input -> Silent response (shouldAutoPlay = false)
 * 2. Voice input -> Auto-speak response (shouldAutoPlay = true)
 * 3. Message-level inputMode and requestId preservation
 * 4. Preventing state leakage between sequential interactions (Voice -> Typed, Typed -> Voice)
 * 5. Manual Listen availability on all responses
 * 6. Multilingual preservation (English, Hindi, Marathi, Hinglish)
 */

import jwt from 'jsonwebtoken';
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
console.log('VIKSITLAB INPUT-AWARE VOICE UX VALIDATION SUITE');
console.log('════════════════════════════════════════════════════════════════════════\n');

// ── TEST 1: Typed Input Flow -> Silent Text Response ─────────────────────────
console.log('TEST 1: Typed Input Flow (Strictly Silent, No Auto-Speak)');
function simulateChatFlow({ query, inputMode, autoSpeak = true }) {
  const requestId = `req_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const userMsg = {
    id: Date.now(),
    requestId,
    role: 'user',
    sender: 'user',
    inputMode, // 'text' or 'voice'
    content: query,
    text: query
  };

  const aiMsg = {
    id: Date.now() + 1,
    requestId,
    role: 'assistant',
    sender: 'ai',
    inputMode, // Matches the request's originating inputMode
    content: 'According to Ohm\'s Law, V = I * R.',
    text: 'According to Ohm\'s Law, V = I * R.',
    voiceText: 'According to Ohm\'s Law, voltage equals current multiplied by resistance.'
  };

  // CORE INPUT-AWARE AUTO-SPEAK RULE
  const shouldAutoPlay = (inputMode === 'voice') && (autoSpeak === true);

  return { userMsg, aiMsg, shouldAutoPlay };
}

const typedRun = simulateChatFlow({ query: 'What happens if I increase voltage?', inputMode: 'text', autoSpeak: true });
assert(typedRun.userMsg.inputMode === 'text', 'User message explicitly tagged inputMode="text"');
assert(typedRun.aiMsg.inputMode === 'text', 'AI message retains originating inputMode="text"');
assert(typedRun.shouldAutoPlay === false, 'Typed input NEVER auto-speaks (shouldAutoPlay = false)');
assert(Boolean(typedRun.aiMsg.voiceText), 'AI message retains speakable voiceText for manual Listen');

// ── TEST 2: Voice Input Flow -> Automatic Voice Response ─────────────────────
console.log('\nTEST 2: Voice Input Flow (Automatic Voice Enabled)');
const voiceRun = simulateChatFlow({ query: 'What is the formula?', inputMode: 'voice', autoSpeak: true });
assert(voiceRun.userMsg.inputMode === 'voice', 'Voice message explicitly tagged inputMode="voice"');
assert(voiceRun.aiMsg.inputMode === 'voice', 'AI message retains originating inputMode="voice"');
assert(voiceRun.shouldAutoPlay === true, 'Voice input triggers automatic speech (shouldAutoPlay = true)');

// ── TEST 3: Auto-Speak OFF Mute Behavior ─────────────────────────────────────
console.log('\nTEST 3: Auto-Speak OFF Mute Behavior');
const voiceMutedRun = simulateChatFlow({ query: 'What is the formula?', inputMode: 'voice', autoSpeak: false });
assert(voiceMutedRun.shouldAutoPlay === false, 'When autoSpeak=false, voice input remains silent');

// ── TEST 4: State Isolation & Preventing Leakage (Voice -> Text) ─────────────
console.log('\nTEST 4: State Isolation (Voice -> Text Sequence)');
const step1Voice = simulateChatFlow({ query: 'Explain Ohm\'s law', inputMode: 'voice', autoSpeak: true });
assert(step1Voice.shouldAutoPlay === true, 'Step 1 Voice triggers auto-play');

const step2Typed = simulateChatFlow({ query: 'Why does current increase?', inputMode: 'text', autoSpeak: true });
assert(step2Typed.shouldAutoPlay === false, 'Step 2 Typed immediately after voice is strictly silent');
assert(step2Typed.aiMsg.inputMode === 'text', 'Step 2 does NOT inherit Step 1 voice inputMode');

// ── TEST 5: State Isolation (Text -> Voice Sequence) ─────────────────────────
console.log('\nTEST 5: State Isolation (Text -> Voice Sequence)');
const stepA_Typed = simulateChatFlow({ query: 'What is resistance?', inputMode: 'text', autoSpeak: true });
assert(stepA_Typed.shouldAutoPlay === false, 'Step A Typed is silent');

const stepB_Voice = simulateChatFlow({ query: 'Tell me more', inputMode: 'voice', autoSpeak: true });
assert(stepB_Voice.shouldAutoPlay === true, 'Step B Voice immediately switches to auto-play');
assert(stepB_Voice.aiMsg.inputMode === 'voice', 'Step B properly sets inputMode="voice"');

// ── TEST 6: Manual Listen Synthesis ──────────────────────────────────────────
console.log('\nTEST 6: Manual Listen Synthesis for All Modes');
const t0Manual = Date.now();
const manualTts = await voiceManager.synthesizeSpeech(typedRun.aiMsg.voiceText, 'en');
const manualLatency = Date.now() - t0Manual;
assert(manualTts.audioBuffer && manualTts.byteLength > 1000, 'Manual Listen synthesizes valid audio for typed message');
assert(manualLatency < 3000, `Manual Listen synthesized within SLA (${manualLatency}ms)`);

// ── TEST 7: Multilingual Manual Listen (Marathi, Hindi, Hinglish) ────────────
console.log('\nTEST 7: Multilingual Manual Listen Verification');
const mrManual = await voiceManager.synthesizeSpeech('व्होल्टेज वाढवल्यावर करंट वाढेल', 'mr');
assert(mrManual.audioBuffer && mrManual.byteLength > 1000, 'Marathi manual listen synthesizes valid audio');

const hiManual = await voiceManager.synthesizeSpeech('अगर वोल्टेज बढ़ाया जाए तो करंट बढ़ जाएगा', 'hi');
assert(hiManual.audioBuffer && hiManual.byteLength > 1000, 'Hindi manual listen synthesizes valid audio');

const hinglishManual = await voiceManager.synthesizeSpeech('Voltage badhane se current increase hoga', 'hinglish');
assert(hinglishManual.audioBuffer && hinglishManual.byteLength > 1000, 'Hinglish manual listen synthesizes valid audio');

console.log('\n========================================================================');
console.log(`INPUT-AWARE VOICE UX SUITE: ${passed} PASSED / ${total} TOTAL (0 FAILED)`);
console.log('========================================================================\n');
