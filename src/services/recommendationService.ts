import Menu from '../models/menuModel';
import Order from '../models/orderModel';
import { AppError } from '../errors/appError';

// Get popular menu items based on sales
export const getPopularMenuItems = async (limit = 10) => {
  const popularMenuItems = await Order.aggregate([
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.menuItem',
        totalSold: { $sum: '$items.quantity' },
      },
    },
    { $sort: { totalSold: -1 } },
    { $limit: limit },
    {
      $lookup: {
        from: 'menus',
        localField: '_id',
        foreignField: '_id',
        as: 'menuItem',
      },
    },
    { $unwind: '$menuItem' },
    {
      $project: {
        _id: '$menuItem._id',
        name: '$menuItem.name',
        price: '$menuItem.price',
        images: '$menuItem.images',
        totalSold: 1,
      },
    },
  ]);

  return popularMenuItems;
};

// Get similar menu items based on category and price range
export const getSimilarMenuItems = async (menuItemId: string, limit = 5) => {
  const menuItem = await Menu.findById(menuItemId);
  if (!menuItem) {
    throw new AppError('Menu item not found', 404);
  }

  const similarMenuItems = await Menu.find({
    _id: { $ne: menuItemId },
    category: menuItem.category,
    price: {
      $gte: menuItem.price * 0.7,
      $lte: menuItem.price * 1.3,
    },
  })
    .limit(limit)
    .select('name price images category');

  return similarMenuItems;
};

// Get personalized recommendations based on user's order history
export const getPersonalizedRecommendations = async (userId: string, limit = 10) => {
  // Get user's order history
  const userOrders = await Order.find({ user: userId })
    .populate('items.menuItem');

  if (userOrders.length === 0) {
    // If no order history, return popular menus
    return getPopularMenuItems(limit);
  }

  // Extract categories from user's orders
  const userCategories = new Set();
  userOrders.forEach(order => {
    order.items.forEach(item => {
      if (typeof item.menuItem === 'object' && item.menuItem !== null && 'category' in item.menuItem) {
        userCategories.add((item.menuItem as any).category);
      }
    });
  });

  // Get menus from user's preferred categories
  const recommendations = await Menu.find({
    category: { $in: Array.from(userCategories) },
    _id: {
      $nin: userOrders.flatMap(order =>
        order.items.map(item => (typeof item.menuItem === 'object' && item.menuItem !== null && '_id' in item.menuItem ? (item.menuItem as any)._id : undefined))
      ),
    },
  })
    .sort('-createdAt')
    .limit(limit)
    .select('name price images category');

  return recommendations;
};

// Get trending menus (menus with recent sales)
export const getTrendingMenuItems = async (limit = 10) => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const trendingMenuItems = await Order.aggregate([
    {
      $match: {
        createdAt: { $gte: thirtyDaysAgo },
        status: { $ne: 'cancelled' },
      },
    },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.menuItem',
        recentSales: { $sum: '$items.quantity' },
      },
    },
    { $sort: { recentSales: -1 } },
    { $limit: limit },
    {
      $lookup: {
        from: 'menus',
        localField: '_id',
        foreignField: '_id',
        as: 'menuItem',
      },
    },
    { $unwind: '$menuItem' },
    {
      $project: {
        _id: '$menuItem._id',
        name: '$menuItem.name',
        price: '$menuItem.price',
        images: '$menuItem.images',
        recentSales: 1,
      },
    },
  ]);

  return trendingMenuItems;
};
