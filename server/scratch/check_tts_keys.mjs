import dotenv from 'dotenv';
dotenv.config();

const relevantKeys = [
  'ELEVENLABS_API_KEY',
  'ELEVEN_API_KEY',
  'GOOGLE_TTS_API_KEY',
  'GOOGLE_API_KEY',
  'GEMINI_API_KEY',
  'OPENROUTER_API_KEY',
  'GOOGLE_APPLICATION_CREDENTIALS'
];

console.log('--- Checking available environment keys ---');
for (const k of relevantKeys) {
  const val = process.env[k];
  console.log(`${k}: ${val ? `Configured (length ${val.length})` : 'NOT SET'}`);
}
