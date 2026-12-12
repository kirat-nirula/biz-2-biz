import { Router } from 'express';
import { z } from 'zod';
import RFQ from '../models/RFQ.js';
import Notification from '../models/Notification.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { paginationQuerySchema, validateObjectIdParam } from '../utils/validators.js';

const router = Router();

const RFQ_STATUSES = ['new', 'review', 'quoted', 'accepted', 'rejected'];

const listRfqQuerySchema = paginationQuerySchema.extend({
  search: z.string().max(120).optional().default(''),
  status: z.enum(['', ...RFQ_STATUSES]).optional().default(''),
});

const createRfqSchema = z.object({
  product_name: z.string().trim().min(2).max(160),
  category: z.string().trim().max(80).optional().default('Industrial'),
  quantity: z.coerce.number().int().min(1).max(100000),
  unit: z.string().trim().max(40).optional().default('units'),
  target_price: z.coerce.number().min(0).max(1_000_000_000).nullable().optional(),
  description: z.string().trim().max(2000).optional().default(''),
});

const statusSchema = z.object({
  status: z.enum(RFQ_STATUSES),
});

const quoteSchema = z.object({
  quoted_price: z.coerce.number().min(0).max(1_000_000_000),
  delivery_timeline: z.string().trim().min(1).max(120),
});

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const { search, status, limit, page } = listRfqQuerySchema.parse(req.query);

    const baseFilter = {};
    if (req.user.role === 'buyer') {
      baseFilter.buyer_id = req.user._id;
    } else if (req.user.role === 'seller') {
      // Sellers see open (unassigned) RFQs and RFQs assigned to themselves only
      baseFilter.$or = [{ seller_id: null }, { seller_id: req.user._id }];
    }

    const andClauses = [baseFilter];
    if (status) {
      andClauses.push({ status });
    }
    if (search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      andClauses.push({
        $or: [
          { product_name: regex },
          { vendor: regex },
          { buyer_company: regex },
          { description: regex },
        ],
      });
    }

    const filter = andClauses.length === 1 ? andClauses[0] : { $and: andClauses };
    const skip = (page - 1) * limit;

    const [rfqs, allScoped] = await Promise.all([
      RFQ.find(filter).sort({ created_at: -1 }).skip(skip).limit(limit),
      RFQ.find(baseFilter).select('status'),
    ]);

    const metrics = {
      total: allScoped.length,
      active: allScoped.filter((r) => r.status === 'new' || r.status === 'review').length,
      quoted: allScoped.filter((r) => r.status === 'quoted').length,
      accepted: allScoped.filter((r) => r.status === 'accepted').length,
      rejected: allScoped.filter((r) => r.status === 'rejected').length,
    };

    return res.json({ data: rfqs.map((r) => r.toJSON()), metrics });
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAuth, requireRole('buyer', 'admin'), async (req, res, next) => {
  try {
    const data = createRfqSchema.parse(req.body);
    const rfq = await RFQ.create({
      ...data,
      status: 'new',
      buyer_id: req.user._id,
      buyer_company: req.user.company_name,
    });

    await Notification.create({
      role: 'seller',
      type: 'rfq',
      title: 'New RFQ Received',
      message: `${req.user.company_name} requested ${rfq.quantity}x ${rfq.product_name}.`,
      link: '/dashboard/seller/inquiries',
    });

    return res.status(201).json({ data: rfq.toJSON() });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/status', requireAuth, validateObjectIdParam('id'), async (req, res, next) => {
  try {
    const { status } = statusSchema.parse(req.body);
    const rfq = await RFQ.findById(req.params.id);
    if (!rfq) return res.status(404).json({ error: 'RFQ not found' });

    const uid = req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    const isBuyerOwner = req.user.role === 'buyer' && rfq.buyer_id.toString() === uid;
    const isEligibleSeller =
      req.user.role === 'seller' &&
      (!rfq.seller_id || rfq.seller_id.toString() === uid);

    if (!isAdmin) {
      if (isBuyerOwner) {
        const buyerAllowed =
          rfq.status === 'quoted' && (status === 'accepted' || status === 'rejected');
        if (!buyerAllowed) {
          return res.status(403).json({ error: 'Buyers can only accept or reject quoted RFQs' });
        }
      } else if (isEligibleSeller) {
        const sellerAllowed = rfq.status === 'new' && status === 'review';
        if (!sellerAllowed) {
          return res.status(403).json({ error: 'Sellers can only move new RFQs into review' });
        }
      } else {
        return res.status(403).json({ error: 'Not authorized to update this RFQ' });
      }
    }

    rfq.status = status;
    await rfq.save();
    return res.json({ data: rfq.toJSON() });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/:id/quote',
  requireAuth,
  requireRole('seller', 'admin'),
  validateObjectIdParam('id'),
  async (req, res, next) => {
    try {
      const data = quoteSchema.parse(req.body);
      const rfq = await RFQ.findById(req.params.id);
      if (!rfq) return res.status(404).json({ error: 'RFQ not found' });

      if (!['new', 'review'].includes(rfq.status)) {
        return res.status(409).json({ error: 'This RFQ has already been quoted or closed' });
      }
      if (
        rfq.seller_id &&
        req.user.role !== 'admin' &&
        rfq.seller_id.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({ error: 'This RFQ is assigned to another supplier' });
      }

      rfq.status = 'quoted';
      rfq.quoted_price = data.quoted_price;
      rfq.delivery_timeline = data.delivery_timeline;
      rfq.vendor = req.user.company_name;
      rfq.seller_id = req.user._id;
      await rfq.save();

      await Notification.create({
        user_id: rfq.buyer_id,
        role: 'buyer',
        type: 'rfq',
        title: 'Quote Received',
        message: `${rfq.vendor} quoted ₹${Number(rfq.quoted_price).toLocaleString('en-IN')} for ${rfq.product_name}.`,
        link: '/dashboard/buyer/rfqs',
      });

      return res.json({ data: rfq.toJSON() });
    } catch (err) {
      next(err);
    }
  }
);

router.delete('/:id', requireAuth, validateObjectIdParam('id'), async (req, res, next) => {
  try {
    const rfq = await RFQ.findById(req.params.id);
    if (!rfq) return res.status(404).json({ error: 'RFQ not found' });

    if (req.user.role !== 'admin' && rfq.buyer_id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized to delete this RFQ' });
    }

    await rfq.deleteOne();
    return res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
