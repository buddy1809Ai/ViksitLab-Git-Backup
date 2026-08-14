export const generateAIResponse = async (userMessage, context = {}) => {
  const lowerMsg = userMessage.toLowerCase();
  
  if (lowerMsg.includes('newton') || lowerMsg.includes('force') || lowerMsg.includes('mass')) {
    return "Recall Newton's Second Law: Acceleration (a) is Force (F) divided by Mass (m). Increasing force increases acceleration proportionally, while increasing mass decreases it under a constant force.";
  }
  
  if (lowerMsg.includes('titration') || lowerMsg.includes('indicator') || lowerMsg.includes('acid')) {
    return "During an acid-base titration, add the titrant slowly. When approaching the equivalence point, a single drop can trigger the color shift. Phenolphthalein turns light pink at a pH of about 8.2.";
  }

  return "I am your ViksitLab AI assistant. Ask me questions about force parameters, acid-base molarity, or cell structure steps!";
};

export default { generateAIResponse };
