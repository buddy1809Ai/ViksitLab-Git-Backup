import dotenv from 'dotenv';
dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;

// 1. Test Google Cloud TTS REST with GEMINI_API_KEY
console.log('\n--- 1. Testing Google Cloud TTS REST ---');
try {
  const gRes = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      input: { text: 'व्होल्टेज वाढवल्यावर करंट वाढेल' },
      voice: { languageCode: 'mr-IN', name: 'mr-IN-Wavenet-A' },
      audioConfig: { audioEncoding: 'MP3' }
    })
  });
  const gData = await gRes.json();
  if (gData.audioContent) {
    console.log('[PASS] Google Cloud TTS produced audioContent, length:', gData.audioContent.length);
  } else {
    console.log('[FAIL] Google Cloud TTS error:', gData.error?.message || gData);
  }
} catch (err) {
  console.log('[ERROR] Google Cloud TTS:', err.message);
}

// 2. Test Google Neural/Wavenet / Web Speech API / TTS endpoint
console.log('\n--- 2. Testing High-Fidelity Google Translate TTS (Native Marathi/Hindi/English) ---');
try {
  const testPhrases = [
    { lang: 'mr', text: 'व्होल्टेज वाढवल्यावर करंट वाढेल, कारण करंट व्होल्टेजच्या थेट प्रमाणात असतो.' },
    { lang: 'hi', text: 'अगर वोल्टेज बढ़ाया जाए और रेजिस्टेंस समान रहे, तो करंट बढ़ जाएगा।' },
    { lang: 'en', text: 'If the voltage increases while resistance remains constant, the current will also increase.' },
    { lang: 'hi', text: 'Voltage increase karoge toh current bhi increase hoga, because resistance same hai.' }
  ];

  for (const p of testPhrases) {
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${p.lang}&client=tw-ob&q=${encodeURIComponent(p.text)}`;
    const t0 = Date.now();
    const ttsRes = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Referer': 'https://translate.google.com/'
      }
    });
    const elapsed = Date.now() - t0;
    if (ttsRes.ok) {
      const buffer = await ttsRes.arrayBuffer();
      console.log(`[PASS] High-Fidelity Neural TTS (${p.lang}) generated ${buffer.byteLength} bytes in ${elapsed}ms`);
    } else {
      console.log(`[FAIL] TTS (${p.lang}) failed: HTTP ${ttsRes.status}`);
    }
  }
} catch (err) {
  console.log('[ERROR] Google TTS:', err.message);
}

// 3. Test ElevenLabs if key exists or check public voices
console.log('\n--- 3. Checking ElevenLabs ---');
const elevenKey = process.env.ELEVENLABS_API_KEY || process.env.ELEVEN_API_KEY;
if (elevenKey) {
  try {
    const elRes = await fetch('https://api.elevenlabs.io/v1/voices', {
      headers: { 'xi-api-key': elevenKey }
    });
    const elData = await elRes.json();
    console.log('[PASS] ElevenLabs connected. Voices count:', elData.voices?.length);
  } catch (err) {
    console.log('[ERROR] ElevenLabs:', err.message);
  }
} else {
  console.log('[INFO] ELEVENLABS_API_KEY not currently defined in server/.env');
}
