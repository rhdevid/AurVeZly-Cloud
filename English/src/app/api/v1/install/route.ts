import { NextRequest, NextResponse } from 'next/server';
import { extractSessionToken, findUserBySessionToken } from '@/lib/auth-store';
import { installPanelOnVps, searchPanels } from '@/lib/vps-store';

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q') ?? '';
  return NextResponse.json({ panels: searchPanels(q) }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: NextRequest) {
  const token = extractSessionToken(request);
  const user = token ? findUserBySessionToken(token) : null;
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let body: { vpsId?: unknown; panelId?: unknown; customName?: unknown };
  try {
    body = (await request.json()) as { vpsId?: unknown; panelId?: unknown; customName?: unknown };
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const vpsId = typeof body.vpsId === 'string' ? body.vpsId : '';
  const panelId = typeof body.panelId === 'string' ? body.panelId : '';
  const customName = typeof body.customName === 'string' ? body.customName : undefined;
  if (!vpsId || (!panelId && !customName)) {
    return NextResponse.json({ error: 'vpsId and panelId or customName are required.' }, { status: 400 });
  }

  const result = installPanelOnVps(user.id, vpsId, panelId, customName);
  if (!result) return NextResponse.json({ error: 'VPS or package not found.' }, { status: 404 });
  return NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } });
}
