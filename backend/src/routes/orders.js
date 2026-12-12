import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import RFQ from '../models/RFQ.js';
import Notification from '../models/Notification.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  objectIdSchema,
  paginationQuerySchema,
  validateObjectIdParam,
} from '../utils/validators.js';

const router = Router();

const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
const SELLER_TRANSITIONS = {
  pending: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

const listOrdersQuerySchema = paginationQuerySchema.extend({
  search: z.string().max(120).optional().default(''),
  status: z.enum(['', ...ORDER_STATUSES]).optional().default(''),
});

// Server derives unit_price, total_price, seller_id, vendor, status, and gst_amount authoritatively
const createOrderSchema = z.object({
  rfq_id: objectIdSchema.optional(),
  product_id: objectIdSchema.nullable().optional(),
  product_name: z.string().trim().min(2).max(160).optional(),
  quantity: z.coerce.number().int().min(1).max(100000).optional(),
  shipping_address: z.string().trim().max(300).optional(),
});

const statusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
});

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const { search, status, limit, page } = listOrdersQuerySchema.parse(req.query);
    const baseFilter = {};

    if (req.user.role === 'buyer') {
      baseFilter.buyer_id = req.user._id;
    } else if (req.user.role === 'seller') {
      baseFilter.seller_id = req.user._id;
    }

    const filter = { ...baseFilter };
    if (status) filter.status = status;

    if (search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [
        { order_code: regex },
        { product_name: regex },
        { vendor: regex },
        { buyer_company: regex },
      ];
    }

    const skip = (page - 1) * limit;
    const [orders, totalCount, allScoped] = await Promise.all([
      Order.find(filter).sort({ created_at: -1 }).skip(skip).limit(limit),
      Order.countDocuments(filter),
      Order.find(baseFilter).select('status total_price'),
    ]);

    const metrics = {
      delivered: allScoped.filter((o) => o.status === 'delivered').length,
      shipped: allScoped.filter((o) => o.status === 'shipped').length,
      processing: allScoped.filter((o) => o.status === 'processing').length,
      pending: allScoped.filter((o) => o.status === 'pending').length,
      totalRevenue: allScoped.reduce((sum, o) => sum + (o.total_price || 0), 0),
    };

    return res.json({
      data: orders.map((o) => o.toJSON()),
      totalCount,
      metrics,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/', requireAuth, requireRole('buyer', 'admin'), async (req, res, next) => {
  try {
    const data = createOrderSchema.parse(req.body);

    let sellerId = null;
    let vendorName = '';
    let productId = null;
    let productName = '';
    let quantity = data.quantity || 1;
    let unitPrice = 0;
    let totalPrice = 0;

    if (data.rfq_id) {
      // Authoritative pricing from buyer's own quoted/accepted RFQ
      const rfq = await RFQ.findOne({
        _id: data.rfq_id,
        buyer_id: req.user._id,
      });
      if (!rfq) {
        return res.status(404).json({ error: 'RFQ not found or access denied' });
      }
      if (!['quoted', 'accepted'].includes(rfq.status) || !rfq.seller_id || rfq.quoted_price == null) {
        return res.status(400).json({ error: 'RFQ must have an active supplier quote before ordering' });
      }

      sellerId = rfq.seller_id;
      vendorName = rfq.vendor || 'Verified Supplier';
      productName = rfq.product_name;
      quantity = rfq.quantity;
      totalPrice = Number(rfq.quoted_price);
      unitPrice = quantity > 0 ? Math.round(totalPrice / quantity) : totalPrice;

      // Best-effort atomic stock decrement if RFQ matches a catalog product
      const matchedCatalog = await Product.findOne({
        seller_id: rfq.seller_id,
        name: new RegExp(`^${rfq.product_name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
      });
      if (matchedCatalog) {
        productId = matchedCatalog._id;
        await Product.findOneAndUpdate(
          { _id: matchedCatalog._id, stock: { $gte: quantity } },
          { $inc: { stock: -quantity } }
        );
      }

      if (rfq.status === 'quoted') {
        rfq.status = 'accepted';
        await rfq.save();
      }
    } else {
      // Authoritative pricing & atomic stock check from active catalog Product
      let targetProduct = null;
      if (data.product_id) {
        targetProduct = await Product.findOne({ _id: data.product_id, status: 'active' });
      } else if (data.product_name) {
        targetProduct = await Product.findOne({
          status: 'active',
          name: new RegExp(`^${data.product_name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
        });
      }

      if (!targetProduct) {
        return res.status(400).json({ error: 'A valid active product or quoted RFQ is required to place an order' });
      }

      const decremented = await Product.findOneAndUpdate(
        { _id: targetProduct._id, status: 'active', stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { new: true }
      );
      if (!decremented) {
        return res.status(409).json({ error: 'Insufficient product stock available for requested quantity' });
      }

      productId = decremented._id;
      productName = decremented.name;
      sellerId = decremented.seller_id;
      vendorName = decremented.supplier_name || 'Verified Supplier';
      unitPrice = Number(decremented.price);
      totalPrice = unitPrice * quantity;
    }

    const orderCode = `ORD-${crypto.randomInt(100000, 999999)}`;
    const gstAmount = Math.round(totalPrice * 0.18);

    const order = await Order.create({
      order_code: orderCode,
      product_id: productId,
      product_name: productName,
      buyer_id: req.user._id,
      buyer_company: req.user.company_name,
      seller_id: sellerId,
      vendor: vendorName,
      quantity,
      unit_price: unitPrice,
      total_price: totalPrice,
      gst_amount: gstAmount,
      status: 'processing',
      shipping_address: data.shipping_address || req.user.location || 'Mumbai, India',
      payment_status: 'escrow',
    });

    await Notification.create({
      user_id: sellerId,
      role: 'seller',
      type: 'order',
      title: `New Order #${order.order_code}`,
      message: `${req.user.company_name} placed an order for ${order.quantity}x ${order.product_name}.`,
      link: '/dashboard/seller/orders',
    });

    return res.status(201).json({ data: order.toJSON() });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/status', requireAuth, validateObjectIdParam('id'), async (req, res, next) => {
  try {
    const { status } = statusSchema.parse(req.body);
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    const uid = req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    const isSellerOwner = req.user.role === 'seller' && order.seller_id.toString() === uid;
    const isBuyerOwner = req.user.role === 'buyer' && order.buyer_id.toString() === uid;

    if (!isAdmin && !isSellerOwner && !isBuyerOwner) {
      return res.status(403).json({ error: 'Not authorized to update this order' });
    }

    if (isBuyerOwner && !isAdmin) {
      const canCancel = status === 'cancelled' && ['pending', 'processing'].includes(order.status);
      if (!canCancel) {
        return res.status(403).json({ error: 'Buyers can only cancel pending or processing orders' });
      }
    }

    if (isSellerOwner && !isAdmin) {
      const allowedNext = SELLER_TRANSITIONS[order.status] || [];
      if (!allowedNext.includes(status)) {
        return res.status(400).json({ error: `Cannot transition order from ${order.status} to ${status}` });
      }
    }

    order.status = status;
    if (status === 'delivered') order.payment_status = 'paid';
    if (status === 'cancelled' && order.payment_status === 'escrow') {
      order.payment_status = 'refunded';
    }
    await order.save();

    await Notification.create({
      user_id: order.buyer_id,
      role: 'buyer',
      type: 'order',
      title: `Order #${order.order_code} ${status}`,
      message: `${order.product_name} status updated to ${status}.`,
      link: '/dashboard/buyer/orders',
    });

    return res.json({ data: order.toJSON() });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAuth, validateObjectIdParam('id'), async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    const isAdmin = req.user.role === 'admin';
    const isBuyerOwner = order.buyer_id.toString() === req.user._id.toString();

    if (!isAdmin && !(isBuyerOwner && ['pending', 'cancelled'].includes(order.status))) {
      return res.status(403).json({ error: 'Not authorized to delete this order' });
    }

    await order.deleteOne();
    return res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
