/**
 * ViksitLab Voice Text Processor
 * Prepares raw AI text for natural, conversational neural speech synthesis.
 * Strips markdown, cleans math/code, and preserves language fidelity.
 */

/**
 * Remove markdown, citations, UI labels, and technical tags
 */
export function cleanTextForSpeech(text = '', language = 'en') {
  if (!text || typeof text !== 'string') return '';

  let cleaned = text;

  // 1. Remove code blocks and inline code
  cleaned = cleaned.replace(/```[\s\S]*?```/g, '');
  cleaned = cleaned.replace(/`([^`]+)`/g, '$1');

  // 2. Remove HTML tags
  cleaned = cleaned.replace(/<[^>]+>/g, '');

  // 3. Remove citations / brackets / timestamps / log tags
  cleaned = cleaned.replace(/\[(?:AI_SPEED|AI_E2E|REPORT_TRACE|VOICE_E2E)[^\]]*\]/gi, '');
  cleaned = cleaned.replace(/\[\d+\]/g, '');

  // 4. Remove Markdown formatting characters (headers, bold, italics, strikethrough, blockquotes)
  cleaned = cleaned.replace(/^[#>\s*+-]+/gm, '');
  cleaned = cleaned.replace(/[*_~#]/g, '');

  // 5. Expand scientific equations and mathematical notations based on language
  if (language === 'mr') {
    // Marathi equation expansions
    cleaned = cleaned
      .replace(/I\s*=\s*V\s*\/\s*R/gi, 'I बरोबर V भागिले R')
      .replace(/V\s*=\s*I\s*\*\s*R/gi, 'V बरोबर I गुणिले R')
      .replace(/V\s*=\s*IR/gi, 'V बरोबर I R')
      .replace(/F\s*=\s*m\s*\*\s*a/gi, 'F बरोबर m गुणिले a')
      .replace(/F\s*=\s*ma/gi, 'F बरोबर m a')
      .replace(/(\d+)\s*\/\s*(\d+)/g, '$1 भागिले $2')
      .replace(/(\d+)\s*Ω/g, '$1 ओहम')
      .replace(/Ω/g, 'ओहम')
      .replace(/°C/g, 'डिग्री सेल्सिअस')
      .replace(/Δ/g, 'डेल्टा ')
      .replace(/²/g, ' वर्ग')
      .replace(/³/g, ' घन');
  } else if (language === 'hi') {
    // Hindi equation expansions
    cleaned = cleaned
      .replace(/I\s*=\s*V\s*\/\s*R/gi, 'I बराबर V बटा R')
      .replace(/V\s*=\s*I\s*\*\s*R/gi, 'V बराबर I गुणा R')
      .replace(/V\s*=\s*IR/gi, 'V बराबर I R')
      .replace(/F\s*=\s*m\s*\*\s*a/gi, 'F बराबर m गुणा a')
      .replace(/F\s*=\s*ma/gi, 'F बराबर m a')
      .replace(/(\d+)\s*\/\s*(\d+)/g, '$1 बटा $2')
      .replace(/(\d+)\s*Ω/g, '$1 ओम')
      .replace(/Ω/g, 'ओम')
      .replace(/°C/g, 'डिग्री सेल्सियस')
      .replace(/Δ/g, 'डेल्टा ')
      .replace(/²/g, ' स्क्वायर')
      .replace(/³/g, ' क्यूब');
  } else if (language === 'hinglish') {
    // Hinglish equation expansions
    cleaned = cleaned
      .replace(/I\s*=\s*V\s*\/\s*R/gi, 'I equals V divided by R')
      .replace(/V\s*=\s*I\s*\*\s*R/gi, 'V equals I into R')
      .replace(/V\s*=\s*IR/gi, 'V equals I R')
      .replace(/F\s*=\s*ma/gi, 'F equals m a')
      .replace(/(\d+)\s*\/\s*(\d+)/g, '$1 divided by $2')
      .replace(/(\d+)\s*Ω/g, '$1 ohms')
      .replace(/Ω/g, 'ohms')
      .replace(/°C/g, 'degrees celsius');
  } else {
    // English equation expansions
    cleaned = cleaned
      .replace(/I\s*=\s*V\s*\/\s*R/gi, 'I equals voltage divided by resistance')
      .replace(/V\s*=\s*I\s*\*\s*R/gi, 'voltage equals current multiplied by resistance')
      .replace(/V\s*=\s*IR/gi, 'V equals I R')
      .replace(/F\s*=\s*m\s*\*\s*a/gi, 'force equals mass times acceleration')
      .replace(/F\s*=\s*ma/gi, 'F equals m a')
      .replace(/(\d+)\s*\/\s*(\d+)/g, '$1 divided by $2')
      .replace(/(\d+)\s*Ω/g, '$1 ohms')
      .replace(/Ω/g, 'ohms')
      .replace(/°C/g, 'degrees Celsius')
      .replace(/Δ/g, 'delta ')
      .replace(/²/g, ' squared')
      .replace(/³/g, ' cubed');
  }

  // 6. Clean excess punctuation and normalize whitespaces
  cleaned = cleaned.replace(/[:;]/g, ',');
  cleaned = cleaned.replace(/\s+/g, ' ').trim();

  return cleaned;
}

/**
 * Split text into natural sentence/clause chunks for neural speech synthesis.
 * Guarantees every chunk is <= maxChunkLen without ever breaking Devanagari or English words.
 */
export function chunkTextForTTS(text, maxChunkLen = 160) {
  if (!text || typeof text !== 'string') return [];
  const clean = text.trim();
  if (!clean) return [];
  if (clean.length <= maxChunkLen) return [clean];

  // 1. Split by major sentence delimiters: [.!?।\n]
  const rawSentences = clean.split(/(?<=[.!?।\n]+)\s+/);
  const sentenceUnits = [];

  for (const s of rawSentences) {
    const trimmed = s.trim();
    if (!trimmed) continue;

    if (trimmed.length <= maxChunkLen) {
      sentenceUnits.push(trimmed);
    } else {
      // 2. Subdivide long sentence by clause delimiters: [,;:—–-]
      const clauses = trimmed.split(/(?<=[,;:—–-]+)\s+/);
      for (const clause of clauses) {
        const clauseTrimmed = clause.trim();
        if (!clauseTrimmed) continue;

        if (clauseTrimmed.length <= maxChunkLen) {
          sentenceUnits.push(clauseTrimmed);
        } else {
          // 3. Subdivide long clause by word boundaries without splitting inside words
          const words = clauseTrimmed.split(/\s+/);
          let wordChunk = '';
          for (const word of words) {
            if (!word) continue;
            if ((wordChunk + ' ' + word).trim().length <= maxChunkLen) {
              wordChunk = (wordChunk + ' ' + word).trim();
            } else {
              if (wordChunk) sentenceUnits.push(wordChunk);
              wordChunk = word;
            }
          }
          if (wordChunk) sentenceUnits.push(wordChunk);
        }
      }
    }
  }

  // 4. Combine small units into chunks up to maxChunkLen
  const finalChunks = [];
  let currentChunk = '';

  for (const unit of sentenceUnits) {
    if ((currentChunk + ' ' + unit).trim().length <= maxChunkLen) {
      currentChunk = (currentChunk + ' ' + unit).trim();
    } else {
      if (currentChunk) finalChunks.push(currentChunk);
      currentChunk = unit;
    }
  }

  if (currentChunk) finalChunks.push(currentChunk);
  return finalChunks.filter(c => c.length > 0);
}
