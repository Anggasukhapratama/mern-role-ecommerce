import User, { ROLES } from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';

export const getAdminStats = async (_req, res, next) => {
  try {
    const [totalUsers, totalProducts, totalOrders, salesAgg, statusAgg, recentOrders] =
      await Promise.all([
        User.countDocuments(),
        Product.countDocuments(),
        Order.countDocuments(),
        Order.aggregate([
          { $match: { orderStatus: { $ne: 'cancelled' } } },
          { $group: { _id: null, totalSales: { $sum: '$totalAmount' } } },
        ]),
        Order.aggregate([{ $group: { _id: '$orderStatus', count: { $sum: 1 } } }]),
        Order.find()
          .populate('user', 'name email')
          .sort({ createdAt: -1 })
          .limit(5),
      ]);

    const totalSales = salesAgg[0]?.totalSales || 0;
    const ordersByStatus = statusAgg.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    res.json({
      stats: {
        totalSales,
        totalOrders,
        totalUsers,
        totalProducts,
        ordersByStatus,
      },
      recentOrders,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (_req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    next(error);
  }
};

export const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    const allowedRoles = Object.values(ROLES);

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        message: `Invalid role. Allowed roles: ${allowedRoles.join(', ')}`,
      });
    }

    if (req.params.id === req.user._id.toString() && role !== ROLES.ADMIN) {
      return res.status(400).json({
        message: 'You cannot remove your own admin privileges',
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    next(error);
  }
};
