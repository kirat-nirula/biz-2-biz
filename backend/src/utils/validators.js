import { z } from 'zod';

export const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;
export const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
const RELATIVE_PRODUCT_IMAGE_REGEX = /^\/products\/[a-zA-Z0-9._-]+\.(jpg|jpeg|png|webp)$/i;
const DATA_IMAGE_REGEX = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=\s]+)$/;
const MAX_DECODED_IMAGE_BYTES = 512 * 1024; // 512 KB

export const objectIdSchema = z
  .string()
  .regex(OBJECT_ID_REGEX, 'Invalid resource identifier');

export const gstinSchema = z
  .string()
  .trim()
  .max(15)
  .transform((v) => v.toUpperCase())
  .refine((v) => v === '' || GSTIN_REGEX.test(v), {
    message: 'Invalid Indian GSTIN format (expected 15-character GSTIN)',
  });

export const safeWebsiteSchema = z
  .string()
  .trim()
  .max(200)
  .refine(
    (v) => {
      if (!v) return true;
      try {
        const parsed = new URL(v);
        return parsed.protocol === 'https:' || parsed.protocol === 'http:';
      } catch {
        return false;
      }
    },
    { message: 'Website must be a valid http:// or https:// URL' }
  );

function hasValidRasterMagicBytes(buf, declaredMime) {
  if (!buf || buf.length < 12) return false;
  if (declaredMime === 'png') {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a
    );
  }
  if (declaredMime === 'jpeg' || declaredMime === 'jpg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (declaredMime === 'webp') {
    return (
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

export function isValidSafeImage(val) {
  if (!val) return true;
  if (typeof val !== 'string') return false;

  const trimmed = val.trim();
  if (!trimmed) return true;

  // Safe local static catalog asset
  if (RELATIVE_PRODUCT_IMAGE_REGEX.test(trimmed)) {
    return true;
  }

  // Safe HTTPS external image URL (never javascript:, http:, or file:)
  if (trimmed.startsWith('https://')) {
    if (trimmed.length > 500) return false;
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'https:';
    } catch {
      return false;
    }
  }

  // Strict raster base64 data URL with server-side magic-byte & size verification (blocks SVG/HTML)
  const match = DATA_IMAGE_REGEX.exec(trimmed);
  if (!match) return false;

  const [, mimeSubtype, base64Payload] = match;
  const cleaned = base64Payload.replace(/\s+/g, '');
  if (cleaned.length > 720_000) return false;

  let decoded;
  try {
    decoded = Buffer.from(cleaned, 'base64');
  } catch {
    return false;
  }

  if (decoded.length === 0 || decoded.length > MAX_DECODED_IMAGE_BYTES) {
    return false;
  }

  return hasValidRasterMagicBytes(decoded, mimeSubtype.toLowerCase());
}

export const safeImageSchema = z
  .string()
  .max(720_000, 'Image exceeds maximum allowed size (512 KB)')
  .refine(isValidSafeImage, {
    message: 'Image must be a valid PNG, JPEG, or WebP file (<= 512 KB) or HTTPS image URL; SVG/HTML blocked',
  });

export const paginationQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  page: z.coerce.number().int().min(1).max(1000).default(1),
});

export function validateObjectIdParam(paramName = 'id') {
  return (req, res, next) => {
    const value = req.params?.[paramName];
    if (!value || !OBJECT_ID_REGEX.test(value)) {
      return res.status(400).json({ error: 'Invalid resource identifier' });
    }
    next();
  };
}
