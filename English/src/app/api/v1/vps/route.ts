import { NextRequest, NextResponse } from 'next/server';
import { extractSessionToken, findUserBySessionToken } from '@/lib/auth-store';
import {
  addVpsForUser,
  listAuditLogsForUser,
  listDeploymentsForUser,
  listDomainsForUser,
  listVpsForUser,
  toPublicVps,
  type VpsOs,
  type VpsPanel,
} from '@/lib/vps-store';

const VALID_OS = new Set<VpsOs>(['ubuntu', 'debian', 'centos', 'alpine']);
const VALID_PANELS = new Set<VpsPanel>(['none', 'aapanel', 'pterodactyl', 'nodejs', 'docker', 'nginx']);

function requireUser(request: NextRequest) {
  const token = extractSessionToken(request);
  if (!token) return null;
  return findUserBySessionToken(token);
}

export async function GET(request: NextRequest) {
  const user = requireUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  }
  return NextResponse.json(
    {
      items: listVpsForUser(user.id),
      auditLogs: listAuditLogsForUser(user.id),
      domains: listDomainsForUser(user.id),
      deployments: listDeploymentsForUser(user.id),
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}

export async function POST(request: NextRequest) {
  const user = requireUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const ip = typeof body.ip === 'string' ? body.ip.trim() : '';
  const username = typeof body.username === 'string' ? body.username.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const sshPortRaw = Number(body.sshPort ?? body.ssh_port ?? 22);
  const sshPort = Number.isInteger(sshPortRaw) && sshPortRaw >= 1 && sshPortRaw <= 65535 ? sshPortRaw : 22;
  const os = VALID_OS.has(body.os as VpsOs) ? (body.os as VpsOs) : 'ubuntu';
  const panel = VALID_PANELS.has(body.panel as VpsPanel) ? (body.panel as VpsPanel) : 'none';

  if (!name || !ip || !username || !password) {
    return NextResponse.json({ error: 'All fields are required.' }, { status: 400 });
  }

  const created = addVpsForUser(user.id, { name, ip, sshPort, username, password, os, panel });
  return NextResponse.json(
    { item: toPublicVps(created) },
    { status: 201, headers: { 'Cache-Control': 'no-store' } },
  );
}
