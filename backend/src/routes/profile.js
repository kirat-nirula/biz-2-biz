import { Router } from 'express';
import { z } from 'zod';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import {
  gstinSchema,
  safeWebsiteSchema,
  safeImageSchema,
  paginationQuerySchema,
  validateObjectIdParam,
} from '../utils/validators.js';

const router = Router();

const listSuppliersQuerySchema = paginationQuerySchema.extend({
  q: z.string().max(120).optional().default(''),
});

const updateProfileSchema = z.object({
  company_name: z.string().trim().min(2).max(140).optional(),
  full_name: z.string().trim().max(120).optional(),
  gst_number: gstinSchema.optional(),
  location: z.string().trim().max(120).optional(),
  website: safeWebsiteSchema.optional(),
  bio: z.string().trim().max(1000).optional(),
  avatar_url: safeImageSchema.optional(),
  categories: z.array(z.string().trim().min(1).max(60)).max(15).optional(),
});

// Strip private PII (email, full_name) when returning public B2B supplier storefronts
function toPublicSupplierProfile(userDoc) {
  const u = userDoc.toJSON();
  return {
    id: u.id,
    role: u.role,
    company_name: u.company_name,
    gst_number: u.gst_number,
    verified: u.verified,
    location: u.location,
    website: u.website,
    bio: u.bio,
    avatar_url: u.avatar_url,
    categories: u.categories,
    certifications: u.certifications,
    response_time: u.response_time,
    established_year: u.established_year,
    created_at: u.created_at,
  };
}

router.get('/suppliers', requireAuth, async (req, res, next) => {
  try {
    const { q, limit, page } = listSuppliersQuerySchema.parse(req.query);
    const filter = { role: 'seller' };

    if (q.trim()) {
      const escaped = q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      filter.$or = [
        { company_name: regex },
        { location: regex },
        { bio: regex },
        { categories: regex },
      ];
    }

    const skip = (page - 1) * limit;
    const suppliers = await User.find(filter)
      .sort({ verified: -1, created_at: -1 })
      .skip(skip)
      .limit(limit);

    return res.json({ data: suppliers.map(toPublicSupplierProfile) });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', requireAuth, validateObjectIdParam('id'), async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'Profile not found' });

    const isSelf = user._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (isSelf || isAdmin) {
      return res.json({ data: user.toJSON() });
    }

    // Only seller storefront profiles are visible to other authenticated users (never private buyer PII)
    if (user.role !== 'seller') {
      return res.status(403).json({ error: 'Access denied to this profile' });
    }

    return res.json({ data: toPublicSupplierProfile(user) });
  } catch (err) {
    next(err);
  }
});

router.patch('/', requireAuth, async (req, res, next) => {
  try {
    const updates = updateProfileSchema.parse(req.body);
    // Never allow users to self-grant `verified` or escalate `role`
    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    );
    return res.json({ data: updated.toJSON() });
  } catch (err) {
    next(err);
  }
});

export default router;
