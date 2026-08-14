import express from 'express';
import { getAllExperiments, getExperimentById, createExperiment } from '../controllers/experimentController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { roleMiddleware } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/', getAllExperiments);
router.get('/:id', getExperimentById);
router.post('/', authMiddleware, roleMiddleware('teacher'), createExperiment);

export default router;
