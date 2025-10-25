import { Request, Response } from "express";
import multer from "multer";
import { uploadMultipleImages, uploadImagesToCloudinary, deleteImagesFromCloudinary } from "../utils/multiImageUpload";
import catchAsync from "../utils/catchAsync";
import { AppResponse } from "../utils/appResponse";

// Middleware to handle multiple image uploads
export const handleImageUpload = (req: Request, res: Response, next: Function) => {
  uploadMultipleImages(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ 
          status: 'error',
          message: 'File too large. Maximum size is 5MB per file.'
        });
      }
      if (err.code === 'LIMIT_FILE_COUNT') {
        return res.status(400).json({
          status: 'error',
          message: 'Too many files. Maximum 10 files allowed.'
        });
      }
      return res.status(400).json({     
        status: 'error',
        message: err.message  
      }); 
    } else if (err) {
      return res.status(400).json({
        status: 'error',
        message: err.message 
      });
    }
    next();
  });
};
 
// Controller function to upload images
export const uploadImages = catchAsync(async (req: Request, res: Response) => {
  const files = req.files as Express.Multer.File[];
  const folder = req.body.folder || "products";

  if (!files || files.length === 0) {
    return AppResponse(res, 400, "error", "No images provided", null);
  }

  try {
    const uploadedUrls = await uploadImagesToCloudinary(files, folder);
    
    return AppResponse(res, 200, "success", "Images uploaded successfully", {
      count: uploadedUrls.length,
      urls: uploadedUrls,
      folder: folder
    }); 
  } catch (error) {
    return AppResponse(res, 500, "error", "Failed to upload images", null);
  }
});

// Controller function to delete images
export const deleteImages = catchAsync(async (req: Request, res: Response) => {
  const { imageUrls } = req.body;

  if (!imageUrls || !Array.isArray(imageUrls) || imageUrls.length === 0) {
    return AppResponse(res, 400, "error", "No image URLs provided", null);
  }

  try {
    await deleteImagesFromCloudinary(imageUrls);
    
    return AppResponse(res, 200, "success", "Images deleted successfully", {
      deletedCount: imageUrls.length
    });
  } catch (error) {
    return AppResponse(res, 500, "error", "Failed to delete images", null);
  }
});

// Controller function to upload images for products specifically
export const uploadMenuItemImages = catchAsync(async (req: Request, res: Response) => {
  const files = req.files as Express.Multer.File[];

  if (!files || files.length === 0) {
    return AppResponse(res, 400, "error", "No menu item images provided", null);
  }

  try {
    const uploadedUrls = await uploadImagesToCloudinary(files, "products");
    
    return AppResponse(res, 200, "success", "Menu item images uploaded successfully", {
      count: uploadedUrls.length,
      urls: uploadedUrls
    });
  } catch (error) {
    return AppResponse(res, 500, "error", "Failed to upload menu item images", null);
  }
});

// Controller function to upload images for events specifically
export const uploadEventImages = catchAsync(async (req: Request, res: Response) => {
  const files = req.files as Express.Multer.File[];

  if (!files || files.length === 0) {
    return AppResponse(res, 400, "error", "No event images provided", null);
  }

  try {
    const uploadedUrls = await uploadImagesToCloudinary(files, "events");
    
    return AppResponse(res, 200, "success", "Event images uploaded successfully", {
      count: uploadedUrls.length,
      urls: uploadedUrls
    });
  } catch (error) {
    return AppResponse(res, 500, "error", "Failed to upload event images", null);
  }
});
 
// Controller function to upload user profile images
export const uploadProfileImage = catchAsync(async (req: Request, res: Response) => {
  const files = req.files as Express.Multer.File[];

  if (!files || files.length === 0) {
    return AppResponse(res, 400, "error", "No profile image provided", null);
  }

  if (files.length > 1) {
    return AppResponse(res, 400, "error", "Only one profile image allowed", null);
  }

  try {
    const uploadedUrls = await uploadImagesToCloudinary(files, "profiles");
    
    return AppResponse(res, 200, "success", "Profile image uploaded successfully", {
      url: uploadedUrls[0]
    });
  } catch (error) {
    return AppResponse(res, 500, "error", "Failed to upload profile image", null);
  }
}); 