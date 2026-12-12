import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { isProd } from '../config/env.js';
import { issueCsrfCookie } from './security.js';

const ACCESS_COOKIE = 'biz_access_token';
const REFRESH_COOKIE = 'biz_refresh_token';
const ACCESS_COOKIE_MAX_AGE_MS = 15 * 60 * 1000; // 15 minutes
const REFRESH_COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export function signAccessToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role, type: 'access' },
    process.env.JWT_ACCESS_SECRET,
    {
      algorithm: 'HS256',
      expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m',
    }
  );
}

export function signRefreshToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      type: 'refresh',
      jti: crypto.randomUUID(),
    },
    process.env.JWT_REFRESH_SECRET,
    {
      algorithm: 'HS256',
      expiresIn: process.env.JWT_REFRESH_EXPIRES || '7d',
    }
  );
}

/**
 * Uses HMAC-SHA256 instead of bcrypt (which silently truncates inputs at 72 bytes,
 * breaking JWT refresh token rotation/revocation).
 */
export function hashRefreshToken(token) {
  return crypto
    .createHmac('sha256', process.env.JWT_REFRESH_SECRET)
    .update(token)
    .digest('hex');
}

export function verifyRefreshTokenHash(token, storedHash) {
  if (!token || !storedHash) return false;
  const computed = hashRefreshToken(token);
  const a = Buffer.from(computed, 'hex');
  const b = Buffer.from(storedHash, 'hex');
  if (a.length === 0 || a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function getAccessCookieOptions() {
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'strict' : 'lax',
    path: '/',
  };
}

function getRefreshCookieOptions() {
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'strict' : 'lax',
    path: '/api/v1/auth',
  };
}

export function setAuthCookies(res, accessToken, refreshToken) {
  res.cookie(ACCESS_COOKIE, accessToken, {
    ...getAccessCookieOptions(),
    maxAge: ACCESS_COOKIE_MAX_AGE_MS,
  });
  res.cookie(REFRESH_COOKIE, refreshToken, {
    ...getRefreshCookieOptions(),
    maxAge: REFRESH_COOKIE_MAX_AGE_MS,
  });
  issueCsrfCookie(res);
}

export function clearAuthCookies(res) {
  res.clearCookie(ACCESS_COOKIE, getAccessCookieOptions());
  res.clearCookie(REFRESH_COOKIE, getRefreshCookieOptions());
  res.clearCookie('biz_csrf_token', {
    httpOnly: false,
    secure: isProd,
    sameSite: isProd ? 'strict' : 'lax',
    path: '/',
  });
}

function extractToken(req) {
  // Strictly read HttpOnly cookie only — never accept browser-accessible localStorage Bearer tokens
  if (req.cookies && req.cookies[ACCESS_COOKIE]) {
    return req.cookies[ACCESS_COOKIE];
  }
  return null;
}

export async function requireAuth(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET, {
      algorithms: ['HS256'],
    });
    if (payload.type !== 'access') {
      return res.status(401).json({ error: 'Invalid session token type' });
    }
    const user = await User.findById(payload.sub).select('-passwordHash -refreshTokenHash');
    if (!user) {
      return res.status(401).json({ error: 'User account not found' });
    }
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session token' });
  }
}

export async function optionalAuth(req, _res, next) {
  try {
    const token = extractToken(req);
    if (token) {
      const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET, {
        algorithms: ['HS256'],
      });
      if (payload.type === 'access') {
        const user = await User.findById(payload.sub).select('-passwordHash -refreshTokenHash');
        if (user) req.user = user;
      }
    }
  } catch {
    // ignore invalid optional token
  }
  next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions for this action' });
    }
    next();
  };
}

export function errorHandler(err, _req, res, _next) {
  if (err?.name === 'ZodError') {
    return res.status(400).json({
      error: 'Validation failed',
      details: err.errors.map((e) => ({
        path: e.path.join('.'),
        message: isProd ? 'Invalid value' : e.message,
      })),
    });
  }
  if (err?.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid resource identifier' });
  }
  if (err?.code === 11000) {
    return res.status(409).json({ error: 'A record with this unique value already exists' });
  }
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request payload too large' });
  }
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Malformed JSON body' });
  }

  const status = err.status || 500;
  const message =
    status >= 500 && isProd
      ? 'Internal server error'
      : err.message || 'Internal server error';

  if (status >= 500) {
    console.error('[API Error]', isProd ? err.message : err.stack || err.message);
  }
  return res.status(status).json({ error: message });
}
