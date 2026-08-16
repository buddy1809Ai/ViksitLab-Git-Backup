/**
 * ViksitLab Experiment Registry
 *
 * ARCHITECTURE RULE:
 * - This file registers KNOWN experiments with their simulation parameters.
 * - getExperimentConfig() NEVER silently falls back to Newton or any other experiment.
 * - Unknown IDs are synthesized generically or returned as null.
 * - Adding a new experiment here is sufficient for the AI to automatically support it.
 *   No changes to aiService, providerManager, QuizModal, or ReportModal are ever needed.
 */

export const experimentRegistry = {
  newton: {
    id: 'newton',
    title: "Newton's Second Law Interactive Lab",
    subject: 'Physics',
    difficulty: 'Medium',
    objective: "To verify that the acceleration of an object is directly proportional to net force and inversely proportional to mass (F = ma).",
    theory: "Acceleration is produced when a force acts on a mass. The greater the mass, the greater the amount of force needed to accelerate the object.",
    formula: "F = ma",
    parameters: [
      { id: 'force', name: 'Applied Force', value: 4.0, min: 0.5, max: 10.0, step: 0.5, unit: 'N' },
      { id: 'mass', name: 'Cart Mass', value: 2.0, min: 0.5, max: 5.0, step: 0.5, unit: 'kg' }
    ],
    computeDerived: (params) => {
      const force = params.find(p => p.id === 'force')?.value ?? 4.0;
      const mass = params.find(p => p.id === 'mass')?.value ?? 2.0;
      const accel = mass > 0 ? Number((force / mass).toFixed(2)) : 0;
      return { acceleration: accel, unit: 'm/s²' };
    },
    modelPath: '/models/physics/newton.glb'
  },

  ohm: {
    id: 'ohm',
    title: "Ohm's Law Circuit Interactive Lab",
    subject: 'Physics',
    difficulty: 'Easy',
    objective: "To demonstrate the mathematical relationship between Voltage, Current, and Resistance in a DC electric circuit (V = IR).",
    theory: "Ohm's Law states that current flowing through a conductor between two points is directly proportional to voltage across the two points.",
    formula: "V = IR",
    parameters: [
      { id: 'voltage', name: 'Voltage (V)', value: 12.0, min: 1.0, max: 24.0, step: 1.0, unit: 'V' },
      { id: 'resistance', name: 'Resistance (R)', value: 4.0, min: 1.0, max: 20.0, step: 1.0, unit: 'Ω' }
    ],
    computeDerived: (params) => {
      const v = params.find(p => p.id === 'voltage')?.value ?? 12.0;
      const r = params.find(p => p.id === 'resistance')?.value ?? 4.0;
      const current = r > 0 ? Number((v / r).toFixed(2)) : 0;
      return { current, unit: 'A' };
    },
    modelPath: '/models/physics/ohm.glb'
  },

  mitosis: {
    id: 'mitosis',
    title: "Cell Mitosis 3D Stage Lab",
    subject: 'Biology',
    difficulty: 'Easy',
    objective: "To observe eukaryotic cell division stages: Prophase, Metaphase, Anaphase, and Telophase.",
    theory: "Mitosis is a process of nuclear division in eukaryotic cells that occurs when a parent cell divides to produce two identical daughter cells.",
    formula: "Mitosis Stages (P-M-A-T)",
    parameters: [
      { id: 'stageIndex', name: 'Mitosis Stage', value: 2, min: 1, max: 4, step: 1, unit: 'Phase' },
      { id: 'magnification', name: 'Microscope Lens', value: 400, min: 100, max: 1000, step: 100, unit: 'x' }
    ],
    computeDerived: (params) => {
      const stageIdx = params.find(p => p.id === 'stageIndex')?.value ?? 2;
      const stageNames = ['Prophase', 'Metaphase', 'Anaphase', 'Telophase'];
      const activeStage = stageNames[Math.min(Math.max(stageIdx - 1, 0), 3)];
      return { activeStage, unit: 'Phase' };
    },
    modelPath: '/models/biology/mitosis.glb'
  },

  photosynthesis: {
    id: 'photosynthesis',
    title: "Photosynthesis Rate & Limiting Factors Lab",
    subject: 'Biology',
    difficulty: 'Medium',
    objective: "To measure how light intensity and CO2 concentration influence oxygen production rate in aquatic plants.",
    theory: "Photosynthesis converts light energy into chemical energy: 6CO2 + 6H2O + Light -> C6H12O6 + 6O2.",
    formula: "6CO2 + 6H2O + Light -> C6H12O6 + 6O2",
    parameters: [
      { id: 'light', name: 'Light Intensity', value: 50, min: 10, max: 100, step: 10, unit: '%' },
      { id: 'co2', name: 'CO2 Concentration', value: 300, min: 100, max: 1000, step: 50, unit: 'ppm' }
    ],
    computeDerived: (params) => {
      const light = params.find(p => p.id === 'light')?.value ?? 50;
      const co2 = params.find(p => p.id === 'co2')?.value ?? 300;
      const rate = Number(((light * 0.4) + (co2 * 0.05)).toFixed(1));
      return { oxygenBubbleRate: rate, unit: 'bubbles/min' };
    },
    modelPath: '/models/biology/photosynthesis.glb'
  },

  titration: {
    id: 'titration',
    title: "Acid-Base Titration Lab",
    subject: 'Chemistry',
    difficulty: 'Hard',
    objective: "To determine unknown acid concentration using volumetric neutralisation analysis with Phenolphthalein indicator.",
    theory: "At equivalence point, moles of acid equal moles of base (M1V1 = M2V2). Phenolphthalein changes from colorless to light pink at pH 8.2-10.",
    formula: "M1 * V1 = M2 * V2",
    parameters: [
      { id: 'titrantVol', name: 'NaOH Volume Added', value: 25.0, min: 0.0, max: 50.0, step: 0.5, unit: 'mL' },
      { id: 'acidMolarity', name: 'HCl Molarity', value: 0.1, min: 0.05, max: 0.5, step: 0.05, unit: 'M' }
    ],
    computeDerived: (params) => {
      const vol = params.find(p => p.id === 'titrantVol')?.value ?? 25.0;
      const ph = vol < 24.5 ? Number((2.0 + (vol * 0.15)).toFixed(1)) : vol <= 25.5 ? 7.0 : Number((10.0 + (vol * 0.05)).toFixed(1));
      const color = ph >= 8.2 ? 'Pink' : 'Colorless';
      return { ph, indicatorColor: color, unit: 'pH' };
    },
    modelPath: '/models/chemistry/titration.glb'
  },

  /**
   * Human Respiratory Gas Exchange Simulator
   * Added to prove that the AI universal architecture requires ZERO AI code changes
   * for new experiments. This experiment was NOT in the original registry.
   * Chat, Hint, Quiz, and Report all work automatically from this context alone.
   */
  respiratory: {
    id: 'respiratory',
    title: "Human Respiratory Gas Exchange Simulator",
    subject: 'Biology',
    difficulty: 'Medium',
    objective: "To simulate and measure oxygen and CO2 gas exchange across the alveolar membrane in human lungs, and understand the relationship between respiratory rate and gas exchange efficiency.",
    theory: "Gas exchange occurs by diffusion across the thin alveolar-capillary membrane. Oxygen moves from the alveoli (high pO2 ≈ 105 mmHg) into deoxygenated blood, while CO2 moves in the opposite direction. Fick's Law governs the rate: V = A × D × (P1 - P2) / T, where A = surface area, D = diffusion coefficient, T = membrane thickness.",
    formula: "V = A × D × (P1 - P2) / T  (Fick's Law of Diffusion)",
    procedure: [
      "1. Set the respiratory rate (breaths per minute) using the slider.",
      "2. Adjust oxygen concentration in inhaled air (normal = 21%).",
      "3. Adjust CO2 concentration in inhaled air (normal = 0.04%).",
      "4. Observe calculated oxygen uptake (mL/min) and CO2 output (mL/min).",
      "5. Note how increasing respiratory rate increases gas exchange efficiency.",
      "6. Explore the effect of reduced oxygen concentration on uptake.",
      "7. Record observations in the lab report."
    ],
    parameters: [
      { id: 'respiratoryRate', name: 'Respiratory Rate', value: 15, min: 5, max: 40, step: 1, unit: 'breaths/min' },
      { id: 'oxygenConcentration', name: 'Inhaled O₂ Concentration', value: 21, min: 10, max: 21, step: 0.5, unit: '%' },
      { id: 'co2Concentration', name: 'Inhaled CO₂ Concentration', value: 0.04, min: 0.04, max: 5, step: 0.1, unit: '%' }
    ],
    computeDerived: (params) => {
      const rate = params.find(p => p.id === 'respiratoryRate')?.value ?? 15;
              const o2Pct = params.find(p => p.id === 'oxygenConcentration')?.value ?? 21;
      const tidalVolume = 0.5; // litres per breath
      const oxygenUptake = Number((rate * tidalVolume * (o2Pct / 21) * 0.25 * 1000).toFixed(1));
      const co2Output = Number((rate * tidalVolume * 0.2 * 1000).toFixed(1));
      const alveolarPO2 = Number(((o2Pct / 100) * 760 - 47).toFixed(1));
      return { oxygenUptake, co2Output, alveolarPO2, unit: 'mL/min' };
    },
    modelPath: '/models/biology/respiratory.glb'
  }
};

/**
 * Numeric ID → slug mapping (for legacy DB references)
 */
const NUMERIC_EXPERIMENT_MAP = {
  '1': 'newton',
  '2': 'titration',
  '3': 'mitosis',
  '4': 'ohm',
  '5': 'photosynthesis',
  '6': 'respiratory'
};

/**
 * Universal Experiment Resolver
 *
 * CRITICAL RULES:
 * 1. NEVER silently falls back to Newton or any other experiment.
 * 2. Unknown IDs return a synthesized generic config (not Newton).
 * 3. Returns null only if idOrSlug is explicitly null/undefined/empty,
 *    allowing callers to show a proper "no experiment selected" state.
 */
export const getExperimentConfig = (idOrSlug) => {
  // Explicit null/undefined/empty → caller must handle missing experiment
  if (idOrSlug === null || idOrSlug === undefined || idOrSlug === '') {
    return null;
  }

  const rawKey = String(idOrSlug).trim();

  if (!rawKey) {
    return null;
  }

  // 1. Direct key match (fastest path)
  if (experimentRegistry[rawKey]) {
    return experimentRegistry[rawKey];
  }

  // 2. Numeric ID mapping
  if (NUMERIC_EXPERIMENT_MAP[rawKey] && experimentRegistry[NUMERIC_EXPERIMENT_MAP[rawKey]]) {
    return experimentRegistry[NUMERIC_EXPERIMENT_MAP[rawKey]];
  }

  // 3. Case-insensitive / partial title match
  const lower = rawKey.toLowerCase();
  for (const [, exp] of Object.entries(experimentRegistry)) {
    if (
      exp.id.toLowerCase() === lower ||
      exp.title.toLowerCase().includes(lower) ||
      lower.includes(exp.id.toLowerCase())
    ) {
      return exp;
    }
  }

  // 4. Synthesize a generic config for a brand-new uncatalogued experiment.
  //    The AI will reason from whatever context fields are populated here.
  //    NEVER defaults to Newton or any known experiment.
  const cleanTitle = rawKey
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());

  const guessedTitle = (cleanTitle.toLowerCase().includes('lab') || cleanTitle.toLowerCase().includes('experiment') || cleanTitle.toLowerCase().includes('simulator'))
    ? cleanTitle
    : `${cleanTitle} Lab`;

  const guessedSubject =
    lower.includes('bio') || lower.includes('cell') || lower.includes('plant') || lower.includes('respiratory') || lower.includes('heart') || lower.includes('organ')
      ? 'Biology'
      : lower.includes('chem') || lower.includes('acid') || lower.includes('reaction') || lower.includes('titrat') || lower.includes('molar')
      ? 'Chemistry'
      : lower.includes('math') || lower.includes('calcul') || lower.includes('statistics')
      ? 'Mathematics'
      : 'Physics';

  console.warn(`[ExperimentRegistry] Synthesizing dynamic config for unknown experiment: "${rawKey}". This experiment is not in the registry — all AI features will work automatically via ExperimentContext.`);

  return {
    id: rawKey,
    title: guessedTitle,
    subject: guessedSubject,
    difficulty: 'Medium',
    objective: `To experimentally investigate and quantify the governing principles of ${guessedTitle}.`,
    theory: `The scientific principles of ${guessedTitle} establish measurable relationships between its variables. Students observe how changes in independent parameters affect dependent measurements.`,
    formula: null, // AI will NOT invent a formula; it will state that the formula is experiment-specific
    procedure: [
      '1. Initialise the simulation and observe the default state.',
      '2. Modify the independent parameter incrementally.',
      '3. Record the dependent variable response at each step.',
      '4. Analyse the relationship between input and output variables.',
      '5. Draw conclusions supported by recorded data.'
    ],
    parameters: [
      { id: 'primary_param', name: `${guessedTitle} Primary Variable`, value: 50, min: 0, max: 100, step: 5, unit: 'units' },
      { id: 'secondary_param', name: `${guessedTitle} Secondary Variable`, value: 25, min: 0, max: 100, step: 5, unit: 'units' }
    ],
    computeDerived: (params) => {
      const primary = params.find(p => p.id === 'primary_param')?.value ?? 50;
      const secondary = params.find(p => p.id === 'secondary_param')?.value ?? 25;
      const result = secondary > 0 ? Number((primary / secondary).toFixed(3)) : 0;
      return { experimentResult: result, unit: 'ratio' };
    },
    modelPath: '/models/generic/lab.glb',
    _isSynthesized: true // flag for diagnostics panel
  };
};

export default experimentRegistry;
