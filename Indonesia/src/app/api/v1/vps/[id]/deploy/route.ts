import { NextRequest, NextResponse } from 'next/server';
import { extractSessionToken, findUserBySessionToken } from '@/lib/auth-store';
import { deployWebAppToVps, listDeploymentsForUser } from '@/lib/vps-store';

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const token = extractSessionToken(request);
  const user = token ? findUserBySessionToken(token) : null;
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await context.params;
  return NextResponse.json(
    { deployments: listDeploymentsForUser(user.id, id) },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const token = extractSessionToken(request);
  const user = token ? findUserBySessionToken(token) : null;
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await context.params;

  let appName = '';
  let appType: 'frontend' | 'backend' = 'frontend';
  let framework = 'Next.js';
  let fileName = 'bundle.zip';
  let fileSize = 2048;
  let port = 3000;
  let domain: string | undefined;

  const contentType = request.headers.get('content-type') || '';
  if (contentType.includes('multipart/form-data')) {
    const formData = await request.formData();
    appName = String(formData.get('appName') ?? '').trim();
    appType = formData.get('appType') === 'backend' ? 'backend' : 'frontend';
    framework = String(formData.get('framework') ?? (appType === 'frontend' ? 'Next.js' : 'Node.js API'));
    const portRaw = Number(formData.get('port') ?? (appType === 'frontend' ? 3000 : 8080));
    port = Number.isInteger(portRaw) && portRaw >= 1 && portRaw <= 65535 ? portRaw : 3000;
    const rawDomain = String(formData.get('domain') ?? '').trim();
    domain = rawDomain || undefined;

    const uploaded = formData.get('file');
    if (uploaded && typeof uploaded === 'object' && 'name' in uploaded && 'size' in uploaded) {
      fileName = uploaded.name || 'bundle.zip';
      fileSize = uploaded.size || 2048;
    } else {
      const fallbackName = String(formData.get('fileName') ?? '').trim();
      if (fallbackName) fileName = fallbackName;
    }
  } else {
    let body: Record<string, unknown>;
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }
    appName = typeof body.appName === 'string' ? body.appName.trim() : '';
    appType = body.appType === 'backend' ? 'backend' : 'frontend';
    framework =
      typeof body.framework === 'string' && body.framework.trim()
        ? body.framework.trim()
        : appType === 'frontend'
          ? 'Next.js'
          : 'Node.js API';
    const portRaw = Number(body.port ?? (appType === 'frontend' ? 3000 : 8080));
    port = Number.isInteger(portRaw) && portRaw >= 1 && portRaw <= 65535 ? portRaw : 3000;
    domain = typeof body.domain === 'string' && body.domain.trim() ? body.domain.trim() : undefined;
    if (typeof body.fileName === 'string' && body.fileName.trim()) {
      fileName = body.fileName.trim();
    }
    if (typeof body.fileSize === 'number' && body.fileSize > 0) {
      fileSize = body.fileSize;
    }
  }

  if (!appName) {
    appName = fileName.replace(/\.(zip|tar\.gz|tgz|html|js|ts|py|go)$/i, '') || 'web-app';
  }

  const result = deployWebAppToVps(user.id, {
    vpsId: id,
    appName,
    appType,
    framework,
    fileName,
    fileSize,
    port,
    domain,
  });

  if (!result) {
    return NextResponse.json({ error: 'VPS not found.' }, { status: 404 });
  }
  return NextResponse.json(result, { status: 201, headers: { 'Cache-Control': 'no-store' } });
}
