import { NextRequest, NextResponse } from 'next/server';
import { deleteSession, extractSessionToken, getSessionCookieOptions } from '@/lib/auth-store';

export async function POST(request: NextRequest) {
  const token = extractSessionToken(request);
  if (token) {
    deleteSession(token);
  }

  const response = NextResponse.json(
    { ok: true },
    { status: 200, headers: { 'Cache-Control': 'no-store' } },
  );
  response.cookies.set({ ...getSessionCookieOptions(request, true), value: '' });
  return response;
}
