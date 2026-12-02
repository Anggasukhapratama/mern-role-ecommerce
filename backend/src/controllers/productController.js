import Product from '../models/Product.js';
import { ROLES } from '../models/User.js';
import { uploadBufferToCloudinary, deleteFromCloudinary } from '../config/cloudinary.js';

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const getProducts = async (req, res, next) => {
  try {
    const { keyword, category, minPrice, maxPrice, sort } = req.query;
    const filter = {};

    if (keyword && keyword.trim()) {
      const regex = new RegExp(escapeRegex(keyword.trim()), 'i');
      filter.$or = [{ name: regex }, { description: regex }, { category: regex }];
    }

    if (category && category !== 'all') {
      filter.category = new RegExp(`^${escapeRegex(category.trim())}$`, 'i');
    }

    if (minPrice !== undefined && minPrice !== '') {
      filter.price = { ...filter.price, $gte: Number(minPrice) };
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      filter.price = { ...filter.price, $lte: Number(maxPrice) };
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') sortOption = { price: 1 };
    if (sort === 'price_desc') sortOption = { price: -1 };

    const products = await Product.find(filter)
      .populate('seller', 'name email role')
      .sort(sortOption);

    res.json({ products });
  } catch (error) {
    next(error);
  }
};

export const getCategories = async (_req, res, next) => {
  try {
    const categories = await Product.distinct('category');
    res.json({ categories: categories.sort() });
  } catch (error) {
    next(error);
  }
};

export const getMyProducts = async (req, res, next) => {
  try {
    const filter = req.user.role === ROLES.ADMIN ? {} : { seller: req.user._id };
    const products = await Product.find(filter)
      .populate('seller', 'name email role')
      .sort({ createdAt: -1 });
    res.json({ products });
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('seller', 'name email role');
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json({ product });
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const { name, description, price, category, stock } = req.body;

    if (!name || !description || price === undefined || !category) {
      return res.status(400).json({ message: 'Name, description, price, and category are required' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'Product image file is required' });
    }

    const uploadResult = await uploadBufferToCloudinary(req.file.buffer);

    const product = await Product.create({
      name,
      description,
      price: Number(price),
      category,
      stock: stock !== undefined ? Number(stock) : 10,
      imageUrl: uploadResult.secure_url,
      imagePublicId: uploadResult.public_id,
      seller: req.user._id,
    });

    const populated = await product.populate('seller', 'name email role');
    res.status(201).json({ product: populated });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Backend ownership enforcement: Admin can edit any product; Sales Person only their own.
    const isOwner = product.seller.toString() === req.user._id.toString();
    if (req.user.role !== ROLES.ADMIN && !isOwner) {
      return res.status(403).json({
        message: 'Access denied: you can only edit products that you own',
      });
    }

    const { name, description, price, category, stock } = req.body;
    if (name !== undefined) product.name = name;
    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = Number(price);
    if (category !== undefined) product.category = category;
    if (stock !== undefined) product.stock = Number(stock);

    if (req.file) {
      const uploadResult = await uploadBufferToCloudinary(req.file.buffer);
      if (product.imagePublicId) {
        await deleteFromCloudinary(product.imagePublicId);
      }
      product.imageUrl = uploadResult.secure_url;
      product.imagePublicId = uploadResult.public_id;
    }

    await product.save();
    const populated = await product.populate('seller', 'name email role');
    res.json({ product: populated });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Backend ownership enforcement: Admin can delete any product; Sales Person only their own.
    const isOwner = product.seller.toString() === req.user._id.toString();
    if (req.user.role !== ROLES.ADMIN && !isOwner) {
      return res.status(403).json({
        message: 'Access denied: you can only delete products that you own',
      });
    }

    if (product.imagePublicId) {
      await deleteFromCloudinary(product.imagePublicId);
    }

    await product.deleteOne();
    res.json({ message: 'Product deleted successfully', id: req.params.id });
  } catch (error) {
    next(error);
  }
};
