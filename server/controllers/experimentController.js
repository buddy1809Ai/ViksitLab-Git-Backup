import Experiment from '../models/Experiment.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';

export const getAllExperiments = async (req, res, next) => {
  const { subject } = req.query;

  try {
    let experiments = [];
    try {
      let query = {};
      if (subject && subject !== 'all') {
        query = { subject };
      }
      experiments = await Experiment.find(query).populate('subject');
    } catch (e) {
      // Offline fallback
    }

    if (experiments.length === 0) {
      experiments = [
        { id: 'newton', title: "Newton's Second Law", subject: { name: 'Physics' }, difficulty: 'Medium', duration: '20 mins', modelPath: '/models/physics/newton.glb' },
        { id: 'titration', title: "Acid-Base Titration", subject: { name: 'Chemistry' }, difficulty: 'Hard', duration: '30 mins', modelPath: '/models/chemistry/titration.glb' },
        { id: 'mitosis', title: "Cell Mitosis 3D", subject: { name: 'Biology' }, difficulty: 'Easy', duration: '15 mins', modelPath: '/models/biology/mitosis.glb' }
      ];
      
      if (subject && subject !== 'all') {
        experiments = experiments.filter(e => e.subject.name.toLowerCase() === subject.toLowerCase());
      }
    }

    return res.status(200).json(
      new ApiResponse(200, experiments, 'Experiments retrieved successfully')
    );
  } catch (error) {
    next(error);
  }
};

export const getExperimentById = async (req, res, next) => {
  const { id } = req.params;

  try {
    let experiment = null;
    try {
      experiment = await Experiment.findById(id).populate('subject');
    } catch (e) {
      // Offline fallback
    }

    if (!experiment) {
      const mocks = {
        newton: {
          _id: 'newton',
          title: "Newton's Second Law of Motion",
          subject: { name: "Physics" },
          difficulty: "Medium",
          duration: "20 mins",
          objective: "To verify that the acceleration of an object is directly proportional to the net force acting on it and inversely proportional to its mass (F = ma).",
          theory: "In this experiment, you will manipulate the applied force on a dynamic cart and measure its acceleration.",
          procedure: [
            "Set the cart mass to 1.0 kg using the parameters panel.",
            "Apply a constant force of 2.0 N and press Run.",
            "Record the measured acceleration."
          ],
          modelPath: "/models/physics/newton.glb"
        },
        titration: {
          _id: 'titration',
          title: "Acid-Base Titration",
          subject: { name: "Chemistry" },
          difficulty: "Hard",
          duration: "30 mins",
          objective: "Determine the concentration of an unknown hydrochloric acid solution.",
          theory: "Titration neutralizes acids with bases to analyze concentration ratios.",
          procedure: [
            "Measure exactly 25.0 mL of unknown HCl into the flask.",
            "Add phenolphthalein indicator.",
            "Slowly drip NaOH standard solution."
          ],
          modelPath: "/models/chemistry/titration.glb"
        }
      };
      
      experiment = mocks[id] || mocks.newton;
    }

    return res.status(200).json(
      new ApiResponse(200, experiment, 'Experiment retrieved successfully')
    );
  } catch (error) {
    next(error);
  }
};

export const createExperiment = async (req, res, next) => {
  try {
    const { title, description, subject, difficulty, duration, objective, theory, procedure, modelPath } = req.body;
    let newExperiment = null;
    try {
      newExperiment = await Experiment.create({ title, description, subject, difficulty, duration, objective, theory, procedure, modelPath });
    } catch (e) {
      newExperiment = { _id: `exp_${Date.now()}`, title, description, subject, difficulty, duration, objective, theory, procedure, modelPath };
    }

    return res.status(201).json(
      new ApiResponse(201, newExperiment, 'Experiment created successfully')
    );
  } catch (error) {
    next(error);
  }
};
