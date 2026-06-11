const cloudinary = require('../config/cloudinary');
const AppError = require('../utils/AppError');
const { cloudinary: cloudinaryConfig } = require('../config/env');

const uploadService = {
  uploadImage: async (file, folder = 'clothio') => {
    if (!cloudinaryConfig.cloudName) {
      throw new AppError('Cloudinary is not configured', 500);
    }

    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder, resource_type: 'image' },
        (error, result) => {
          if (error) reject(new AppError('Image upload failed', 500));
          else resolve(result.secure_url);
        }
      );
      stream.end(file.buffer);
    });
  },

  uploadMultiple: async (files, folder = 'clothio') => {
    const urls = await Promise.all(files.map((file) => uploadService.uploadImage(file, folder)));
    return urls;
  },
};

module.exports = uploadService;
