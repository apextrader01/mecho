import jwt, { SignOptions } from 'jsonwebtoken';
import { Role } from '../types';

const DEV_FALLBACK_SECRET = 'shortedge_default_jwt_secret_dev';

function resolveJwtSecret(): string {
  const configured = process.env.JWT_SECRET?.trim();
  if (configured && configured !== DEV_FALLBACK_SECRET) {
    return configured;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('FATAL: JWT_SECRET environment variable must be set to a strong secret in production.');
  }
  return DEV_FALLBACK_SECRET;
}

const JWT_SECRET = resolveJwtSecret();

export interface TokenPayload {
  userId: string;
  role: Role;
  phone: string;
  email?: string | null;
}

export function signToken(payload: TokenPayload): string {
  const options: SignOptions = {
    expiresIn: '7d'
  };
  return jwt.sign(payload, JWT_SECRET, options);
}

export function verifyToken(token: string): TokenPayload {
  return jwt.verify(token, JWT_SECRET) as TokenPayload;
}
