import dotenv from 'dotenv';
dotenv.config();

const apiKey = process.env.OPENROUTER_API_KEY;

const models = [
  'deepseek/deepseek-chat',
  'google/gemini-2.5-flash',
  'google/gemini-2.0-flash-001',
  'meta-llama/llama-3.3-70b-instruct',
  'meta-llama/llama-3.1-8b-instruct:free',
  'mistralai/mistral-7b-instruct:free',
  'openai/gpt-4o-mini'
];

for (const m of models) {
  const t0 = Date.now();
  try {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: m,
        messages: [{ role: 'user', content: 'Say hello in 5 words.' }],
        max_tokens: 50
      })
    });
    const data = await res.json();
    const elapsed = Date.now() - t0;
    if (data.choices?.[0]?.message?.content) {
      console.log(`[PASS] ${m} in ${elapsed}ms:`, data.choices[0].message.content.trim());
    } else {
      console.log(`[FAIL] ${m} in ${elapsed}ms:`, data.error?.message || data);
    }
  } catch (err) {
    console.log(`[ERROR] ${m}:`, err.message);
  }
}
