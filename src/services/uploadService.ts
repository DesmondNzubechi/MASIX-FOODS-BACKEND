import { v2 as cloudinary } from 'cloudinary';
import { AppError } from '../errors/appError';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const uploadImage = async (file: Express.Multer.File) => {
  try {
    const result = await cloudinary.uploader.upload(file.path, {
      folder: 'masixfoods/menu',
      use_filename: true,
      unique_filename: true,
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
    };
  } catch (error) {
    throw new AppError('Failed to upload image', 500);
  }
};

export const deleteImage = async (publicId: string) => {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    throw new AppError('Failed to delete image', 500);
  }
};

export const updateImage = async (
  file: Express.Multer.File,
  oldPublicId: string
) => {
  try {
    // Delete old image
    await deleteImage(oldPublicId);

    // Upload new image
    const result = await cloudinary.uploader.upload(file.path, {
      folder: 'masixfoods/menu',
      use_filename: true,
      unique_filename: true,
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
    };
  } catch (error) {
    throw new AppError('Failed to update image', 500);
  }
}; 