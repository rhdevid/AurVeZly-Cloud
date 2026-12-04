import { NextRequest, NextResponse } from 'next/server';
import { extractSessionToken, findUserBySessionToken, toPublicUser } from '@/lib/auth-store';

export async function GET(request: NextRequest) {
  const token = extractSessionToken(request);
  if (!token) {
    return NextResponse.json(
      { error: 'The session is not valid.' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const user = findUserBySessionToken(token);
  if (!user) {
    return NextResponse.json(
      { error: 'The session is not valid.' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  return NextResponse.json(toPublicUser(user), {
    status: 200,
    headers: { 'Cache-Control': 'no-store' },
  });
}
