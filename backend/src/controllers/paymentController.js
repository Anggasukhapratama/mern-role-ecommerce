import crypto from 'crypto';
import Cart from '../models/Cart.js';
import Order from '../models/Order.js';
import { getRazorpayInstance } from '../config/razorpay.js';

export const createRazorpayOrder = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    const validItems = (cart?.items || []).filter((item) => item.product !== null);

    if (validItems.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty' });
    }

    const totalAmount = validItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );

    const razorpay = getRazorpayInstance();
    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(totalAmount * 100), // Razorpay expects amount in paise
      currency: 'INR',
      receipt: `rcpt_${Date.now()}_${req.user._id.toString().slice(-6)}`,
    });

    res.json({
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      totalAmount,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    next(error);
  }
};

export const verifyRazorpayPayment = async (req, res, next) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      shippingAddress = {},
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: 'Missing Razorpay payment verification fields' });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return res.status(500).json({ message: 'Razorpay secret is not configured on server' });
    }

    // Verify HMAC SHA-256 signature to prevent fake "success" callbacks
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    const expectedBuffer = Buffer.from(expectedSignature, 'utf8');
    const receivedBuffer = Buffer.from(razorpay_signature, 'utf8');

    const isValidSignature =
      expectedBuffer.length === receivedBuffer.length &&
      crypto.timingSafeEqual(expectedBuffer, receivedBuffer);

    if (!isValidSignature) {
      return res.status(400).json({
        message: 'Payment verification failed: invalid Razorpay signature',
      });
    }

    // Prevent duplicate orders for the same Razorpay payment ID
    const existingOrder = await Order.findOne({
      'paymentInfo.razorpayPaymentId': razorpay_payment_id,
    });
    if (existingOrder) {
      return res.status(200).json({ order: existingOrder });
    }

    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    const validItems = (cart?.items || []).filter((item) => item.product !== null);

    if (validItems.length === 0) {
      return res.status(400).json({ message: 'Cart is empty; cannot create order' });
    }

    const orderItems = validItems.map((item) => ({
      product: item.product._id,
      seller: item.product.seller,
      name: item.product.name,
      price: item.product.price,
      imageUrl: item.product.imageUrl,
      quantity: item.quantity,
    }));

    const totalAmount = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      totalAmount,
      shippingAddress: {
        fullName: shippingAddress.fullName || req.user.name,
        address: shippingAddress.address || '',
        city: shippingAddress.city || '',
        postalCode: shippingAddress.postalCode || '',
        country: shippingAddress.country || 'India',
      },
      paymentInfo: {
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
        status: 'paid',
      },
      orderStatus: 'processing',
    });

    // Clear user's cart after verified order creation
    cart.items = [];
    await cart.save();

    res.status(201).json({
      message: 'Payment verified and order created successfully',
      order,
    });
  } catch (error) {
    next(error);
  }
};
