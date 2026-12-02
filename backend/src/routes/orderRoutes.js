import express from 'express';
import {
  getMyOrders,
  getSalesOrders,
  getAllOrders,
  updateOrderStatus,
  getOrderById,
} from '../controllers/orderController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { ROLES } from '../models/User.js';

const router = express.Router();

router.use(protect);

router.get('/my', getMyOrders);
router.get('/sales', authorize(ROLES.ADMIN, ROLES.SALES_PERSON), getSalesOrders);
router.get('/', authorize(ROLES.ADMIN), getAllOrders);
router.patch('/:id/status', authorize(ROLES.ADMIN), updateOrderStatus);
router.get('/:id', getOrderById);

export default router;
