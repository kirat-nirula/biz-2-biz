import crypto from 'node:crypto';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import User from '../models/User.js';
import { isDemoEnabled } from '../config/env.js';
import { issueCsrfCookie } from '../middleware/security.js';
import { gstinSchema } from '../utils/validators.js';
import {
  signAccessToken,
  signRefreshToken,
  hashRefreshToken,
  verifyRefreshTokenHash,
  setAuthCookies,
  clearAuthCookies,
  requireAuth,
} from '../middleware/auth.js';

const router = Router();

const DEMO_EMAILS = new Set(['buyer@biz2biz.com', 'seller@biz2biz.com']);

const registerSchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  role: z.enum(['buyer', 'seller']).default('buyer'),
  company_name: z.string().trim().min(2).max(140),
  full_name: z.string().trim().max(120).optional().default(''),
  gst_number: gstinSchema.optional().default(''),
  location: z.string().trim().max(120).optional().default('Mumbai, India'),
});

const loginSchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(1).max(128),
});

const demoLoginSchema = z.object({
  role: z.enum(['buyer', 'seller']).default('buyer'),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: z.string().min(8, 'New password must be at least 8 characters').max(128),
});

const deleteAccountSchema = z.object({
  password: z.string().min(1).max(128),
});

function formatAuthResponse(user) {
  const profile = user.toJSON();
  return {
    user: {
      id: profile.id,
      email: profile.email,
      user_metadata: {
        role: profile.role,
        company_name: profile.company_name,
        full_name: profile.full_name,
        gst_number: profile.gst_number,
        location: profile.location,
      },
    },
    profile,
  };
}

router.get('/csrf', (_req, res) => {
  const csrfToken = issueCsrfCookie(res);
  return res.json({ csrfToken });
});

router.post('/register', async (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body);
    const existing = await User.findOne({ email: data.email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const passwordHash = await bcrypt.hash(data.password, 12);
    const user = await User.create({
      email: data.email.toLowerCase(),
      passwordHash,
      role: data.role,
      company_name: data.company_name,
      full_name: data.full_name,
      gst_number: data.gst_number,
      // Verification must be granted by admin/GST verification, never self-asserted on signup
      verified: false,
      location: data.location,
    });

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    user.refreshTokenHash = hashRefreshToken(refreshToken);
    await user.save();

    setAuthCookies(res, accessToken, refreshToken);
    return res.status(201).json(formatAuthResponse(user));
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    user.refreshTokenHash = hashRefreshToken(refreshToken);
    await user.save();

    setAuthCookies(res, accessToken, refreshToken);
    return res.json(formatAuthResponse(user));
  } catch (err) {
    next(err);
  }
});

router.post('/demo-login', async (req, res, next) => {
  try {
    if (!isDemoEnabled) {
      return res.status(403).json({ error: 'Demo sandbox is disabled in production' });
    }

    const { role } = demoLoginSchema.parse(req.body || {});
    const email = role === 'seller' ? 'seller@biz2biz.com' : 'buyer@biz2biz.com';
    let user = await User.findOne({ email });

    if (!user) {
      const demoSecret =
        process.env.SEED_DEMO_PASSWORD || crypto.randomBytes(24).toString('hex');
      const passwordHash = await bcrypt.hash(demoSecret, 12);
      user = await User.create({
        email,
        passwordHash,
        role,
        company_name: role === 'seller' ? 'Apex Industrial Supplies Pvt Ltd' : 'Arjun Constructions Pvt Ltd',
        full_name: role === 'seller' ? 'Vikram Mehta' : 'Arjun Sharma',
        gst_number: role === 'seller' ? '27AAPFU0939F1ZV' : '29ABCDE1234F1Z5',
        verified: true,
        location: role === 'seller' ? 'Pune, Maharashtra' : 'Bengaluru, Karnataka',
        bio: role === 'seller'
          ? 'ISO 9001:2015 certified industrial manufacturer specializing in high-grade steel pipes, hydraulic pumps, valves, and precision components.'
          : 'Tier-1 infrastructure & EPC contractor procuring bulk industrial materials across India.',
        categories: role === 'seller' ? ['Metals & Alloys', 'Hydraulics', 'Valves', 'Electrical'] : [],
      });
    }

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken(user);
    user.refreshTokenHash = hashRefreshToken(refreshToken);
    await user.save();

    setAuthCookies(res, accessToken, refreshToken);
    return res.json(formatAuthResponse(user));
  } catch (err) {
    next(err);
  }
});

router.post('/refresh', async (req, res) => {
  try {
    const token = req.cookies?.biz_refresh_token;
    if (!token) {
      return res.status(401).json({ error: 'Refresh token missing' });
    }
    const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET, {
      algorithms: ['HS256'],
    });
    if (payload.type !== 'refresh') {
      return res.status(401).json({ error: 'Invalid refresh token type' });
    }

    const user = await User.findById(payload.sub).select('+refreshTokenHash');
    if (!user || !user.refreshTokenHash) {
      clearAuthCookies(res);
      return res.status(401).json({ error: 'Invalid refresh session' });
    }

    const match = verifyRefreshTokenHash(token, user.refreshTokenHash);
    if (!match) {
      // Possible refresh token reuse / theft: revoke active refresh session immediately
      user.refreshTokenHash = null;
      await user.save();
      clearAuthCookies(res);
      return res.status(401).json({ error: 'Refresh token revoked' });
    }

    const newAccess = signAccessToken(user);
    const newRefresh = signRefreshToken(user);
    user.refreshTokenHash = hashRefreshToken(newRefresh);
    await user.save();

    setAuthCookies(res, newAccess, newRefresh);
    return res.json(formatAuthResponse(user));
  } catch {
    clearAuthCookies(res);
    return res.status(401).json({ error: 'Refresh token expired or invalid' });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  // Ensure CSRF cookie exists on restored sessions
  if (!req.cookies?.biz_csrf_token) {
    issueCsrfCookie(res);
  }
  return res.json(formatAuthResponse(req.user));
});

router.post('/change-password', requireAuth, async (req, res, next) => {
  try {
    if (DEMO_EMAILS.has(req.user.email)) {
      return res.status(403).json({ error: 'Password cannot be changed on demo sandbox accounts' });
    }
    const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);
    const user = await User.findById(req.user._id).select('+passwordHash');
    if (!user) {
      return res.status(404).json({ error: 'User account not found' });
    }
    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    const newAccess = signAccessToken(user);
    const newRefresh = signRefreshToken(user);
    user.refreshTokenHash = hashRefreshToken(newRefresh);
    await user.save();

    setAuthCookies(res, newAccess, newRefresh);
    return res.json({ ok: true, message: 'Password updated successfully' });
  } catch (err) {
    next(err);
  }
});

router.delete('/account', requireAuth, async (req, res, next) => {
  try {
    if (DEMO_EMAILS.has(req.user.email)) {
      clearAuthCookies(res);
      return res.status(403).json({ error: 'Demo sandbox accounts cannot be deleted' });
    }
    const { password } = deleteAccountSchema.parse(req.body);
    const user = await User.findById(req.user._id).select('+passwordHash');
    if (!user) {
      return res.status(404).json({ error: 'User account not found' });
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Password confirmation failed' });
    }

    await user.deleteOne();
    clearAuthCookies(res);
    return res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', async (req, res) => {
  try {
    const token = req.cookies?.biz_refresh_token;
    if (token) {
      const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET, {
        algorithms: ['HS256'],
      });
      await User.findByIdAndUpdate(payload.sub, { refreshTokenHash: null });
    }
  } catch {
    // ignore expired/invalid refresh cookie on logout
  }
  clearAuthCookies(res);
  return res.json({ ok: true });
});

export default router;
