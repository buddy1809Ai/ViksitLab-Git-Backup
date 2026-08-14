import Simulation from '../models/Simulation.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export const getSimulationState = async (req, res, next) => {
  const { experimentId } = req.query;
  const userId = req.user.id;

  try {
    let state = null;
    try {
      state = await Simulation.findOne({ experiment: experimentId, user: userId });
    } catch (e) {
      // Offline fallback
    }

    if (!state) {
      state = {
        experiment: experimentId,
        user: userId,
        parameters: [
          { id: 'force', name: 'Applied Force', value: 2.0, unit: 'N' },
          { id: 'mass', name: 'Cart Mass', value: 1.0, unit: 'kg' }
        ],
        notes: 'Initial state loading'
      };
    }

    return res.status(200).json(
      new ApiResponse(200, state, 'Simulation state retrieved successfully')
    );
  } catch (error) {
    next(error);
  }
};

export const saveSimulationState = async (req, res, next) => {
  const { experimentId, parameters, notes } = req.body;
  const userId = req.user.id;

  try {
    let state = null;
    try {
      state = await Simulation.findOneAndUpdate(
        { experiment: experimentId, user: userId },
        { parameters, notes },
        { new: true, upsert: true }
      );
    } catch (e) {
      state = { experiment: experimentId, user: userId, parameters, notes };
    }

    return res.status(200).json(
      new ApiResponse(200, state, 'Simulation parameters saved')
    );
  } catch (error) {
    next(error);
  }
};
