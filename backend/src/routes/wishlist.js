import { Router } from 'express';
import { z } from 'zod';
import WishlistItem from '../models/WishlistItem.js';
import Product from '../models/Product.js';
import { requireAuth } from '../middleware/auth.js';
import { objectIdSchema, validateObjectIdParam } from '../utils/validators.js';

const router = Router();

const addSchema = z.object({
  product_id: objectIdSchema,
});

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const items = await WishlistItem.find({ user_id: req.user._id })
      .sort({ added_at: -1 })
      .limit(100);
    return res.json({ data: items.map((i) => i.toJSON()) });
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { product_id } = addSchema.parse(req.body);

    const product = await Product.findById(product_id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const existing = await WishlistItem.findOne({
      user_id: req.user._id,
      product_id: product._id,
    });
    if (existing) {
      return res.status(409).json({ error: 'Already in wishlist', data: existing.toJSON() });
    }

    // Derive item snapshot strictly from authoritative Product record
    const item = await WishlistItem.create({
      user_id: req.user._id,
      product_id: product._id,
      name: product.name,
      category: product.category,
      price: product.price,
      unit: product.unit,
      description: product.description,
      image_url: product.image_url,
    });
    return res.status(201).json({ data: item.toJSON() });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAuth, validateObjectIdParam('id'), async (req, res, next) => {
  try {
    await WishlistItem.findOneAndDelete({
      $or: [{ _id: req.params.id }, { product_id: req.params.id }],
      user_id: req.user._id,
    });
    return res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
