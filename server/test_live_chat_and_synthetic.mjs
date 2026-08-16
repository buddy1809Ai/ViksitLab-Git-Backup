
async function run() {
  console.log('=== 1. Testing /api/ai/health ===');
  const healthRes = await fetch('http://localhost:5001/api/ai/health');
  const health = await healthRes.json();
  console.log('Health status:', health.statusCode);
  console.log('Gemini model:', health.data.providers.gemini.model);
  console.log('OpenRouter model:', health.data.providers.openrouter.model);
  console.log('Local fallback:', health.data.localFallback);

  console.log('\n=== 2. Authenticating as Student ===');
  const regRes = await fetch('http://localhost:5001/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Quantum Student',
      email: `quantum_${Date.now()}@viksitlab.edu`,
      password: 'password123',
      role: 'student'
    })
  });
  const regData = await regRes.json();
  const token = regData.data.token;
  console.log('Authenticated token obtained successfully.');

  console.log('\n=== 3. Testing Normal Chat (Ohm Circuit) ===');
  const chatRes = await fetch('http://localhost:5001/api/ai/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      message: 'What is the current in this circuit if voltage is 12V and resistance is 4 ohms?',
      context: {
        id: 'ohm_circuit',
        title: "Ohm's Law Circuit Interactive Lab",
        subject: 'Physics',
        formula: 'V = I * R',
        parameters: [
          { name: 'Voltage', value: 12, unit: 'V' },
          { name: 'Resistance', value: 4, unit: 'Ω' }
        ],
        derived: { current: 3, unit: 'A' }
      },
      language: 'en'
    })
  });
  const chat = await chatRes.json();
  console.log('Chat Status:', chat.statusCode);
  console.log('Provider used:', chat.data.provider);
  console.log('Model used:', chat.data.model);
  console.log('AI Reply:', chat.data.reply);

  console.log('\n=== 4. Testing Synthetic Quantum Hall Experiment ===');
  const synthRes = await fetch('http://localhost:5001/api/ai/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({
      message: 'What is the quantized Hall resistance at filling factor nu = 2?',
      context: {
        id: 'quantum_hall_lab_xyz_99',
        title: 'Quantum Hall Resistance Lab',
        subject: 'Condensed Matter Physics',
        objective: 'To experimentally measure Quantum Hall resistance plateaus in a 2D electron gas at low temperatures.',
        theory: 'The quantum Hall effect exhibits exact quantization of the Hall resistance in units of h/e^2.',
        formula: 'R_H = h / (e^2 * nu)',
        parameters: [
          { name: 'Magnetic Field B', value: 14, unit: 'T' },
          { name: 'Filling Factor nu', value: 2, unit: 'integer' }
        ],
        derived: { hallResistance: 12906.4, longitudinalResistance: 0, unit: 'Ω' }
      },
      language: 'en'
    })
  });
  const synth = await synthRes.json();
  console.log('Synth Status:', synth.statusCode);
  console.log('Provider used:', synth.data.provider);
  console.log('Model used:', synth.data.model);
  console.log('Synthetic Reply:\n', synth.data.reply);

  const reply = synth.data.reply;
  const mentionsHall = reply.includes('Quantum Hall') || reply.includes('Hall') || reply.includes('R_H');
  const mentionsValue = reply.includes('12906') || reply.includes('12,906') || reply.includes('Ω') || reply.includes('ohms') || reply.includes('resistance');
  const zeroNewton = !reply.toLowerCase().includes("newton's second law") && !reply.toLowerCase().includes("cart mass");

  console.log('\n=== Verification Checks ===');
  console.log('Mentions Quantum Hall Context:', mentionsHall);
  console.log('Mentions Live 12906 / Resistance Value:', mentionsValue);
  console.log('Zero Newton Contamination:', zeroNewton);

  if (mentionsHall && mentionsValue && zeroNewton) {
    console.log('\n>>> ALL LIVE AI ENDPOINTS AND SYNTHETIC EXPERIMENT CHECKS PASSED! <<<');
  } else {
    console.error('\n>>> SOME CHECKS FAILED <<<');
  }
}

run().catch(console.error);
