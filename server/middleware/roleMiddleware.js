import { ApiError } from '../utils/ApiError.js';

const roleMiddleware = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Not authenticated'));
    }

    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, `Forbidden access: Role '${req.user.role}' is unauthorized`));
    }

    next();
  };
};

export { roleMiddleware };
