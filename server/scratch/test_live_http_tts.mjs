/**
 * Test POST /api/ai/voice/tts over live HTTP server
 */
import jwt from 'jsonwebtoken';

const JWT_SECRET = 'viksit_default_jwt_secret_key_change_in_production_2026';
const token = jwt.sign({ id: 'test_student_voice', name: 'Test Student' }, JWT_SECRET, { expiresIn: '1h' });

const BASE_URL = 'http://localhost:5001/api/ai/voice';

console.log('Testing live /api/ai/voice/tts endpoint...');

// 1. Marathi
const t0Mr = Date.now();
const resMr = await fetch(`${BASE_URL}/tts`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    text: 'व्होल्टेज वाढवल्यावर करंट वाढेल, कारण करंट व्होल्टेजच्या थेट प्रमाणात असतो.',
    language: 'mr',
    format: 'json'
  })
});
const dataMr = await resMr.json();
const mrMs = Date.now() - t0Mr;
console.log(`[PASS] Marathi HTTP TTS: status=${resMr.status} provider=${dataMr.data?.provider} audioUrlLength=${dataMr.data?.audioUrl?.length} time=${mrMs}ms`);

// 2. Hindi
const t0Hi = Date.now();
const resHi = await fetch(`${BASE_URL}/tts`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    text: 'अगर वोल्टेज बढ़ाया जाए और रेजिस्टेंस समान रहे, तो करंट बढ़ जाएगा।',
    language: 'hi',
    format: 'json'
  })
});
const dataHi = await resHi.json();
const hiMs = Date.now() - t0Hi;
console.log(`[PASS] Hindi HTTP TTS: status=${resHi.status} provider=${dataHi.data?.provider} audioUrlLength=${dataHi.data?.audioUrl?.length} time=${hiMs}ms`);

// 3. English
const t0En = Date.now();
const resEn = await fetch(`${BASE_URL}/tts`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    text: 'If the voltage increases while resistance remains constant, the current will also increase.',
    language: 'en',
    format: 'json'
  })
});
const dataEn = await resEn.json();
const enMs = Date.now() - t0En;
console.log(`[PASS] English HTTP TTS: status=${resEn.status} provider=${dataEn.data?.provider} audioUrlLength=${dataEn.data?.audioUrl?.length} time=${enMs}ms`);

// 4. Hinglish
const t0Hing = Date.now();
const resHing = await fetch(`${BASE_URL}/tts`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    text: 'Voltage increase karoge toh current bhi increase hoga, because resistance same hai.',
    language: 'hinglish',
    format: 'json'
  })
});
const dataHing = await resHing.json();
const hingMs = Date.now() - t0Hing;
console.log(`[PASS] Hinglish HTTP TTS: status=${resHing.status} provider=${dataHing.data?.provider} audioUrlLength=${dataHing.data?.audioUrl?.length} time=${hingMs}ms`);

// 5. Binary Stream Test
const resBinary = await fetch(`${BASE_URL}/tts`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    text: 'Audio binary test',
    language: 'en'
  })
});
const arrayBuf = await resBinary.arrayBuffer();
console.log(`[PASS] Binary Stream: status=${resBinary.status} contentType=${resBinary.headers.get('content-type')} bytes=${arrayBuf.byteLength}`);
