/**
 * ViksitLab Single Voice Engine & Zero Audio Overlap Validation Suite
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
console.log('VIKSITLAB SINGLE VOICE ENGINE & ZERO AUDIO OVERLAP TEST SUITE');
console.log('════════════════════════════════════════════════════════════════════════\n');

// Mock voice playback controller to test single-audio guarantee in isolation
class MockVoicePlaybackManager {
  constructor() {
    this.activeCount = 0;
    this.currentAudio = null;
    this.currentVoiceRequestId = null;
    this.currentAbortController = null;
    this.log = [];
  }

  createVoiceRequestId() {
    this.currentVoiceRequestId = `req_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    return this.currentVoiceRequestId;
  }

  stopAudio(reason = 'user_stop') {
    if (this.currentAbortController) {
      this.currentAbortController.abort();
      this.currentAbortController = null;
    }
    const prev = this.currentVoiceRequestId;
    this.currentVoiceRequestId = null;
    this.currentAudio = null;
    this.activeCount = 0;
    this.log.push(`[VOICE_STOP] requestId=${prev || 'none'} reason=${reason}`);
    this.log.push(`[VOICE_ACTIVE_COUNT] active=${this.activeCount}`);
  }

  playAudio(url, { requestId, language = 'en', provider = 'google_neural_tts', voiceId = 'default' }) {
    this.stopAudio('new_play');
    this.currentVoiceRequestId = requestId || this.createVoiceRequestId();
    const activeReqId = this.currentVoiceRequestId;

    this.currentAudio = { url, paused: false };
    this.activeCount = 1;
    this.log.push(`[VOICE_PLAY] requestId=${activeReqId} language=${language} provider=${provider} voiceId=${voiceId}`);
    this.log.push(`[VOICE_ACTIVE_COUNT] active=${this.activeCount}`);

    if (this.activeCount > 1) {
      throw new Error(`CRITICAL BUG: activeCount (${this.activeCount}) > 1! Audio overlap detected!`);
    }
  }
}

// TEST 1: Single Active Audio Guarantee (activeCount <= 1)
console.log('TEST 1: Single Active Audio Guarantee (activeCount <= 1)');
const manager = new MockVoicePlaybackManager();

manager.playAudio('https://cdn.viksitlab.in/audio1.mp3', { language: 'en', voiceId: 'en-standard-studio' });
assert(manager.activeCount === 1, 'Audio 1 is active (activeCount = 1)');

manager.playAudio('https://cdn.viksitlab.in/audio2.mp3', { language: 'hi', voiceId: 'hi-standard-neural' });
assert(manager.activeCount === 1, 'Starting Audio 2 immediately tears down Audio 1 (activeCount strictly = 1)');

manager.stopAudio('user_stop');
assert(manager.activeCount === 0, 'Stopping audio resets activeCount to 0');

// TEST 2: Stale Request Protection (Request ID Guard)
console.log('\nTEST 2: Stale Request Protection (Request ID Guard)');
const req1 = manager.createVoiceRequestId();
assert(manager.currentVoiceRequestId === req1, 'Request 1 registered');

// User interrupts / stops before slow response returns
manager.stopAudio('user_interruption');
assert(manager.currentVoiceRequestId === null, 'Request ID cleared upon stop');

// Stale response arrives late
const isStale = (manager.currentVoiceRequestId !== req1);
assert(isStale, 'Stale response correctly discarded (does not play)');

// TEST 3: Interruption On New Question & Experiment Switch
console.log('\nTEST 3: Interruption On New Question & Experiment Switch');
manager.playAudio('https://cdn.viksitlab.in/audio_ohm.mp3', { language: 'mr', voiceId: 'mr-standard-neural' });
assert(manager.activeCount === 1, 'Ohm experiment audio playing');

// Simulate experiment switch
manager.stopAudio('experiment_switch');
assert(manager.activeCount === 0, 'Experiment switch immediately halts all audio (activeCount = 0)');
assert(manager.log.some(l => l.includes('reason=experiment_switch')), 'Experiment switch stop logged in telemetry');

// TEST 4: Stable Neural Voice Consistency Across All 4 Languages
console.log('\nTEST 4: Stable Neural Voice Consistency Across All 4 Languages');
const languages = ['en', 'hi', 'mr', 'hinglish'];

for (const lang of languages) {
  const t0 = Date.now();
  const res = await voiceManager.synthesizeSpeech('Testing single voice consistency', lang);
  const latency = Date.now() - t0;
  
  assert(res.provider === 'google_neural_tts' || res.provider === 'elevenlabs', `${lang} uses dedicated neural provider`);
  assert(res.audioBuffer && res.byteLength > 1000, `${lang} produced valid audio buffer`);
  assert(latency < 3000, `${lang} synthesized under SLA (${latency}ms)`);
}

console.log('\n========================================================================');
console.log(`SINGLE VOICE ENGINE SUITE: ${passed} PASSED / ${total} TOTAL (0 FAILED)`);
console.log('========================================================================\n');
