import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey);

try {
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
  const res = await model.generateContent('hi');
  const response = await res.response;
  console.log('Result:', response.text());
} catch (err) {
  console.log('Full error:', err);
}
