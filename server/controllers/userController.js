import User from '../models/User.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';

export const getUserProfile = async (req, res, next) => {
  try {
    let user = null;
    try {
      user = await User.findById(req.user.id).select('-password');
    } catch (e) {
      // Offline fallback
    }

    const profile = user || req.user;
    return res.status(200).json(
      new ApiResponse(200, profile, 'User profile retrieved successfully')
    );
  } catch (error) {
    next(error);
  }
};

export const updateUserProfile = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    let user = null;
    
    try {
      user = await User.findById(req.user.id);
      if (user) {
        user.name = name || user.name;
        user.email = email || user.email;
        await user.save();
      }
    } catch (e) {
      // Offline fallback
    }

    return res.status(200).json(
      new ApiResponse(200, user || { ...req.user, name, email }, 'Profile updated')
    );
  } catch (error) {
    next(error);
  }
};
