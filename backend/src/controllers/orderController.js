import Order from '../models/Order.js';
import { ROLES } from '../models/User.js';

// User: view their own past orders
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    next(error);
  }
};

// Sales Person: view orders containing their products
export const getSalesOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ 'items.seller': req.user._id })
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    // Attach seller-specific items & revenue so the sales person clearly sees their portion
    const formatted = orders.map((order) => {
      const obj = order.toObject();
      const sellerItems = obj.items.filter(
        (item) => item.seller.toString() === req.user._id.toString()
      );
      const sellerRevenue = sellerItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );
      return {
        ...obj,
        sellerItems,
        sellerRevenue,
      };
    });

    res.json({ orders: formatted });
  } catch (error) {
    next(error);
  }
};

// Admin: view all orders
export const getAllOrders = async (_req, res, next) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name email role')
      .sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    next(error);
  }
};

// Admin: update order status
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus } = req.body;
    const allowed = ['processing', 'shipped', 'delivered', 'cancelled'];
    if (!allowed.includes(orderStatus)) {
      return res.status(400).json({ message: `Invalid order status. Allowed: ${allowed.join(', ')}` });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus },
      { new: true }
    ).populate('user', 'name email role');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json({ order });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const isBuyer = order.user._id.toString() === req.user._id.toString();
    const isSeller = order.items.some(
      (item) => item.seller.toString() === req.user._id.toString()
    );

    if (req.user.role !== ROLES.ADMIN && !isBuyer && !isSeller) {
      return res.status(403).json({ message: 'Access denied to this order' });
    }

    res.json({ order });
  } catch (error) {
    next(error);
  }
};
