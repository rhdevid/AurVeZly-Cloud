import { NextRequest, NextResponse } from 'next/server';
import { extractSessionToken, findUserBySessionToken } from '@/lib/auth-store';
import { executeVpsCommand } from '@/lib/vps-store';

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const token = extractSessionToken(request);
  const user = token ? findUserBySessionToken(token) : null;
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await context.params;
  let body: { command?: unknown };
  try {
    body = (await request.json()) as { command?: unknown };
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const command = typeof body.command === 'string' ? body.command.trim() : '';
  if (!command) {
    return NextResponse.json({ error: 'Command is required.' }, { status: 400 });
  }

  const result = executeVpsCommand(user.id, id, command);
  if (!result) return NextResponse.json({ error: 'VPS not found.' }, { status: 404 });
  return NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } });
}
