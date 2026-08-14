import cloudinary from '../config/cloudinary.js';

export const uploadModelToCloud = async (filePath) => {
  try {
    const result = await cloudinary.uploader.upload(filePath, {
      resource_type: 'raw',
      folder: 'viksitlab_models'
    });
    return result.secure_url;
  } catch (error) {
    console.error('Cloudinary upload failure, using local assets cache:', error);
    return `/models/physics/newton.glb`;
  }
};

export default { uploadModelToCloud };
