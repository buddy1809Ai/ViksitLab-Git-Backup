import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
console.log('Testing apiKey:', apiKey ? apiKey.slice(0, 10) + '...' : 'none');
const genAI = new GoogleGenerativeAI(apiKey);

const modelsToTest = [
  'gemini-2.0-flash',
  'gemini-2.0-flash-lite',
  'gemini-1.5-flash',
  'gemini-1.5-pro',
  'gemini-2.5-flash',
  'gemini-flash-latest'
];

for (const m of modelsToTest) {
  try {
    const t0 = Date.now();
    const model = genAI.getGenerativeModel({ model: m });
    const res = await model.generateContent('hi');
    const response = await res.response;
    console.log(`[PASS] Model ${m} worked in ${Date.now() - t0}ms:`, response.text().trim().slice(0, 50));
  } catch (err) {
    console.log(`[FAIL] Model ${m} error:`, err.message?.slice(0, 120));
  }
}
