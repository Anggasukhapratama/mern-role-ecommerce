import express from 'express';
import {
  getProducts,
  getCategories,
  getMyProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { uploadImage } from '../middleware/uploadMiddleware.js';
import { ROLES } from '../models/User.js';

const router = express.Router();

// Public routes
router.get('/', getProducts);
router.get('/categories', getCategories);

// Protected routes (Admin & Sales Person)
router.get('/mine', protect, authorize(ROLES.ADMIN, ROLES.SALES_PERSON), getMyProducts);
router.post(
  '/',
  protect,
  authorize(ROLES.ADMIN, ROLES.SALES_PERSON),
  uploadImage.single('image'),
  createProduct
);
router.put(
  '/:id',
  protect,
  authorize(ROLES.ADMIN, ROLES.SALES_PERSON),
  uploadImage.single('image'),
  updateProduct
);
router.delete(
  '/:id',
  protect,
  authorize(ROLES.ADMIN, ROLES.SALES_PERSON),
  deleteProduct
);

// Public single product detail (kept after /mine and /categories)
router.get('/:id', getProductById);

export default router;
