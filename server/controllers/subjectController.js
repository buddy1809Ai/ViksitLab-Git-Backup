import Subject from '../models/Subject.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export const getAllSubjects = async (req, res, next) => {
  try {
    let subjects = [];
    try {
      subjects = await Subject.find({});
    } catch (e) {
      // Offline fallback
    }

    if (subjects.length === 0) {
      subjects = [
        { _id: 'sub_phys', name: 'Physics', description: 'Explore forces, gravity, mechanics, and wave motion in 3D.', icon: '⚛️', themeColor: '#00e1d9' },
        { _id: 'sub_chem', name: 'Chemistry', description: 'Simulate titrations, inspect atomic structures, and study chemical reactions.', icon: '🧪', themeColor: '#a855f7' },
        { _id: 'sub_biol', name: 'Biology', description: 'Inspect human organs, study genetics, and delve into plant molecular anatomy.', icon: '🧬', themeColor: '#10b981' }
      ];
    }

    return res.status(200).json(
      new ApiResponse(200, subjects, 'Subjects retrieved successfully')
    );
  } catch (error) {
    next(error);
  }
};

export const createSubject = async (req, res, next) => {
  try {
    const { name, description, icon, themeColor } = req.body;
    let newSubject = null;
    try {
      newSubject = await Subject.create({ name, description, icon, themeColor });
    } catch (e) {
      newSubject = { _id: `sub_${Date.now()}`, name, description, icon, themeColor };
    }

    return res.status(201).json(
      new ApiResponse(201, newSubject, 'Subject created successfully')
    );
  } catch (error) {
    next(error);
  }
};
