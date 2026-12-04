import { NextRequest, NextResponse } from 'next/server';
import {
  authenticateUser,
  createSession,
  getSessionCookieOptions,
  normalizeEmail,
  toPublicUser,
} from '@/lib/auth-store';

export async function POST(request: NextRequest) {
  let body: { email?: unknown; password?: unknown };
  try {
    body = (await request.json()) as { email?: unknown; password?: unknown };
  } catch {
    return NextResponse.json(
      { error: 'Invalid request body.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const rawEmail = typeof body.email === 'string' ? body.email : '';
  const rawPassword = typeof body.password === 'string' ? body.password : '';

  const email = normalizeEmail(rawEmail);
  if (!email || !rawPassword) {
    return NextResponse.json(
      { error: 'Email or password is incorrect.' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const user = authenticateUser(email, rawPassword);
  if (!user) {
    return NextResponse.json(
      { error: 'Email or password is incorrect.' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const token = createSession(user.id);
  const response = NextResponse.json(toPublicUser(user), {
    status: 200,
    headers: { 'Cache-Control': 'no-store' },
  });
  response.cookies.set({ ...getSessionCookieOptions(request), value: token });
  return response;
}
