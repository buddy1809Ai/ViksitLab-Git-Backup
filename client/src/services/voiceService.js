/**
 * ViksitLab Production Neural Voice Service
 * Primary: Server-Side Neural TTS (Google Neural Wavenet / ElevenLabs)
 * Fallback: Browser SpeechSynthesis
 * Controller: voicePlaybackManager (Guarantees activeCount <= 1)
 */

import { API_BASE_URL } from '../utils/constants';
import { voicePlaybackManager, VOICE_CONFIG } from './voicePlaybackManager';

class VoiceService {
  constructor() {
    this.playbackManager = voicePlaybackManager;
    this.recognition = null;
    this._isListening = false;
    this.silenceTimer = null;
    this.latestTranscript = '';
    this.audioCache = new Map(); // Key -> { audioUrl, provider, model }
  }

  isListening() {
    return this._isListening;
  }

  isSpeaking() {
    return this.playbackManager.isSpeaking();
  }

  getActiveCount() {
    return this.playbackManager.getActiveCount();
  }

  getSupportedLanguages() {
    return [
      { code: 'en', label: 'English', locale: 'en-IN' },
      { code: 'hi', label: 'Hindi (हिंदी)', locale: 'hi-IN' },
      { code: 'mr', label: 'Marathi (मराठी)', locale: 'mr-IN' },
      { code: 'hinglish', label: 'Hinglish (Conversational)', locale: 'hi-IN' }
    ];
  }

  getVoiceHealth() {
    const hasSTT = typeof window !== 'undefined' && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
    const hasTTS = typeof window !== 'undefined' && Boolean(window.Audio || window.speechSynthesis);

    return {
      available: hasSTT || hasTTS,
      sttAvailable: hasSTT,
      ttsAvailable: hasTTS,
      neuralTTS: true,
      hasMarathiNative: true,
      hasHindiNative: true,
      status: 'ready',
      activeCount: this.playbackManager.getActiveCount(),
      message: 'Single Authoritative Voice Engine Active'
    };
  }

  getVoiceDiagnostic(language) {
    const cfg = VOICE_CONFIG[language] || VOICE_CONFIG.en;
    return {
      available: true,
      label: cfg.name,
      fallback: false
    };
  }

  cleanSpeechText(text = '') {
    return String(text)
      .replace(/[*#`$\\_~]/g, '')
      .replace(/\[(?:AI_SPEED|AI_E2E|REPORT_TRACE|VOICE_E2E|VOICE_SPEED|VOICE_PLAY|VOICE_STOP)[^\]]*\]/gi, '')
      .replace(/(\d+)\s*\/\s*(\d+)/g, '$1 divided by $2')
      .replace(/(\w+)\s*=\s*(\w+)/g, '$1 equals $2')
      .replace(/\n+/g, '. ')
      .trim();
  }

  /**
   * Stop any active audio playback and cancel in-flight TTS requests
   */
  stopSpeaking(reason = 'user_stop') {
    this.playbackManager.stopAudio(reason);
  }

  /**
   * Stop everything (speech and microphone)
   */
  stop() {
    this.stopSpeaking('full_stop');
    this.stopListening();
  }

  /**
   * Synthesize and speak text using Server-Side Neural TTS (with single-audio guarantee)
   */
  async speak(text, language = 'en', { onStart, onEnd, onError, voiceId } = {}) {
    // 1. Immediately abort and stop any previous playback
    this.stopSpeaking('new_speak_call');

    const cleanText = this.cleanSpeechText(text);
    if (!cleanText) {
      if (onEnd) onEnd();
      return;
    }

    const t0 = performance.now ? performance.now() : Date.now();
    const voiceCfg = VOICE_CONFIG[language] || VOICE_CONFIG.en;
    const selectedVoiceId = voiceId || voiceCfg.voiceId;
    const cacheKey = `${language}:${selectedVoiceId}:${cleanText}`;

    // Create unique requestId for this TTS request
    const requestId = this.playbackManager.createVoiceRequestId();

    // 2. Check client-side cache
    if (this.audioCache.has(cacheKey)) {
      const cached = this.audioCache.get(cacheKey);
      const audioUrl = typeof cached === 'string' ? cached : cached.audioUrl;
      const provider = (typeof cached === 'object' && cached.provider) || voiceCfg.provider;
      const model = (typeof cached === 'object' && cached.model) || 'auto';

      this.playbackManager.playAudio(audioUrl, {
        requestId,
        language,
        provider,
        voiceId: selectedVoiceId,
        rate: 1.08,
        onStart,
        onEnd,
        onError: () => this.playbackManager.playBrowserUtterance(cleanText, language, { requestId, onStart, onEnd, onError })
      });
      return;
    }

    // 3. Request Neural TTS from server
    const abortController = new AbortController();
    this.playbackManager.currentAbortController = abortController;

    try {
      const token = localStorage.getItem('viksit_token') || localStorage.getItem('token');
      const headers = {
        'Content-Type': 'application/json'
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(`${API_BASE_URL}/ai/voice/tts`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          text: cleanText,
          language,
          voiceId: selectedVoiceId,
          format: 'json'
        }),
        signal: abortController.signal
      });

      const tFetchEnd = performance.now ? performance.now() : Date.now();
      const requestMs = Math.round(tFetchEnd - t0);

      // Verify request ID has not been cancelled/invalidated during fetch
      if (this.playbackManager.getCurrentVoiceRequestId() !== requestId) {
        // User pressed Stop or triggered a new query while network request was in-flight
        return;
      }

      if (!response.ok) {
        throw new Error(`Server Neural TTS returned HTTP ${response.status}`);
      }

      const json = await response.json();
      const audioData = json.data;

      if (!audioData?.audioUrl) {
        throw new Error('No audio URL returned from server TTS');
      }

      const provider = audioData.provider || voiceCfg.provider;
      const model = audioData.model || 'auto';

      console.log(
        `[VOICE_E2E] requestId=${requestId} language=${language} provider=${provider} model=${model} textLength=${cleanText.length} request=${requestMs}ms`
      );

      // Cache audio URL
      this.audioCache.set(cacheKey, { audioUrl: audioData.audioUrl, provider, model });

      // Play audio through the single playback manager
      this.playbackManager.playAudio(audioData.audioUrl, {
        requestId,
        language,
        provider,
        voiceId: selectedVoiceId,
        rate: 1.08,
        onStart,
        onEnd,
        onError: () => this.playbackManager.playBrowserUtterance(cleanText, language, { requestId, onStart, onEnd, onError })
      });
    } catch (err) {
      if (err.name === 'AbortError') {
        // Deliberate user interruption / stop
        return;
      }
      console.warn(`[VoiceService] Neural TTS error (${err.message}). Falling back to single browser speech utterance...`);
      this.playbackManager.playBrowserUtterance(cleanText, language, { requestId, onStart, onEnd, onError });
    }
  }

  /**
   * Start Speech-to-Text microphone listening
   */
  startListening(language = 'en', { onResult, onError, onEnd, onStart } = {}) {
    const SpeechRecognition = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SpeechRecognition) {
      if (onError) onError(new Error('Speech recognition is not supported in this browser. Please use Chrome, Edge, or a Chromium browser.'));
      return;
    }

    this.stop();
    this.latestTranscript = '';

    const recognition = new SpeechRecognition();
    const langCodeMap = {
      en: 'en-IN',
      hi: 'hi-IN',
      mr: 'mr-IN',
      hinglish: 'hi-IN'
    };

    recognition.lang = langCodeMap[language] || 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      this._isListening = true;
      if (onStart) onStart();
    };

    recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const item = event.results[i];
        if (item.isFinal) {
          finalTranscript += item[0].transcript;
        } else {
          interimTranscript += item[0].transcript;
        }
      }

      const effectiveTranscript = (finalTranscript || interimTranscript).trim();
      if (effectiveTranscript) {
        this.latestTranscript = effectiveTranscript;
      }

      const isFinal = Boolean(finalTranscript && finalTranscript.trim().length > 0);

      if (onResult) {
        onResult({
          transcript: effectiveTranscript,
          isFinal
        });
      }

      // Auto-submit trigger upon silence
      if (this.silenceTimer) clearTimeout(this.silenceTimer);
      if (effectiveTranscript.length > 2 && !isFinal) {
        this.silenceTimer = setTimeout(() => {
          if (this._isListening && this.latestTranscript) {
            this.stopListening();
            if (onResult) {
              onResult({
                transcript: this.latestTranscript,
                isFinal: true
              });
            }
          }
        }, 1300);
      }
    };

    recognition.onerror = (err) => {
      if (this.silenceTimer) clearTimeout(this.silenceTimer);
      this._isListening = false;
      if (onError) onError(err);
    };

    recognition.onend = () => {
      if (this.silenceTimer) clearTimeout(this.silenceTimer);
      this._isListening = false;
      if (onEnd) onEnd({ transcript: this.latestTranscript });
    };

    this.recognition = recognition;

    try {
      recognition.start();
    } catch (e) {
      this._isListening = false;
      if (onError) onError(e);
    }
  }

  stopListening() {
    if (this.silenceTimer) {
      clearTimeout(this.silenceTimer);
      this.silenceTimer = null;
    }
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (_) {}
      this.recognition = null;
      this._isListening = false;
    }
  }
}

export const voiceService = new VoiceService();
export default voiceService;
