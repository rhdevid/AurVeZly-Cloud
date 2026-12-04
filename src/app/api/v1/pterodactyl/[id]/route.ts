import { NextRequest, NextResponse } from 'next/server';
import { extractSessionToken, findUserBySessionToken } from '@/lib/auth-store';
import { getPterodactylFiles, savePterodactylFiles } from '@/lib/vps-store';

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const token = extractSessionToken(request);
  const user = token ? findUserBySessionToken(token) : null;
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await context.params;
  const files = getPterodactylFiles(user.id, id);
  if (!files) return NextResponse.json({ error: 'VPS not found.' }, { status: 404 });
  return NextResponse.json(files, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const token = extractSessionToken(request);
  const user = token ? findUserBySessionToken(token) : null;
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await context.params;
  let body: { html?: unknown; css?: unknown };
  try {
    body = (await request.json()) as { html?: unknown; css?: unknown };
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const html = typeof body.html === 'string' ? body.html : '';
  const css = typeof body.css === 'string' ? body.css : '';
  const saved = savePterodactylFiles(user.id, id, html, css);
  if (!saved) return NextResponse.json({ error: 'VPS not found.' }, { status: 404 });
  return NextResponse.json(saved, { headers: { 'Cache-Control': 'no-store' } });
}
