const DEFAULT_CORS_ORIGINS = [
  'http://localhost:3000',
  'http://localhost:3002',
];

function parseOrigins(value: string): string[] {
  const origins = [
    ...new Set(
      value
        .split(',')
        .map((origin) => origin.trim().replace(/\/$/, ''))
        .filter(Boolean),
    ),
  ];

  for (const origin of origins) {
    let url: URL;

    try {
      url = new URL(origin);
    } catch {
      throw new Error(
        `Invalid CORS origin "${origin}". Use an origin such as https://example.com without a path.`,
      );
    }

    if (!['http:', 'https:'].includes(url.protocol) || url.origin !== origin) {
      throw new Error(
        `Invalid CORS origin "${origin}". Use an origin such as https://example.com without a path.`,
      );
    }
  }

  if (origins.length === 0) {
    throw new Error('At least one CORS origin must be configured.');
  }

  return origins;
}

export function getCorsOptions(env: NodeJS.ProcessEnv = process.env) {
  const explicitOrigins = env.CORS_ALLOWED_ORIGINS ?? env.FRONTEND_URL;
  if (env.NODE_ENV === 'production' && !explicitOrigins) {
    throw new Error('CORS_ALLOWED_ORIGINS is required in production.');
  }
  const configuredOrigins = explicitOrigins ?? DEFAULT_CORS_ORIGINS.join(',');

  return {
    origin: parseOrigins(configuredOrigins),
    methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Accept', 'Authorization', 'Content-Type'],
    credentials: false,
    maxAge: 86400,
    optionsSuccessStatus: 204,
  };
}
