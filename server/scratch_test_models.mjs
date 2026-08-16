import dotenv from 'dotenv';
dotenv.config();

const apiKey = process.env.OPENROUTER_API_KEY;

const testModels = [
  'openrouter/auto',
  'google/gemini-2.0-flash-exp:free',
  'google/gemini-2.0-flash-lite-preview-02-05:free',
  'meta-llama/llama-3.3-70b-instruct:free',
  'deepseek/deepseek-chat',
  'qwen/qwen-2.5-72b-instruct'
];

async function checkModel(model) {
  const t0 = Date.now();
  try {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': 'http://localhost:5173',
        'X-Title': 'ViksitLab'
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: 'Say OK' }],
        max_tokens: 10
      })
    });
    const elapsed = Date.now() - t0;
    if (res.ok) {
      const data = await res.json();
      console.log(`[PASS] ${model}: ${elapsed}ms -> "${data?.choices?.[0]?.message?.content?.trim()}"`);
    } else {
      console.log(`[FAIL] ${model}: HTTP ${res.status} in ${elapsed}ms`);
    }
  } catch (err) {
    console.log(`[ERR] ${model}: ${err.message}`);
  }
}

for (const m of testModels) {
  await checkModel(m);
}
