import { Router } from 'express';
import { z } from 'zod';
import Product from '../models/Product.js';
import { requireAuth, optionalAuth, requireRole } from '../middleware/auth.js';
import {
  objectIdSchema,
  safeImageSchema,
  paginationQuerySchema,
  validateObjectIdParam,
} from '../utils/validators.js';

const router = Router();

const listProductsQuerySchema = paginationQuerySchema.extend({
  sellerOnly: z.enum(['true', 'false', '']).optional().default(''),
  search: z.string().max(120).optional().default(''),
  category: z.string().max(80).optional().default(''),
  status: z.enum(['', 'Paused', 'Out of Stock', 'Low Stock', 'Active']).optional().default(''),
  sortBy: z.enum(['newest', 'oldest', 'price_asc', 'price_desc', 'name_asc']).optional().default('newest'),
  sellerId: z.union([z.literal(''), objectIdSchema]).optional().default(''),
});

const productCreateSchema = z.object({
  name: z.string().trim().min(2).max(160),
  category: z.string().trim().min(2).max(80),
  price: z.coerce.number().min(0).max(1_000_000_000),
  stock: z.coerce.number().int().min(0).max(10_000_000).default(0),
  unit: z.string().trim().max(40).default('unit'),
  moq: z.coerce.number().int().min(1).max(1_000_000).default(10),
  status: z.enum(['active', 'paused', 'draft']).default('active'),
  description: z.string().trim().max(2000).optional().default(''),
  image_url: safeImageSchema.optional().default(''),
});

const productUpdateSchema = productCreateSchema.partial();

router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { sellerOnly, search, category, status, sortBy, sellerId, limit, page } =
      listProductsQuerySchema.parse(req.query);

    const filter = {};

    if (sellerOnly === 'true' && req.user) {
      filter.seller_id = req.user._id;
    } else if (sellerId) {
      filter.seller_id = sellerId;
    }

    if (category) {
      filter.category = category;
    }

    if (search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [{ name: regex }, { category: regex }, { description: regex }];
    }

    if (status) {
      if (status === 'Paused') filter.status = 'paused';
      else if (status === 'Out of Stock') {
        filter.status = { $ne: 'paused' };
        filter.stock = { $lte: 0 };
      } else if (status === 'Low Stock') {
        filter.status = { $ne: 'paused' };
        filter.stock = { $gt: 0, $lte: 50 };
      } else if (status === 'Active') {
        filter.status = 'active';
        filter.stock = { $gt: 50 };
      }
    }

    const sortMap = {
      oldest: { created_at: 1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      name_asc: { name: 1 },
      newest: { created_at: -1 },
    };
    const sort = sortMap[sortBy] || sortMap.newest;
    const skip = (page - 1) * limit;

    const [products, totalCount, categories] = await Promise.all([
      Product.find(filter).sort(sort).skip(skip).limit(limit),
      Product.countDocuments(filter),
      Product.distinct('category'),
    ]);

    return res.json({
      data: products.map((p) => p.toJSON()),
      totalCount,
      categories: categories.filter(Boolean).sort(),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', validateObjectIdParam('id'), async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    return res.json({ data: product.toJSON() });
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAuth, requireRole('seller', 'admin'), async (req, res, next) => {
  try {
    const data = productCreateSchema.parse(req.body);
    const product = await Product.create({
      ...data,
      seller_id: req.user._id,
      supplier_name: req.user.company_name,
    });
    return res.status(201).json({ data: product.toJSON() });
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/:id',
  requireAuth,
  requireRole('seller', 'admin'),
  validateObjectIdParam('id'),
  async (req, res, next) => {
    try {
      const data = productUpdateSchema.parse(req.body);
      const product = await Product.findById(req.params.id);
      if (!product) return res.status(404).json({ error: 'Product not found' });

      if (req.user.role !== 'admin' && product.seller_id.toString() !== req.user._id.toString()) {
        return res.status(403).json({ error: 'You can only modify your own products' });
      }

      Object.assign(product, data);
      await product.save();
      return res.json({ data: product.toJSON() });
    } catch (err) {
      next(err);
    }
  }
);

router.delete(
  '/:id',
  requireAuth,
  requireRole('seller', 'admin'),
  validateObjectIdParam('id'),
  async (req, res, next) => {
    try {
      const product = await Product.findById(req.params.id);
      if (!product) return res.status(404).json({ error: 'Product not found' });

      if (req.user.role !== 'admin' && product.seller_id.toString() !== req.user._id.toString()) {
        return res.status(403).json({ error: 'You can only delete your own products' });
      }

      await product.deleteOne();
      return res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
