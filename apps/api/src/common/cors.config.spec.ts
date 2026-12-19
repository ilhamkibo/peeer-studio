import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getCorsOptions } from './cors.config';

describe('getCorsOptions', () => {
  it('allows the local web and admin apps by default', () => {
    const config = getCorsOptions({});

    assert.deepEqual(config.origin, [
      'http://localhost:3000',
      'http://localhost:3002',
    ]);
  });

  it('normalizes and deduplicates configured origins', () => {
    const config = getCorsOptions({
      CORS_ALLOWED_ORIGINS:
        ' https://peeer.studio/,https://admin.peeer.studio,https://peeer.studio ',
    });

    assert.deepEqual(config.origin, [
      'https://peeer.studio',
      'https://admin.peeer.studio',
    ]);
  });

  it('rejects origins that contain a path', () => {
    assert.throws(
      () =>
        getCorsOptions({
          CORS_ALLOWED_ORIGINS: 'https://peeer.studio/app',
        }),
      /Invalid CORS origin/,
    );
  });

  it('requires an explicit allowlist in production', () => {
    assert.throws(
      () => getCorsOptions({ NODE_ENV: 'production' }),
      /CORS_ALLOWED_ORIGINS is required/,
    );
  });
});
