import { Router } from 'express';
import { z } from 'zod';
import Review from '../models/Review.js';
import User from '../models/User.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { objectIdSchema, paginationQuerySchema } from '../utils/validators.js';

const router = Router();

const listReviewsQuerySchema = paginationQuerySchema.extend({
  sellerId: z.union([z.literal(''), objectIdSchema]).optional().default(''),
});

const createReviewSchema = z.object({
  seller_id: objectIdSchema,
  product_id: objectIdSchema.nullable().optional(),
  order_id: z.string().trim().max(64).nullable().optional(),
  rating: z.coerce.number().min(1).max(5),
  comment: z.string().trim().max(1500).optional().default(''),
});

router.get('/', async (req, res, next) => {
  try {
    const { sellerId, limit, page } = listReviewsQuerySchema.parse(req.query);
    const filter = sellerId ? { seller_id: sellerId } : {};
    const skip = (page - 1) * limit;

    const reviews = await Review.find(filter)
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit);

    return res.json({ data: reviews.map((r) => r.toJSON()) });
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAuth, requireRole('buyer', 'admin'), async (req, res, next) => {
  try {
    const data = createReviewSchema.parse(req.body);

    if (data.seller_id === req.user._id.toString()) {
      return res.status(400).json({ error: 'You cannot review your own account' });
    }

    const seller = await User.findOne({ _id: data.seller_id, role: 'seller' });
    if (!seller) {
      return res.status(404).json({ error: 'Supplier not found' });
    }

    const review = await Review.create({
      reviewer_id: req.user._id,
      reviewer_name: req.user.company_name || 'Verified Buyer',
      seller_id: seller._id,
      product_id: data.product_id || null,
      order_id: data.order_id || null,
      rating: data.rating,
      comment: data.comment,
    });
    return res.status(201).json({ data: review.toJSON() });
  } catch (err) {
    next(err);
  }
});

export default router;
