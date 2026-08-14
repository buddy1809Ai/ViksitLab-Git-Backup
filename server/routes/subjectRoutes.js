import express from 'express';
import { getAllSubjects, createSubject } from '../controllers/subjectController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { roleMiddleware } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get('/', getAllSubjects);
router.post('/', authMiddleware, roleMiddleware('teacher'), createSubject);

export default router;
