import { NextRequest, NextResponse } from 'next/server';
import { extractSessionToken, findUserBySessionToken } from '@/lib/auth-store';
import {
  deleteVpsForUser,
  getVpsForUser,
  toPublicVps,
  updateVpsForUser,
  type VpsOs,
  type VpsPanel,
  type VpsStatus,
} from '@/lib/vps-store';

const VALID_OS = new Set<VpsOs>(['ubuntu', 'debian', 'centos', 'alpine']);
const VALID_PANELS = new Set<VpsPanel>(['none', 'aapanel', 'pterodactyl', 'nodejs', 'docker', 'nginx']);
const VALID_STATUS = new Set<VpsStatus>(['online', 'offline', 'reboot']);

function requireUser(request: NextRequest) {
  const token = extractSessionToken(request);
  if (!token) return null;
  return findUserBySessionToken(token);
}

export async function GET(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const user = requireUser(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await context.params;
  const item = getVpsForUser(user.id, id);
  if (!item) return NextResponse.json({ error: 'VPS not found.' }, { status: 404 });
  return NextResponse.json({ item: toPublicVps(item) }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const user = requireUser(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await context.params;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const ip = typeof body.ip === 'string' ? body.ip.trim() : '';
  const username = typeof body.username === 'string' ? body.username.trim() : '';
  const password = typeof body.password === 'string' ? body.password : undefined;
  const sshPortRaw = Number(body.sshPort ?? body.ssh_port ?? 22);
  const sshPort = Number.isInteger(sshPortRaw) && sshPortRaw >= 1 && sshPortRaw <= 65535 ? sshPortRaw : 22;
  const os = VALID_OS.has(body.os as VpsOs) ? (body.os as VpsOs) : 'ubuntu';
  const panel = VALID_PANELS.has(body.panel as VpsPanel) ? (body.panel as VpsPanel) : 'none';
  const status = VALID_STATUS.has(body.status as VpsStatus) ? (body.status as VpsStatus) : undefined;

  if (!name || !ip || !username) {
    return NextResponse.json({ error: 'Name, IP, and username are required.' }, { status: 400 });
  }

  const updated = updateVpsForUser(user.id, id, { name, ip, sshPort, username, password, os, panel, status });
  if (!updated) return NextResponse.json({ error: 'VPS not found.' }, { status: 404 });
  return NextResponse.json({ item: toPublicVps(updated) }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const user = requireUser(request);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await context.params;
  if (!deleteVpsForUser(user.id, id)) {
    return NextResponse.json({ error: 'VPS not found.' }, { status: 404 });
  }
  return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
}
