import Order from '../models/orderModel';
import Menu from '../models/menuModel';
import { startOfMonth, endOfMonth, subMonths, format } from 'date-fns';

// Get sales data for the last 12 months
export const getMonthlySales = async () => {
  const twelveMonthsAgo = subMonths(new Date(), 11);
  const startDate = startOfMonth(twelveMonthsAgo);

  const monthlySales = await Order.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate },
        status: { $in: ['confirmed', 'preparing', 'ready', 'delivered', 'picked_up'] },
      },
    },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
        },
        totalSales: { $sum: '$totalAmount' },
        orderCount: { $sum: 1 },
      },
    },
    {
      $sort: {
        '_id.year': 1,
        '_id.month': 1,
      },
    },
  ]);

  return monthlySales.map(sale => ({
    month: format(new Date(sale._id.year, sale._id.month - 1), 'MMM yyyy'),
    totalSales: sale.totalSales,
    orderCount: sale.orderCount,
  }));
};

// Get top selling menu items
export const getTopMenuItems = async (limit = 10) => {
  const topMenuItems = await Order.aggregate([
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.menuItem',
        totalSold: { $sum: '$items.quantity' },
        totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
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
        totalSold: 1,
        totalRevenue: 1,
      },
    },
  ]);

  return topMenuItems;
};

// Get top menu items data for admin dashboard
export const getTopMenuItemsData = async () => {
  return await getTopMenuItems(10);
};

// Get sales by category
export const getSalesByCategory = async () => {
  const salesByCategory = await Order.aggregate([
    { $unwind: '$items' },
    {
      $lookup: {
        from: 'menus',
        localField: 'items.product',
        foreignField: '_id',
        as: 'menuItem',
      },
    },
    { $unwind: '$menuItem' },
    {
      $group: {
        _id: '$product.category',
        totalSales: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
        totalItems: { $sum: '$items.quantity' },
      },
    },
    { $sort: { totalSales: -1 } },
  ]);

  return salesByCategory;
};

// Get customer demographics
export const getCustomerDemographics = async () => {
  const customerDemographics = await Order.aggregate([
    {
      $lookup: {
        from: 'users',
        localField: 'user',
        foreignField: '_id',
        as: 'user',
      },
    },
    { $unwind: '$user' },
    {
      $group: {
        _id: {
          country: '$shippingAddress.country',
          city: '$shippingAddress.city',
        },
        customerCount: { $addToSet: '$user._id' },
        totalOrders: { $sum: 1 },
        totalSpent: { $sum: '$totalAmount' },
      },
    },
    {
      $project: {
        _id: 0,
        country: '$_id.country',
        city: '$_id.city',
        customerCount: { $size: '$customerCount' },
        totalOrders: 1,
        totalSpent: 1,
      },
    },
    { $sort: { totalSpent: -1 } },
  ]);

  return customerDemographics;
};

// Get inventory status
export const getInventoryStatus = async () => {
  const inventoryStatus = await Menu.aggregate([
    {
      $group: {
        _id: '$category',
        totalMenuItems: { $sum: 1 },
        lowStock: {
          $sum: {
            $cond: [{ $lt: ['$stock', 10] }, 1, 0],
          },
        },
        outOfStock: {
          $sum: {
            $cond: [{ $eq: ['$stock', 0] }, 1, 0],
          },
        },
        totalValue: { $sum: { $multiply: ['$price', '$stock'] } },
      },
    },
    {
      $project: {
        _id: 0,
        category: '$_id',
        totalMenuItems: 1,
        lowStock: 1,
        outOfStock: 1,
        totalValue: 1,
      },
    },
    { $sort: { totalValue: -1 } },
  ]);

  return inventoryStatus;
}; 