/**
 * ViksitLab OpenRouter Secondary AI Provider
 * Handles failover requests via OpenRouter API
 */

export const isConfigured = () => {
  return Boolean(process.env.OPENROUTER_API_KEY && process.env.OPENROUTER_API_KEY.trim().length > 5);
};

export const generate = async (prompt, systemInstruction = '', options = {}) => {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    const err = new Error('OpenRouter API key is not configured.');
    err.code = 'NO_API_KEY';
    err.provider = 'openrouter';
    throw err;
  }

  const model = options.model || process.env.OPENROUTER_MODEL || process.env.AI_MODEL_FALLBACK || 'google/gemini-2.5-flash';
  const endpoint = process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1/chat/completions';

  const messages = [];
  if (systemInstruction) {
    messages.push({ role: 'system', content: systemInstruction });
  }
  messages.push({ role: 'user', content: prompt });

  const controller = new AbortController();
  const timeoutMs = options.timeout || 5000;
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': process.env.APP_URL || 'http://localhost:5173',
        'X-Title': 'ViksitLab Virtual Laboratory'
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: options.temperature !== undefined ? options.temperature : 0.7,
        max_tokens: options.maxTokens || 1024
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errBody = await response.text().catch(() => '');
      const err = new Error(`OpenRouter API error (HTTP ${response.status}): ${errBody || response.statusText}`);
      err.statusCode = response.status;
      err.provider = 'openrouter';
      throw err;
    }

    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content || '';

    if (!text) {
      throw new Error('OpenRouter returned an empty response.');
    }

    return {
      text,
      provider: 'openrouter',
      model,
      timestamp: new Date().toISOString()
    };
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError' || err.name === 'TimeoutError') {
      const timeoutErr = new Error(`OpenRouter request timed out after ${timeoutMs / 1000}s.`);
      timeoutErr.statusCode = 504;
      timeoutErr.provider = 'openrouter';
      throw timeoutErr;
    }
    err.provider = 'openrouter';
    throw err;
  }
};
