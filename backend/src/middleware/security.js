import crypto from 'node:crypto';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { isProd, getAllowedOrigins } from '../config/env.js';

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Recursively strips MongoDB operator keys ($..., keys containing .)
 * and prototype-pollution keys from body, query, and params.
 */
function sanitizeObject(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) {
    return obj.map(sanitizeObject);
  }
  const clean = {};
  for (const [key, value] of Object.entries(obj)) {
    if (key.startsWith('$') || key.includes('.') || FORBIDDEN_KEYS.has(key)) {
      continue;
    }
    clean[key] = sanitizeObject(value);
  }
  return clean;
}

export function noSqlSanitizer(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeObject(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    const sanitizedQuery = sanitizeObject(req.query);
    for (const key of Object.keys(req.query)) {
      delete req.query[key];
    }
    Object.assign(req.query, sanitizedQuery);
  }
  if (req.params && typeof req.params === 'object') {
    const sanitizedParams = sanitizeObject(req.params);
    for (const key of Object.keys(req.params)) {
      delete req.params[key];
    }
    Object.assign(req.params, sanitizedParams);
  }
  next();
}

export function enforceHttps(req, res, next) {
  if (!isProd) return next();
  const forwardedProto = req.headers['x-forwarded-proto'];
  const proto = Array.isArray(forwardedProto)
    ? forwardedProto[0]
    : (forwardedProto || '').split(',')[0].trim();

  if (proto && proto !== 'https') {
    if (req.method === 'GET' || req.method === 'HEAD') {
      return res.redirect(301, `https://${req.headers.host}${req.originalUrl}`);
    }
    return res.status(426).json({ error: 'HTTPS is required in production' });
  }
  next();
}

export function permissionsPolicy(_req, res, next) {
  res.setHeader(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), payment=(), usb=()'
  );
  next();
}

export function issueCsrfCookie(res) {
  const csrfToken = crypto.randomBytes(32).toString('hex');
  res.cookie('biz_csrf_token', csrfToken, {
    httpOnly: false, // readable by frontend JS for double-submit header
    secure: isProd,
    sameSite: isProd ? 'strict' : 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  return csrfToken;
}

function timingSafeStringEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const CSRF_EXEMPT_PATHS = new Set([
  '/api/v1/auth/login',
  '/api/v1/auth/register',
  '/api/v1/auth/demo-login',
]);

export function buildSecurityMiddleware() {
  const allowedOrigins = getAllowedOrigins();

  const corsMiddleware = cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      const err = new Error('Origin not allowed by CORS policy');
      err.status = 403;
      return callback(err);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-CSRF-Token'],
  });

  const helmetMiddleware = helmet({
    crossOriginResourcePolicy: { policy: 'same-site' },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'none'"],
        frameAncestors: ["'none'"],
        baseUri: ["'none'"],
        formAction: ["'none'"],
      },
    },
    hsts: isProd
      ? { maxAge: 31536000, includeSubDomains: true, preload: true }
      : false,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    frameguard: { action: 'deny' },
  });

  const csrfProtection = (req, res, next) => {
    if (SAFE_METHODS.has(req.method)) return next();

    // 1. Validate Origin/Referer when present to block cross-origin submissions
    const originHeader = req.headers.origin;
    const refererHeader = req.headers.referer;
    if (originHeader && !allowedOrigins.includes(originHeader)) {
      return res.status(403).json({ error: 'Cross-origin request blocked' });
    }
    if (!originHeader && refererHeader) {
      try {
        const refOrigin = new URL(refererHeader).origin;
        if (!allowedOrigins.includes(refOrigin)) {
          return res.status(403).json({ error: 'Cross-origin referer blocked' });
        }
      } catch {
        return res.status(403).json({ error: 'Invalid referer header' });
      }
    }

    // 2. Enforce double-submit CSRF token on cookie-authenticated mutations
    const hasAuthCookie = Boolean(
      req.cookies?.biz_access_token || req.cookies?.biz_refresh_token
    );
    if (!hasAuthCookie && CSRF_EXEMPT_PATHS.has(req.path)) {
      return next();
    }
    if (hasAuthCookie) {
      const cookieToken = req.cookies?.biz_csrf_token;
      const headerToken = req.headers['x-csrf-token'];
      if (!cookieToken || !headerToken || !timingSafeStringEqual(cookieToken, String(headerToken))) {
        return res.status(403).json({ error: 'Invalid or missing CSRF token' });
      }
    }

    next();
  };

  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests, please try again shortly.' },
  });

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 40,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many authentication requests. Please wait a few minutes.' },
  });

  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    skipSuccessfulRequests: true,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => {
      const email = typeof req.body?.email === 'string' ? req.body.email.toLowerCase().trim() : '';
      return `${req.ip}:${email}`;
    },
    message: { error: 'Too many failed login attempts. Please wait 15 minutes.' },
  });

  const writeLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Rate limit exceeded for write operations. Please slow down.' },
  });

  return {
    corsMiddleware,
    helmetMiddleware,
    csrfProtection,
    apiLimiter,
    authLimiter,
    loginLimiter,
    writeLimiter,
  };
}
