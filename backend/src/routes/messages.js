import { Router } from 'express';
import { z } from 'zod';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { objectIdSchema, validateObjectIdParam } from '../utils/validators.js';

const router = Router();

const startConvSchema = z.object({
  participantId: objectIdSchema,
  contextTag: z.string().trim().max(200).optional().default('Direct B2B Inquiry'),
});

const sendMsgSchema = z.object({
  content: z.string().trim().min(1).max(4000),
});

router.get('/conversations', requireAuth, async (req, res, next) => {
  try {
    const filter =
      req.user.role === 'seller'
        ? { seller_id: req.user._id }
        : { buyer_id: req.user._id };

    const convs = await Conversation.find(filter)
      .sort({ last_message_at: -1 })
      .limit(100);

    const formatted = convs.map((c) => {
      const json = c.toJSON();
      const isSeller = req.user.role === 'seller';
      return {
        ...json,
        participant_id: isSeller ? json.buyer_id : json.seller_id,
        participant_name: isSeller ? json.buyer_name : json.seller_name,
        unread: isSeller ? json.unread_seller : json.unread_buyer,
      };
    });
    return res.json({ data: formatted });
  } catch (err) {
    next(err);
  }
});

router.post('/conversations', requireAuth, async (req, res, next) => {
  try {
    const { participantId, contextTag } = startConvSchema.parse(req.body);
    const isBuyer = req.user.role !== 'seller';

    if (participantId === req.user._id.toString()) {
      return res.status(400).json({ error: 'Cannot start a conversation with yourself' });
    }

    const targetUser = await User.findById(participantId);
    if (!targetUser) {
      return res.status(404).json({ error: 'Recipient not found' });
    }

    const buyer_id = isBuyer ? req.user._id : targetUser._id;
    const seller_id = isBuyer ? targetUser._id : req.user._id;

    let conv = await Conversation.findOne({ buyer_id, seller_id });
    if (conv) {
      if (contextTag && conv.context_tag !== contextTag) {
        conv.context_tag = contextTag;
        await conv.save();
      }
      return res.json({ data: conv.toJSON() });
    }

    // Always derive names from authoritative DB user records (never client-supplied participantName)
    conv = await Conversation.create({
      buyer_id,
      buyer_name: isBuyer ? req.user.company_name : targetUser.company_name,
      seller_id,
      seller_name: isBuyer ? targetUser.company_name : req.user.company_name,
      context_tag: contextTag || 'Direct B2B Inquiry',
      last_message: contextTag ? `Started inquiry: ${contextTag}` : 'Conversation started',
      last_message_at: new Date(),
    });

    return res.status(201).json({ data: conv.toJSON() });
  } catch (err) {
    next(err);
  }
});

router.get(
  '/conversations/:id/messages',
  requireAuth,
  validateObjectIdParam('id'),
  async (req, res, next) => {
    try {
      const conv = await Conversation.findById(req.params.id);
      if (!conv) return res.status(404).json({ error: 'Conversation not found' });

      const uid = req.user._id.toString();
      if (
        conv.buyer_id.toString() !== uid &&
        conv.seller_id.toString() !== uid &&
        req.user.role !== 'admin'
      ) {
        return res.status(403).json({ error: 'Access denied to this conversation' });
      }

      const msgs = await Message.find({ conversation_id: conv._id })
        .sort({ created_at: 1 })
        .limit(200);

      return res.json({ data: msgs.map((m) => m.toJSON()) });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/conversations/:id/messages',
  requireAuth,
  validateObjectIdParam('id'),
  async (req, res, next) => {
    try {
      const { content } = sendMsgSchema.parse(req.body);
      const conv = await Conversation.findById(req.params.id);
      if (!conv) return res.status(404).json({ error: 'Conversation not found' });

      const uid = req.user._id.toString();
      if (conv.buyer_id.toString() !== uid && conv.seller_id.toString() !== uid) {
        return res.status(403).json({ error: 'Not a participant in this conversation' });
      }

      const msg = await Message.create({
        conversation_id: conv._id,
        sender_id: req.user._id,
        sender_name: req.user.company_name,
        content,
      });

      const isSeller = conv.seller_id.toString() === uid;
      conv.last_message = content;
      conv.last_message_at = new Date();
      if (isSeller) {
        conv.unread_buyer = (conv.unread_buyer || 0) + 1;
        conv.unread_seller = 0;
      } else {
        conv.unread_seller = (conv.unread_seller || 0) + 1;
        conv.unread_buyer = 0;
      }
      await conv.save();

      return res.status(201).json({ data: msg.toJSON() });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/conversations/:id/read',
  requireAuth,
  validateObjectIdParam('id'),
  async (req, res, next) => {
    try {
      const conv = await Conversation.findById(req.params.id);
      if (!conv) return res.status(404).json({ error: 'Conversation not found' });

      const uid = req.user._id.toString();
      if (conv.buyer_id.toString() !== uid && conv.seller_id.toString() !== uid) {
        return res.status(403).json({ error: 'Not a participant in this conversation' });
      }

      if (conv.seller_id.toString() === uid) {
        conv.unread_seller = 0;
      } else {
        conv.unread_buyer = 0;
      }
      await conv.save();
      return res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
