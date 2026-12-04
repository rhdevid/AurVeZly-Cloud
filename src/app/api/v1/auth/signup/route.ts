import { NextRequest, NextResponse } from 'next/server';
import {
  createSession,
  createUser,
  getSessionCookieOptions,
  isValidSignupCredentials,
  normalizeEmail,
  toPublicUser,
} from '@/lib/auth-store';

export async function POST(request: NextRequest) {
  let body: { email?: unknown; name?: unknown; password?: unknown };
  try {
    body = (await request.json()) as { email?: unknown; name?: unknown; password?: unknown };
  } catch {
    return NextResponse.json(
      { error: 'Invalid request body.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const rawEmail = typeof body.email === 'string' ? body.email : '';
  const rawName = typeof body.name === 'string' ? body.name : '';
  const rawPassword = typeof body.password === 'string' ? body.password : '';

  const email = normalizeEmail(rawEmail);
  if (!email) {
    return NextResponse.json(
      { error: 'Email or password is invalid.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  if (!isValidSignupCredentials(rawName, rawPassword)) {
    return NextResponse.json(
      { error: 'Name or password does not meet the requirements.' },
      { status: 400, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const user = createUser(email, rawName, rawPassword);
  if (!user) {
    return NextResponse.json(
      { error: 'An account cannot be created with the supplied data.' },
      { status: 409, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const token = createSession(user.id);
  const response = NextResponse.json(toPublicUser(user), {
    status: 201,
    headers: { 'Cache-Control': 'no-store' },
  });
  response.cookies.set({ ...getSessionCookieOptions(request), value: token });
  return response;
}
