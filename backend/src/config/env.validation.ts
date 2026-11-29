export function validateEnvironment(config: Record<string, unknown>) {
  if (config.NODE_ENV !== 'production') return config;

  const required = [
    'DATABASE_URL',
    'JWT_SECRET',
    'JWT_EXPIRES_IN',
    'SUPABASE_URL',
    'SUPABASE_BUCKET',
    'FRONTEND_URL',
    'PORT',
    'NODE_ENV',
    'DB_SYNCHRONIZE',
  ];
  const missing = required.filter((key) => {
    const value = config[key];
    return typeof value !== 'string' || value.trim() === '';
  });
  if (missing.length) {
    throw new Error(`Missing required production environment variables: ${missing.join(', ')}`);
  }
  const serviceKey = config.SUPABASE_SERVICE_KEY || config.SUPABASE_SERVICE_ROLE_KEY;
  if (typeof serviceKey !== 'string' || serviceKey.trim() === '') {
    throw new Error(
      'Missing required production environment variable: SUPABASE_SERVICE_KEY (or SUPABASE_SERVICE_ROLE_KEY)',
    );
  }
  if (config.DB_SYNCHRONIZE !== 'false') {
    throw new Error('DB_SYNCHRONIZE must be false in production');
  }
  if (typeof config.JWT_SECRET === 'string' && config.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters long');
  }

  return config;
}
