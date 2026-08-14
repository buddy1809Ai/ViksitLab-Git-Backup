import { generateRecommendations } from '../services/recommendationService.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export const getUserRecommendations = async (req, res, next) => {
  const userId = req.user.id;

  try {
    const recommendations = await generateRecommendations(userId);
    return res.status(200).json(
      new ApiResponse(200, recommendations, 'Recommendations retrieved successfully')
    );
  } catch (error) {
    next(error);
  }
};
