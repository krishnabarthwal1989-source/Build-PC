import type { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { adminAuth } from '../lib/firebase-admin.ts';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { getOrCreateUser, getUserByUid } from '../db/repository.ts';

// Process-scoped HMAC secret derived solely from built-in runtime key
const SESSION_SECRET = crypto
  .createHash('sha256')
  .update(process.env.GEMINI_API_KEY || 'rigmitra-local-session')
  .digest('hex');

export function signLocalSessionToken(uid: string): string {
  const payload = Buffer.from(JSON.stringify({ uid, iat: Date.now() })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `pcb_${payload}.${sig}`;
}

export function verifyLocalSessionToken(token: string): { uid: string } | null {
  if (!token.startsWith('pcb_')) return null;
  const raw = token.slice(4);
  const dotIdx = raw.indexOf('.');
  if (dotIdx === -1) return null;
  const payload = raw.slice(0, dotIdx);
  const sig = raw.slice(dotIdx + 1);
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (typeof parsed.uid === 'string' && parsed.uid.length > 0) {
      return { uid: parsed.uid };
    }
  } catch {
    return null;
  }
  return null;
}

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  dbUser?: {
    id: number;
    uid: string;
    email: string;
    displayName: string | null;
    plan: string;
    proExpiresAt: Date | null;
    guestTrialStartedAt: Date | null;
    preferredLang: string;
    hasVotedShopFeature?: boolean;
  };
  guestToken?: string;
}

async function resolveBearerUser(token: string): Promise<{
  decoded?: DecodedIdToken;
  dbUser?: AuthRequest['dbUser'];
} | null> {
  if (token.startsWith('pcb_')) {
    const verified = verifyLocalSessionToken(token);
    if (!verified) return null;
    const dbUser = await getUserByUid(verified.uid);
    if (!dbUser) return null;
    return { dbUser };
  }
  const decodedToken = await adminAuth.verifyIdToken(token);
  const dbUser = await getOrCreateUser(
    decodedToken.uid,
    decodedToken.email || `${decodedToken.uid}@pcbuddy.in`,
    decodedToken.name || null,
    'google'
  );
  return { decoded: decodedToken, dbUser };
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Please sign in first to access this feature.' });
  }

  const token = authHeader.split('Bearer ')[1];
  try {
    const resolved = await resolveBearerUser(token);
    if (!resolved?.dbUser) {
      return res.status(401).json({ error: 'Unauthorized: Invalid or expired session' });
    }
    req.user = resolved.decoded;
    req.dbUser = resolved.dbUser;
    next();
  } catch (error) {
    console.error('Error verifying auth token:', error);
    return res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
};

export const optionalAuthOrGuest = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  const guestHeader = req.headers['x-guest-token'];

  if (typeof guestHeader === 'string' && guestHeader.length >= 8 && guestHeader.length <= 128) {
    req.guestToken = guestHeader;
  }

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split('Bearer ')[1];
    try {
      const resolved = await resolveBearerUser(token);
      if (resolved?.dbUser) {
        req.user = resolved.decoded;
        req.dbUser = resolved.dbUser;
      }
    } catch (error) {
      console.warn('Optional auth token invalid:', error);
    }
  }
  next();
};
