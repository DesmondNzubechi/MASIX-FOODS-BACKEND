import { Request, Response } from 'express';
import catchAsync from '../utils/catchAsync';
import { AppError } from '../errors/appError';
import Order from '../models/orderModel';
import Menu from '../models/menuModel';
import User from '../models/userModel';
import Review from '../models/reviewModel';
import { startOfDay, endOfDay, subDays } from 'date-fns';
import { uploadImage, updateImage, deleteImage } from '../services/uploadService';
import {
  getMonthlySales,
  getTopMenuItems,
  getSalesByCategory,
  getCustomerDemographics,
  getInventoryStatus,
} from '../services/analyticsService';
 
// At the top, define an interface for image objects if not already present
interface UploadedImage {
  url: string;
  publicId: string;
}

// Dashboard Overview
export const getDashboardOverview = catchAsync(async (req: Request, res: Response) => {
  // Get date range for analytics
  const today = new Date();
  const lastWeek = subDays(today, 7);

  // Get sales overview
  const [todaySales, weeklySales, totalSales] = await Promise.all([
    Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startOfDay(today) },
          status: { $in: ['confirmed', 'preparing', 'ready', 'delivered', 'picked_up'] },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$totalAmount' },
          count: { $sum: 1 },
        },
      },
    ]),
    Order.aggregate([
      {
        $match: {
          createdAt: { $gte: lastWeek },
          status: { $in: ['confirmed', 'preparing', 'ready', 'delivered', 'picked_up'] },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$totalAmount' },
          count: { $sum: 1 },
        },
      },
    ]),
    Order.aggregate([
      {
        $match: {
          status: { $in: ['confirmed', 'preparing', 'ready', 'delivered', 'picked_up'] },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$totalAmount' },
        },
      },
    ]),
  ]);

  // Get recent orders
  const recentOrders = await Order.find()
    .populate('user', 'fullName email')
    .sort('-createdAt')
    .limit(5);

  // Get inventory warnings (menu items with low stock)
  const lowStockMenuItems = await Menu.find({ stock: { $lt: 10 } })
    .select('name stock price')
    .limit(5);

  // Get pending reviews
  const pendingReviews = await Review.find({ status: 'pending' })
    .populate('user', 'fullName')
    .populate('menuItem', 'name')
    .sort('-createdAt')
    .limit(5);

  res.status(200).json({
    status: 'success',
    data: {
      sales: {
        today: todaySales[0] || { total: 0, count: 0 },
        weekly: weeklySales[0] || { total: 0, count: 0 },
        total: totalSales[0]?.total || 0,
      },
      recentOrders,
      lowStockMenuItems,
      pendingReviews,
    },
  });
});

// Menu Management
export const getMenuItems = catchAsync(async (req: Request, res: Response) => {
  const { page = 1, limit = 10, search, category } = req.query;
  const query: any = {};

  if (search) {
    query.name = { $regex: search, $options: 'i' };
  }

  if (category) {
    query.category = category;
  }

  const menuItems = await Menu.find(query)
    .sort('-createdAt')
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit));

  const total = await Menu.countDocuments(query);

  res.status(200).json({
    status: 'success',
    results: menuItems.length,
    total,
    data: {
      menuItems,
    },
  });
});

export const createMenuItem = catchAsync(async (req: Request, res: Response) => {
  const { images, ...menuItemData } = req.body;

  // Upload images if provided
  let uploadedImages: UploadedImage[] = [];
  if (req.files && Array.isArray(req.files)) {
    uploadedImages = await Promise.all(
      req.files.map((file: Express.Multer.File) => uploadImage(file))
    );
  }

  const menuItem = await Menu.create({
    ...menuItemData,
    images: uploadedImages.map(img => ({
      url: img.url,
      publicId: img.publicId,
    })),
  });

  res.status(201).json({
    status: 'success',
    data: {
      menuItem,
    },
  });
});

export const updateMenuItem = catchAsync(async (req: Request, res: Response) => {
  const { images, ...updateData } = req.body;
  const menuItem = await Menu.findById(req.params.id);

  if (!menuItem) {
    throw new AppError('No menu item found with that ID', 404);
  }

  // Handle image updates
  if (req.files && Array.isArray(req.files)) {
    const uploadedImages: UploadedImage[] = await Promise.all(
      req.files.map((file: Express.Multer.File) => uploadImage(file))
    );

    // Delete old images if specified
    const imagesArray = Array.isArray(menuItem.images) ? menuItem.images : [];
    const imagesPublicIds: string[] = Array.isArray(images) ? images : [];
    const imagesToDelete = imagesArray.filter((img) => {
      if (typeof img === 'object' && img !== null && 'publicId' in img) {
        return !imagesPublicIds.includes((img as UploadedImage).publicId);
      }
      return false;
    });
    await Promise.all(imagesToDelete.map((img) => {
      if (typeof img === 'object' && img !== null && 'publicId' in img) {
        return deleteImage((img as UploadedImage).publicId);
      }
      return Promise.resolve();
    }));

    // Add new images
    updateData.images = [
      ...imagesPublicIds.map((publicId: string) => {
        const found = imagesArray.find((img) => typeof img === 'object' && img !== null && 'publicId' in img && (img as UploadedImage).publicId === publicId);
        return {
          url: found && typeof found === 'object' && 'url' in found ? (found as UploadedImage).url : '',
          publicId,
        };
      }),
      ...uploadedImages.map((img) => ({ url: img.url, publicId: img.publicId })),
    ];
  }

  const updatedMenuItem = await Menu.findByIdAndUpdate(
    req.params.id,
    updateData,
    {
      new: true,
      runValidators: true,
    }
  );

  res.status(200).json({
    status: 'success',
    data: {
      menuItem: updatedMenuItem,
    },
  });
});

export const deleteMenuItem = catchAsync(async (req: Request, res: Response) => {
  const menuItem = await Menu.findById(req.params.id);

  if (!menuItem) {
    throw new AppError('No menu item found with that ID', 404);
  }

  // Delete all menu item images
  const imagesArray = Array.isArray(menuItem.images) ? menuItem.images : [];
  const imagesToDelete = imagesArray.filter((img) => {
    if (typeof img === 'object' && img !== null && 'publicId' in img) {
      return true;
    }
    return false;
  });
  await Promise.all(imagesToDelete.map((img) => {
    if (typeof img === 'object' && img !== null && 'publicId' in img) {
      return deleteImage((img as UploadedImage).publicId);
    }
    return Promise.resolve();
  }));

  await Menu.findByIdAndDelete(req.params.id);

  res.status(204).json({
    status: 'success',
    data: null,
  });
});

// Order Management
export const getOrders = catchAsync(async (req: Request, res: Response) => {
  const { page = 1, limit = 10, status, startDate, endDate, customer } = req.query;
  const query: any = {};

  if (status) {
    query.status = status;
  }

  if (startDate && endDate) {
    query.createdAt = {
      $gte: new Date(startDate as string),
      $lte: new Date(endDate as string),
    };
  }

  if (customer) {
    query.user = customer;
  }

  const orders = await Order.find(query)
    .populate('user', 'fullName email')
    .sort('-createdAt')
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit));

  const total = await Order.countDocuments(query);

  res.status(200).json({
    status: 'success',
    results: orders.length,
    total,
    data: {
      orders,
    },
  });
});

// User Management
export const getUsers = catchAsync(async (req: Request, res: Response) => {
  const { page = 1, limit = 10, search } = req.query;
  const query: any = {};

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const users = await User.find(query)
    .select('-password')
    .sort('-createdAt')
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit));

  const total = await User.countDocuments(query);

  res.status(200).json({
    status: 'success',
    results: users.length,
    total,
    data: {
      users,
    },
  });
});

export const updateUserRole = catchAsync(async (req: Request, res: Response) => {
  const { role } = req.body;

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    {
      new: true,
      runValidators: true,
    }
  ).select('-password');

  if (!user) {
    throw new AppError('No user found with that ID', 404);
  }

  res.status(200).json({
    status: 'success',
    data: {
      user,
    },
  });
});

// Review Management
export const getReviews = catchAsync(async (req: Request, res: Response) => {
  const { page = 1, limit = 10, status } = req.query;
  const query: any = {};

  if (status) {
    query.status = status;
  }

  const reviews = await Review.find(query)
    .populate('user', 'fullName')
    .populate('menuItem', 'name')
    .sort('-createdAt')
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit));

  const total = await Review.countDocuments(query);

  res.status(200).json({
    status: 'success',
    results: reviews.length,
    total,
    data: {
      reviews,
    },
  });
});

// Analytics endpoints
export const getAnalytics = catchAsync(async (req: Request, res: Response) => {
  const [
    monthlySales,
    topMenuItems,
    salesByCategory,
    customerDemographics,
    inventoryStatus,
  ] = await Promise.all([
    getMonthlySales(),
    getTopMenuItems(),
    getSalesByCategory(),
    getCustomerDemographics(),
    getInventoryStatus(),
  ]);

  res.status(200).json({
    status: 'success',
    data: {
      monthlySales,
      topMenuItems,
      salesByCategory,
      customerDemographics,
      inventoryStatus,
    },
  });
});

// Get specific analytics
export const getMonthlySalesData = catchAsync(async (req: Request, res: Response) => {
  const monthlySales = await getMonthlySales();

  res.status(200).json({
    status: 'success',
    data: {
      monthlySales,
    },
  });
});

export const getTopMenuItemsData = catchAsync(async (req: Request, res: Response) => {
  const { limit } = req.query;
  const topMenuItems = await getTopMenuItems(Number(limit) || 10);

  res.status(200).json({
    status: 'success',
    data: {
      topMenuItems,
    },
  });
});

export const getSalesByCategoryData = catchAsync(async (req: Request, res: Response) => {
  const salesByCategory = await getSalesByCategory();

  res.status(200).json({
    status: 'success',
    data: {
      salesByCategory,
    },
  });
});

export const getCustomerDemographicsData = catchAsync(async (req: Request, res: Response) => {
  const customerDemographics = await getCustomerDemographics();

  res.status(200).json({
    status: 'success',
    data: {
      customerDemographics,
    },
  });
});

export const getInventoryStatusData = catchAsync(async (req: Request, res: Response) => {
  const inventoryStatus = await getInventoryStatus();

  res.status(200).json({
    status: 'success',
    data: {
      inventoryStatus,
    },
  });
}); 