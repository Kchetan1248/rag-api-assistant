import { Logger } from '@nestjs/common';
import { randomBytes } from 'crypto';

let cachedSecret: string | undefined;

/**
 * Returns the secret used to sign and verify JWTs.
 *
 * If JWT_SECRET is not set, a random secret is generated for this process
 * instead of falling back to a hard-coded string (which would let anyone
 * forge tokens). Tokens then stop working when the server restarts, so set
 * JWT_SECRET in any real deployment.
 */
export function getJwtSecret(): string {
  if (cachedSecret) return cachedSecret;

  if (process.env.JWT_SECRET) {
    cachedSecret = process.env.JWT_SECRET;
  } else {
    new Logger('Auth').warn(
      'JWT_SECRET is not set. Using a random secret for this run; ' +
        'all users will be logged out when the server restarts.',
    );
    cachedSecret = randomBytes(32).toString('hex');
  }
  return cachedSecret;
}
