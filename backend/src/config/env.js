export const isProd = process.env.NODE_ENV === 'production';

export const isDemoEnabled =
  !isProd || process.env.ENABLE_DEMO_SANDBOX === 'true';

export function getAllowedOrigins() {
  const raw = process.env.CORS_ORIGINS;
  if (!raw || !raw.trim()) {
    if (isProd) {
      throw new Error('CORS_ORIGINS must be explicitly configured in production');
    }
    return ['http://localhost:5173', 'http://localhost:4173'];
  }

  return raw
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

export function validateEnv() {
  const errors = [];

  if (!process.env.MONGODB_URI) {
    errors.push('MONGODB_URI is required');
  }

  const accessSecret = process.env.JWT_ACCESS_SECRET || '';
  const refreshSecret = process.env.JWT_REFRESH_SECRET || '';

  if (accessSecret.length < 32 || accessSecret.includes('replace-with')) {
    errors.push('JWT_ACCESS_SECRET must be a strong secret of at least 32 characters');
  }

  if (refreshSecret.length < 32 || refreshSecret.includes('replace-with')) {
    errors.push('JWT_REFRESH_SECRET must be a strong secret of at least 32 characters');
  }

  if (accessSecret && refreshSecret && accessSecret === refreshSecret) {
    errors.push('JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be distinct');
  }

  const origins = getAllowedOrigins();
  if (isProd) {
    if (origins.length === 0) {
      errors.push('CORS_ORIGINS must include at least one HTTPS origin in production');
    }
    for (const origin of origins) {
      if (origin === '*') {
        errors.push('CORS_ORIGINS cannot contain wildcard (*) in production');
      }
      if (!origin.startsWith('https://')) {
        errors.push(`CORS_ORIGINS entry "${origin}" must use https:// in production`);
      }
    }
  }

  if (errors.length > 0) {
    throw new Error(`Environment validation failed:\n - ${errors.join('\n - ')}`);
  }
}
