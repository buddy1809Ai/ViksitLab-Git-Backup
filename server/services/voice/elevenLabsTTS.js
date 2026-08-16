/**
 * ViksitLab ElevenLabs Neural TTS Provider
 * Generates natural, human-like multilingual speech via ElevenLabs API
 */

export const isConfigured = () => {
  const key = process.env.ELEVENLABS_API_KEY || process.env.ELEVEN_API_KEY;
  return Boolean(key && key.trim().length > 5);
};

// Default high-quality multilingual voices
const DEFAULT_VOICES = {
  en: process.env.ELEVENLABS_VOICE_EN || '21m00Tcm4TlvDq8ikWAM', // Rachel
  hi: process.env.ELEVENLABS_VOICE_HI || 'pNInz6obpgDQGcFmaJgB', // Adam / Multilingual
  mr: process.env.ELEVENLABS_VOICE_MR || 'pNInz6obpgDQGcFmaJgB', // Multilingual Devanagari
  hinglish: process.env.ELEVENLABS_VOICE_HINGLISH || 'pNInz6obpgDQGcFmaJgB'
};

/**
 * Synthesize speech buffer using ElevenLabs API
 */
export const synthesize = async (text, language = 'en', options = {}) => {
  const apiKey = process.env.ELEVENLABS_API_KEY || process.env.ELEVEN_API_KEY;
  if (!apiKey) {
    const err = new Error('ElevenLabs API key is not configured.');
    err.code = 'NO_API_KEY';
    err.provider = 'elevenlabs';
    throw err;
  }

  const voiceId = options.voiceId || DEFAULT_VOICES[language] || DEFAULT_VOICES.en;
  const modelId = options.model || process.env.ELEVENLABS_MODEL || 'eleven_multilingual_v2';
  const endpoint = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`;

  const controller = new AbortController();
  const timeoutMs = options.timeout || 6000;
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'xi-api-key': apiKey,
        'Accept': 'audio/mpeg'
      },
      body: JSON.stringify({
        text,
        model_id: modelId,
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
          style: 0.0,
          use_speaker_boost: true
        }
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      const err = new Error(`ElevenLabs TTS error (HTTP ${response.status}): ${errText || response.statusText}`);
      err.statusCode = response.status;
      err.provider = 'elevenlabs';
      throw err;
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    return {
      audioBuffer: buffer,
      contentType: 'audio/mpeg',
      provider: 'elevenlabs',
      model: modelId,
      voiceId,
      byteLength: buffer.length
    };
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError' || err.name === 'TimeoutError') {
      const timeoutErr = new Error(`ElevenLabs TTS request timed out after ${timeoutMs / 1000}s.`);
      timeoutErr.statusCode = 504;
      timeoutErr.provider = 'elevenlabs';
      throw timeoutErr;
    }
    err.provider = 'elevenlabs';
    throw err;
  }
};
