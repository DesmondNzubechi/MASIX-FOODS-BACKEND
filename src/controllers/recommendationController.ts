import { AuthenticatedRequest } from '../types/types';
import { Response } from 'express';
import catchAsync from '../utils/catchAsync';
import {
  getPopularMenuItems as getPopularMenuItemsService,
  getSimilarMenuItems as getSimilarMenuItemsService,
  getPersonalizedRecommendations as getPersonalizedRecommendationsService,
  getTrendingMenuItems as getTrendingMenuItemsService,
} from '../services/recommendationService';

// Get popular menu items
export const getPopularMenuItems = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
  const { limit } = req.query;
  const menuItems = await getPopularMenuItemsService(Number(limit) || 10);
 
  res.status(200).json({
    status: 'success',
    results: menuItems.length,
    data: {
      menuItems,
    },
  });
});

// Get similar menu items
export const getSimilarMenuItems = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
  const { menuItemId } = req.params;
  const { limit } = req.query;
  const menuItems = await getSimilarMenuItemsService(menuItemId, Number(limit) || 5);

  res.status(200).json({
    status: 'success',
    results: menuItems.length,
    data: {
      menuItems,
    },
  });
});

// Get personalized recommendations
export const getPersonalizedRecommendations = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
  const { limit } = req.query;
  const menuItems = await getPersonalizedRecommendationsService(String(req.user!._id), Number(limit) || 10);

  res.status(200).json({
    status: 'success',
    results: menuItems.length,
    data: {
      menuItems,
    },
  });
});

// Get trending menu items
export const getTrendingMenuItems = catchAsync(async (req: AuthenticatedRequest, res: Response) => {
  const { limit } = req.query;
  const menuItems = await getTrendingMenuItemsService(Number(limit) || 10);

  res.status(200).json({
    status: 'success',
    results: menuItems.length,
    data: {
      menuItems,
    },
  });
}); 