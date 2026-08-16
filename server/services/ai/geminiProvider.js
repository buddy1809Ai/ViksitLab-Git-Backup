import { GoogleGenerativeAI } from '@google/generative-ai';

let geminiClient = null;
let isInitialized = false;

const getClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  if (!geminiClient || !isInitialized) {
    geminiClient = new GoogleGenerativeAI(apiKey);
    isInitialized = true;
  }
  return geminiClient;
};

/**
 * Checks if Gemini API key is configured
 */
export const isConfigured = () => {
  return Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 5);
};

/**
 * Execute a completion prompt via Gemini with 1 fast transient retry
 */
export const generate = async (prompt, systemInstruction = '', options = {}) => {
  const client = getClient();
  if (!client) {
    const err = new Error('Gemini API key is not configured.');
    err.code = 'NO_API_KEY';
    throw err;
  }

  const primaryModelName = options.model || process.env.GEMINI_MODEL || process.env.GEMINI_FLASH_MODEL || process.env.AI_MODEL_PRIMARY || 'gemini-2.5-flash';
  const fallbackModelName = process.env.GEMINI_PRO_MODEL || process.env.AI_MODEL_FALLBACK || 'gemini-2.5-pro';

  const executeCall = async (modelName) => {
    const modelConfig = { model: modelName };
    if (systemInstruction) {
      modelConfig.systemInstruction = systemInstruction;
    }
    const model = client.getGenerativeModel(modelConfig);
    
    // Fast-fail timeout wrapper (1500ms max)
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Gemini API request timed out after 1.5s')), 1500)
    );

    const result = await Promise.race([
      model.generateContent(prompt),
      timeoutPromise
    ]);
    const response = await result.response;
    return response.text();
  };

  try {
    const text = await executeCall(primaryModelName);
    return {
      text,
      provider: 'gemini',
      model: primaryModelName,
      timestamp: new Date().toISOString()
    };
  } catch (err) {
    const errMsg = String(err?.message || err);
    const status = err?.status || err?.statusCode;

    // Detect 429 Quota Exceeded — do not waste requests retrying, failover immediately
    if (status === 429 || errMsg.includes('429') || errMsg.includes('Quota') || errMsg.includes('RESOURCE_EXHAUSTED')) {
      const rateLimitErr = new Error(`Gemini rate limit / quota exceeded (429): ${errMsg}`);
      rateLimitErr.statusCode = 429;
      rateLimitErr.isRateLimit = true;
      rateLimitErr.provider = 'gemini';
      throw rateLimitErr;
    }

    // 503 / 500 / 404 / 400 / 401 / 403 / Auth / Model deprecation -> fail fast immediately
    if (
      status === 503 || status === 404 || status === 401 || status === 403 || status === 400 ||
      errMsg.includes('503') || errMsg.includes('404') || errMsg.includes('not found') ||
      errMsg.includes('no longer available') || errMsg.includes('API_KEY_INVALID')
    ) {
      const serverErr = new Error(`Gemini service error (${status || 'unavailable'}): ${errMsg}`);
      serverErr.statusCode = status || 503;
      serverErr.provider = 'gemini';
      throw serverErr;
    }

    // 1 Quick 300ms retry for transient network timeouts on fallback model
    try {
      await new Promise(r => setTimeout(r, 300));
      const text = await executeCall(fallbackModelName);
      return {
        text,
        provider: 'gemini',
        model: fallbackModelName,
        timestamp: new Date().toISOString()
      };
    } catch (retryErr) {
      const finalErr = new Error(`Gemini completion failed: ${retryErr?.message || errMsg}`);
      finalErr.statusCode = retryErr?.status || 500;
      finalErr.provider = 'gemini';
      throw finalErr;
    }
  }
};
