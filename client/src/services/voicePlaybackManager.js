/**
 * ViksitLab Global Voice Playback Manager
 * Guarantees exactly ONE active audio source at any given millisecond (activeCount <= 1).
 * Features sequential chunk queueing, atomic stop teardown, and request ID verification.
 */

export const VOICE_CONFIG = {
  en: { voiceId: 'en-standard-studio', name: 'Google Studio English (en-US/en-IN)', provider: 'google_neural_tts', locale: 'en' },
  hi: { voiceId: 'hi-standard-neural', name: 'Google Neural Hindi (hi-IN)', provider: 'google_neural_tts', locale: 'hi' },
  mr: { voiceId: 'mr-standard-neural', name: 'Google Neural Marathi (mr-IN)', provider: 'google_neural_tts', locale: 'mr' },
  hinglish: { voiceId: 'hi-standard-neural', name: 'Google Bilingual Indian (hi-IN)', provider: 'google_neural_tts', locale: 'hi' }
};

class VoicePlaybackManager {
  constructor() {
    this.currentAudio = null;
    this.currentAbortController = null;
    this.currentVoiceRequestId = null;
    this.currentAudioUrl = null;
    this.voiceQueue = [];
    this.activeCount = 0;
    this.synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
    this.state = 'IDLE'; // 'IDLE', 'PLAYING', 'STOPPING'
    this.onStateChange = null;

    if (this.synth && this.synth.onvoiceschanged !== undefined) {
      this.synth.onvoiceschanged = () => {
        if (this.synth) this.synth.getVoices();
      };
    }
  }

  getActiveCount() {
    return this.activeCount;
  }

  isSpeaking() {
    return this.activeCount > 0 || Boolean(this.currentAudio && !this.currentAudio.paused) || Boolean(this.synth && this.synth.speaking);
  }

  createVoiceRequestId() {
    this.currentVoiceRequestId = `vr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    return this.currentVoiceRequestId;
  }

  getCurrentVoiceRequestId() {
    return this.currentVoiceRequestId;
  }

  /**
   * Complete, atomic teardown of all audio resources
   */
  stopAudio(reason = 'user_stop') {
    // 1. Clear any pending chunk queue
    this.voiceQueue = [];

    // 2. Abort in-flight network TTS fetch
    if (this.currentAbortController) {
      try {
        this.currentAbortController.abort();
      } catch (_) {}
      this.currentAbortController = null;
    }

    // 3. Invalidate voice request ID so in-flight responses are discarded
    const previousReqId = this.currentVoiceRequestId;
    this.currentVoiceRequestId = null;

    // 4. Stop HTML5 Audio if active
    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
        this.currentAudio.onplay = null;
        this.currentAudio.onended = null;
        this.currentAudio.onerror = null;
        this.currentAudio.oncanplay = null;
        this.currentAudio.src = '';
      } catch (_) {}
      this.currentAudio = null;
    }

    // 5. Cancel browser SpeechSynthesis if active
    if (this.synth) {
      try {
        this.synth.cancel();
      } catch (_) {}
    }

    this.activeCount = 0;
    this.state = 'IDLE';

    console.log(`[VOICE_STOP] requestId=${previousReqId || 'none'} reason=${reason}`);
    console.log(`[VOICE_ACTIVE_COUNT] active=${this.activeCount}`);

    if (this.onStateChange) this.onStateChange('IDLE');
  }

  /**
   * Play an audio URL via HTML5 Audio element under the single-audio guarantee
   */
  playAudio(url, { requestId, language = 'en', provider = 'google_neural_tts', voiceId = 'default', rate = 1.08, onStart, onEnd, onError } = {}) {
    // 1. Stop and tear down anything currently playing or pending
    this.stopAudio('new_playback_request');

    // 2. Set new request ID and state
    this.currentVoiceRequestId = requestId || this.createVoiceRequestId();
    const activeReqId = this.currentVoiceRequestId;

    try {
      const audio = new Audio(url);
      audio.playbackRate = rate;
      this.currentAudio = audio;
      this.currentAudioUrl = url;

      audio.onplay = () => {
        if (this.currentVoiceRequestId !== activeReqId) {
          audio.pause();
          return;
        }
        this.activeCount = 1;
        this.state = 'PLAYING';
        console.log(`[VOICE_PLAY] requestId=${activeReqId} language=${language} provider=${provider} voiceId=${voiceId}`);
        console.log(`[VOICE_ACTIVE_COUNT] active=${this.activeCount}`);
        if (this.onStateChange) this.onStateChange('PLAYING');
        if (onStart) onStart();
      };

      audio.onended = () => {
        this.stopAudio('audio_ended');
        if (onEnd) onEnd();
      };

      audio.onerror = (e) => {
        this.stopAudio('audio_error');
        if (onError) onError(e);
      };

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          if (err.name !== 'AbortError') {
            this.stopAudio('play_promise_rejected');
            if (onError) onError(err);
          }
        });
      }
    } catch (e) {
      this.stopAudio('audio_exception');
      if (onError) onError(e);
    }
  }

  /**
   * Fallback browser SpeechSynthesis playback with sequential chunk queueing
   */
  playBrowserUtterance(cleanText, language = 'en', { requestId, rate = 1.06, onStart, onEnd, onError } = {}) {
    if (!this.synth) {
      if (onError) onError(new Error('Speech synthesis not available.'));
      return;
    }

    this.stopAudio('browser_utterance_request');

    this.currentVoiceRequestId = requestId || this.createVoiceRequestId();
    const activeReqId = this.currentVoiceRequestId;

    console.log(`[VOICE_FALLBACK] from=neural_tts to=browser_speech_synthesis`);

    // Intelligent sentence chunking for browser SpeechSynthesis
    const rawChunks = cleanText.split(/(?<=[.!?।\n]+)\s+/);
    const chunks = [];
    let cur = '';

    for (const s of rawChunks) {
      const trimmed = s.trim();
      if (!trimmed) continue;
      if ((cur + ' ' + trimmed).trim().length <= 180) {
        cur = (cur + ' ' + trimmed).trim();
      } else {
        if (cur) chunks.push(cur);
        cur = trimmed;
      }
    }
    if (cur) chunks.push(cur);

    if (chunks.length === 0) {
      if (onEnd) onEnd();
      return;
    }

    this.voiceQueue = [...chunks];
    this._playNextBrowserChunk(language, { activeReqId, rate, onStart, onEnd, onError, isFirst: true });
  }

  _playNextBrowserChunk(language, { activeReqId, rate, onStart, onEnd, onError, isFirst = false } = {}) {
    if (this.currentVoiceRequestId !== activeReqId || this.voiceQueue.length === 0) {
      this.stopAudio('queue_completed');
      if (onEnd) onEnd();
      return;
    }

    const chunkText = this.voiceQueue.shift();
    const utterance = new SpeechSynthesisUtterance(chunkText);
    const voices = this.synth.getVoices ? this.synth.getVoices() : [];

    if (language === 'mr') {
      utterance.voice = voices.find(v => v.lang === 'mr-IN' || v.lang.startsWith('mr')) ||
                        voices.find(v => v.lang === 'hi-IN' || v.lang.startsWith('hi')) || null;
      utterance.lang = 'mr-IN';
    } else if (language === 'hi') {
      utterance.voice = voices.find(v => v.lang === 'hi-IN' || v.lang.startsWith('hi')) || null;
      utterance.lang = 'hi-IN';
    } else if (language === 'hinglish') {
      utterance.voice = voices.find(v => v.lang === 'en-IN') || voices.find(v => v.lang === 'hi-IN') || null;
      utterance.lang = 'hi-IN';
    } else {
      utterance.voice = voices.find(v => v.lang === 'en-IN' || v.lang === 'en-US') || null;
      utterance.lang = 'en-US';
    }

    utterance.rate = rate;
    utterance.pitch = 1.0;

    utterance.onstart = () => {
      if (this.currentVoiceRequestId !== activeReqId) {
        if (this.synth) this.synth.cancel();
        return;
      }
      this.activeCount = 1;
      this.state = 'PLAYING';
      if (isFirst) {
        console.log(`[VOICE_PLAY] requestId=${activeReqId} language=${language} provider=browser_speech_synthesis voiceId=browser_native`);
        console.log(`[VOICE_ACTIVE_COUNT] active=${this.activeCount}`);
        if (this.onStateChange) this.onStateChange('PLAYING');
        if (onStart) onStart();
      }
    };

    utterance.onend = () => {
      if (this.currentVoiceRequestId !== activeReqId) return;
      if (this.voiceQueue.length > 0) {
        this._playNextBrowserChunk(language, { activeReqId, rate, onStart, onEnd, onError, isFirst: false });
      } else {
        this.stopAudio('browser_queue_ended');
        if (onEnd) onEnd();
      }
    };

    utterance.onerror = (e) => {
      this.stopAudio('browser_chunk_error');
      if (onError) onError(e);
    };

    this.synth.speak(utterance);
  }
}

export const voicePlaybackManager = new VoicePlaybackManager();
export default voicePlaybackManager;
