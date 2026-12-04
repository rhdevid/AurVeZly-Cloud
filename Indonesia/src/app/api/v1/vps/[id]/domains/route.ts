import { NextRequest, NextResponse } from 'next/server';
import { extractSessionToken, findUserBySessionToken } from '@/lib/auth-store';
import { bindDomainToVps, deleteDomainBinding, listDomainsForUser } from '@/lib/vps-store';

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const token = extractSessionToken(request);
  const user = token ? findUserBySessionToken(token) : null;
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await context.params;
  return NextResponse.json(
    { domains: listDomainsForUser(user.id, id) },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const token = extractSessionToken(request);
  const user = token ? findUserBySessionToken(token) : null;
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await context.params;
  let body: { domain?: unknown; targetPort?: unknown; proxyType?: unknown; sslEnabled?: unknown };
  try {
    body = (await request.json()) as {
      domain?: unknown;
      targetPort?: unknown;
      proxyType?: unknown;
      sslEnabled?: unknown;
    };
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const domain = typeof body.domain === 'string' ? body.domain : '';
  const portRaw = Number(body.targetPort ?? 3000);
  const targetPort = Number.isInteger(portRaw) && portRaw >= 1 && portRaw <= 65535 ? portRaw : 3000;
  const proxyType = body.proxyType === 'caddy' ? 'caddy' : 'nginx';
  const sslEnabled = body.sslEnabled !== false;

  const result = bindDomainToVps(user.id, {
    vpsId: id,
    domain,
    targetPort,
    proxyType,
    sslEnabled,
  });
  if (!result) {
    return NextResponse.json({ error: 'Invalid domain or VPS not found.' }, { status: 400 });
  }
  return NextResponse.json(result, { status: 201, headers: { 'Cache-Control': 'no-store' } });
}

export async function DELETE(request: NextRequest) {
  const token = extractSessionToken(request);
  const user = token ? findUserBySessionToken(token) : null;
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const domainId = request.nextUrl.searchParams.get('domainId') ?? '';
  if (!domainId || !deleteDomainBinding(user.id, domainId)) {
    return NextResponse.json({ error: 'Domain binding not found.' }, { status: 404 });
  }
  return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
}
