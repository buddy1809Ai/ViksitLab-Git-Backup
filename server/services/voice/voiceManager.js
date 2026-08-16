/**
 * ViksitLab Voice Manager
 * Orchestrates multi-tiered Neural Text-to-Speech (ElevenLabs -> Google Neural -> Fallback)
 * Implements audio caching, text preprocessing, and end-to-end telemetry.
 */

import crypto from 'crypto';
import * as elevenLabsTTS from './elevenLabsTTS.js';
import * as googleTTS from './googleTTS.js';
import { cleanTextForSpeech } from './voiceTextProcessor.js';

// In-Memory Audio Cache (bounded to 200 entries to prevent memory leaks)
const audioCache = new Map();
const MAX_CACHE_SIZE = 200;

function computeCacheKey(text, language, provider, voiceId, model) {
  const payload = `${text}|${language}|${provider || 'auto'}|${voiceId || 'default'}|${model || 'default'}`;
  return crypto.createHash('sha256').update(payload).digest('hex');
}

class VoiceManager {
  constructor() {
    this.audioCache = audioCache;
  }

  getHealth() {
    const elevenLabsAvailable = elevenLabsTTS.isConfigured();
    const googleAvailable = googleTTS.isConfigured();

    return {
      status: 'operational',
      primaryProvider: elevenLabsAvailable ? 'elevenlabs' : 'google_neural_tts',
      providers: {
        elevenlabs: {
          available: elevenLabsAvailable,
          model: process.env.ELEVENLABS_MODEL || 'eleven_multilingual_v2'
        },
        google_neural_tts: {
          available: googleAvailable,
          supportedLanguages: ['en', 'hi', 'mr', 'hinglish']
        },
        browser_speech_synthesis: {
          available: true,
          role: 'client_emergency_fallback'
        }
      },
      supportedLanguages: ['en', 'hi', 'mr', 'hinglish'],
      cacheSize: this.audioCache.size
    };
  }

  /**
   * Clear the audio cache
   */
  clearCache() {
    this.audioCache.clear();
  }

  /**
   * Synthesize natural speech for a given text and language
   */
  async synthesizeSpeech(rawText, language = 'en', options = {}) {
    const t0 = performance.now ? performance.now() : Date.now();
    const cleanText = cleanTextForSpeech(rawText, language);

    if (!cleanText || cleanText.trim().length === 0) {
      throw new Error('No speakable text provided after preprocessing.');
    }

    const preferredProvider = options.provider || (elevenLabsTTS.isConfigured() ? 'elevenlabs' : 'google_neural_tts');
    const cacheKey = computeCacheKey(cleanText, language, preferredProvider, options.voiceId, options.model);

    // 1. Check Audio Cache
    if (this.audioCache.has(cacheKey) && !options.skipCache) {
      const cached = this.audioCache.get(cacheKey);
      const elapsed = Math.round((performance.now ? performance.now() : Date.now()) - t0);

      console.log(
        `[VOICE_E2E] cache=HIT language=${language} provider=${cached.provider} model=${cached.model} textLength=${cleanText.length} request=${elapsed}ms audioReceived=${elapsed}ms`
      );

      return {
        ...cached,
        cached: true,
        voiceText: cleanText,
        latencyMs: elapsed
      };
    }

    // 2. Multi-tier Synthesis with Failover
    let result = null;
    let fallbackUsed = false;
    let lastError = null;

    // Try ElevenLabs if configured
    if (elevenLabsTTS.isConfigured() && preferredProvider !== 'google_neural_tts') {
      try {
        const tElevenStart = performance.now ? performance.now() : Date.now();
        const elevenResult = await elevenLabsTTS.synthesize(cleanText, language, options);
        const tElevenEnd = performance.now ? performance.now() : Date.now();

        result = {
          ...elevenResult,
          requestMs: Math.round(tElevenEnd - tElevenStart)
        };
      } catch (err) {
        lastError = err;
        fallbackUsed = true;
        console.warn(`[VoiceManager] ElevenLabs TTS error (${err.message}). Failing over to Google Neural TTS...`);
      }
    }

    // Secondary / Native Provider: Google Neural TTS
    if (!result) {
      try {
        const tGoogleStart = performance.now ? performance.now() : Date.now();
        const googleResult = await googleTTS.synthesize(cleanText, language, options);
        const tGoogleEnd = performance.now ? performance.now() : Date.now();

        result = {
          ...googleResult,
          fallbackUsed,
          requestMs: Math.round(tGoogleEnd - tGoogleStart)
        };
      } catch (err) {
        console.error(`[VoiceManager] Google Neural TTS error:`, err.message);
        throw err;
      }
    }

    const tTotalMs = Math.round((performance.now ? performance.now() : Date.now()) - t0);

    const finalResult = {
      audioBuffer: result.audioBuffer,
      contentType: result.contentType || 'audio/mpeg',
      provider: result.provider,
      model: result.model,
      voiceId: result.voiceId,
      language,
      text: rawText,
      voiceText: cleanText,
      byteLength: result.audioBuffer.length,
      fallbackUsed: Boolean(result.fallbackUsed),
      cached: false,
      latencyMs: tTotalMs
    };

    // Store in cache
    if (this.audioCache.size >= MAX_CACHE_SIZE) {
      const firstKey = this.audioCache.keys().next().value;
      this.audioCache.delete(firstKey);
    }
    this.audioCache.set(cacheKey, finalResult);

    console.log(
      `[VOICE_E2E] cache=MISS language=${language} provider=${finalResult.provider} model=${finalResult.model} textLength=${cleanText.length} request=${result.requestMs || tTotalMs}ms audioReceived=${tTotalMs}ms bytes=${finalResult.byteLength}`
    );

    return finalResult;
  }
}

export const voiceManager = new VoiceManager();
export default voiceManager;
