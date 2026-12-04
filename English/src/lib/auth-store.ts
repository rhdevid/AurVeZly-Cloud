import { createHash, randomBytes, randomUUID, scryptSync, timingSafeEqual } from 'node:crypto';
import type { NextRequest } from 'next/server';

export interface StoredUser {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  createdAt: number;
}

export interface StoredSession {
  id: string;
  userId: string;
  tokenDigest: string;
  expiresAt: number;
}

export interface PublicUser {
  id: string;
  email: string;
  name: string;
}

const MAX_EMAIL_LEN = 254;
const MAX_NAME_CHARS = 80;
const MIN_PASSWORD_CHARS = 12;
const MAX_PASSWORD_CHARS = 128;
const SESSION_TOKEN_BYTES = 32;
export const SESSION_COOKIE_NAME = 'avz_session';

const parsedTtl = Number(process.env.SESSION_TTL_HOURS ?? '12');
const SESSION_TTL_HOURS =
  Number.isFinite(parsedTtl) && parsedTtl > 0 ? Math.min(parsedTtl, 168) : 12;

// Persist in-memory stores on globalThis across Next.js dev reloads.
const globalStores = globalThis as typeof globalThis & {
  __aurvezlyUsers?: Map<string, StoredUser>;
  __aurvezlyUsersById?: Map<string, StoredUser>;
  __aurvezlySessions?: Map<string, StoredSession>;
};

const usersByEmail = (globalStores.__aurvezlyUsers ??= new Map<string, StoredUser>());
const usersById = (globalStores.__aurvezlyUsersById ??= new Map<string, StoredUser>());
const sessionsByDigest = (globalStores.__aurvezlySessions ??= new Map<string, StoredSession>());

export function normalizeEmail(value: string): string | null {
  const email = value.trim().toLowerCase();
  if (!email || email.length > MAX_EMAIL_LEN || /\s/.test(email)) {
    return null;
  }
  const parts = email.split('@');
  if (parts.length !== 2) return null;
  const [local, domain] = parts;
  if (!local || !domain.includes('.') || domain.startsWith('.') || domain.endsWith('.')) {
    return null;
  }
  return email;
}

export function isValidSignupCredentials(name: string, password: string): boolean {
  const trimmed = name.trim();
  const nameLen = Array.from(trimmed).length;
  const passwordLen = Array.from(password).length;
  return (
    nameLen > 0 &&
    nameLen <= MAX_NAME_CHARS &&
    passwordLen >= MIN_PASSWORD_CHARS &&
    passwordLen <= MAX_PASSWORD_CHARS
  );
}

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, hexKey] = storedHash.split(':');
  if (!salt || !hexKey) return false;
  try {
    const derived = scryptSync(password, salt, 64);
    const expected = Buffer.from(hexKey, 'hex');
    if (derived.length !== expected.length) return false;
    return timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function hashSessionToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

function isWellFormedToken(token: string): boolean {
  return token.length === SESSION_TOKEN_BYTES * 2 && /^[0-9a-fA-F]+$/.test(token);
}

export function toPublicUser(user: StoredUser): PublicUser {
  return { id: user.id, email: user.email, name: user.name };
}

export function createUser(email: string, name: string, password: string): StoredUser | null {
  if (usersByEmail.has(email)) {
    return null;
  }
  const user: StoredUser = {
    id: randomUUID(),
    email,
    name: name.trim(),
    passwordHash: hashPassword(password),
    createdAt: Date.now(),
  };
  usersByEmail.set(email, user);
  usersById.set(user.id, user);
  return user;
}

export function authenticateUser(email: string, password: string): StoredUser | null {
  const user = usersByEmail.get(email);
  if (!user) return null;
  if (!verifyPassword(password, user.passwordHash)) return null;
  return user;
}

export function createSession(userId: string): string {
  const token = randomBytes(SESSION_TOKEN_BYTES).toString('hex');
  const tokenDigest = hashSessionToken(token);
  const expiresAt = Date.now() + SESSION_TTL_HOURS * 3600 * 1000;
  sessionsByDigest.set(tokenDigest, {
    id: randomUUID(),
    userId,
    tokenDigest,
    expiresAt,
  });
  return token;
}

export function findUserBySessionToken(token: string): StoredUser | null {
  if (!isWellFormedToken(token)) return null;
  const digest = hashSessionToken(token);
  const session = sessionsByDigest.get(digest);
  if (!session) return null;
  if (session.expiresAt <= Date.now()) {
    sessionsByDigest.delete(digest);
    return null;
  }
  return usersById.get(session.userId) ?? null;
}

export function deleteSession(token: string): void {
  if (!isWellFormedToken(token)) return;
  sessionsByDigest.delete(hashSessionToken(token));
}

export function extractSessionToken(request: NextRequest): string | null {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token || !isWellFormedToken(token)) return null;
  return token;
}

export function shouldUseSecureCookie(request: NextRequest): boolean {
  if (process.env.COOKIE_SECURE === 'true') return true;
  if (process.env.COOKIE_SECURE === 'false') return false;
  const proto = request.headers.get('x-forwarded-proto');
  if (proto) return proto.split(',')[0].trim() === 'https';
  return request.nextUrl.protocol === 'https:';
}

export function getSessionCookieOptions(request: NextRequest, clear = false) {
  const secure = shouldUseSecureCookie(request);
  return {
    name: SESSION_COOKIE_NAME,
    path: '/',
    httpOnly: true,
    sameSite: (secure ? 'none' : 'lax') as 'none' | 'lax',
    secure,
    maxAge: clear ? 0 : SESSION_TTL_HOURS * 3600,
  };
}
