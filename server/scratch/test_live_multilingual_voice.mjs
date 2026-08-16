/**
 * Verify live backend /api/ai/voice/tts endpoint with long Marathi, Hindi, Hinglish, English
 */

import jwt from 'jsonwebtoken';

const BASE_URL = 'http://localhost:5001/api/ai/voice/tts';
const JWT_SECRET = process.env.JWT_SECRET || 'viksit_default_jwt_secret_key_change_in_production_2026';
const testToken = jwt.sign({ id: 'test_student_123', email: 'test@viksitlab.edu' }, JWT_SECRET, { expiresIn: '1h' });

async function testVoice(name, text, language) {
  const t0 = Date.now();
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${testToken}`
    },
    body: JSON.stringify({ text, language, format: 'json' })
  });

  const elapsed = Date.now() - t0;
  if (!res.ok) {
    throw new Error(`[${name}] Failed HTTP ${res.status}: ${await res.text()}`);
  }

  const json = await res.json();
  const data = json.data;
  console.log(`[PASS] ${name}: Status 200 in ${elapsed}ms | Audio Bytes: ${data.byteLength} | Provider: ${data.provider} | Model: ${data.model}`);
}

async function run() {
  console.log('Testing live /api/ai/voice/tts across all languages...\n');

  // English
  await testVoice(
    'English Short',
    'Higher voltage increases current when resistance remains constant.',
    'en'
  );

  // Marathi
  await testVoice(
    'Marathi Critical Paragraph',
    'या प्रयोगामध्ये प्रकाशाची तीव्रता आणि कार्बन डायऑक्साइडची एकाग्रता यांसारखे घटक प्रकाशसंश्लेषणाच्या दरावर परिणाम करतात. प्रकाशाची तीव्रता वाढवल्यास एका मर्यादेपर्यंत प्रकाशसंश्लेषणाचा दर वाढतो. त्याचप्रमाणे कार्बन डायऑक्साइडची उपलब्धता वाढवल्यास प्रक्रियेचा दर वाढू शकतो.',
    'mr'
  );

  // Hindi
  await testVoice(
    'Hindi Critical Paragraph',
    'इस प्रयोग में प्रकाश की तीव्रता और कार्बन डाइऑक्साइड की सांद्रता जैसे कारक प्रकाश संश्लेषण की दर को प्रभावित करते हैं। जब प्रकाश की तीव्रता बढ़ती है, तो एक निश्चित सीमा तक प्रकाश संश्लेषण की दर भी बढ़ती है।',
    'hi'
  );

  // Hinglish
  await testVoice(
    'Hinglish Critical Paragraph',
    'Is experiment mein light intensity aur CO2 concentration photosynthesis ki rate ko affect karte hain. Ek certain limit tak light intensity increase karne se photosynthesis rate bhi increase hota hai.',
    'hinglish'
  );

  // Long Response (3000+ chars)
  const longText = 'Cell Mitosis 3D Stage Lab provides an interactive simulation of eukaryotic cell division. '.repeat(35);
  await testVoice('English Very Long (3000+ chars)', longText, 'en');

  console.log('\nAll Live HTTP Voice Tests Passed Successfully!');
}

run().catch(console.error);
