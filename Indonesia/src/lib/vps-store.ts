import { createCipheriv, createDecipheriv, createHash, randomBytes, randomUUID } from 'node:crypto';

export type VpsOs = 'ubuntu' | 'debian' | 'centos' | 'alpine';
export type VpsPanel = string;
export type VpsStatus = 'online' | 'offline' | 'reboot';

export interface ManagedVps {
  id: string;
  userId: string;
  name: string;
  ip: string;
  sshPort: number;
  username: string;
  passwordEnc: string;
  os: VpsOs;
  panel: VpsPanel;
  status: VpsStatus;
  pterodactylHtml: string;
  pterodactylCss: string;
  installedPanels: string[];
  createdAt: string;
  updatedAt: string;
}

export interface PublicVps {
  id: string;
  name: string;
  ip: string;
  sshPort: number;
  username: string;
  os: VpsOs;
  panel: VpsPanel;
  status: VpsStatus;
  installedPanels: string[];
  createdAt: string;
  updatedAt: string;
}

export interface InstallPanelItem {
  id: string;
  name: string;
  category: 'panel' | 'runtime' | 'database' | 'webserver' | 'devops';
  description: string;
  script: string;
  keywords: string[];
}

export interface DomainBinding {
  id: string;
  vpsId: string;
  userId: string;
  domain: string;
  targetPort: number;
  proxyType: 'nginx' | 'caddy';
  sslEnabled: boolean;
  status: 'active' | 'pending-dns';
  autoProvisioned: string[];
  createdAt: string;
}

export interface WebDeployment {
  id: string;
  vpsId: string;
  userId: string;
  appName: string;
  appType: 'frontend' | 'backend';
  framework: string;
  fileName: string;
  fileSize: number;
  port: number;
  domain?: string;
  missingDepsInstalled: string[];
  provisioningSteps: string[];
  status: 'running' | 'built';
  createdAt: string;
}

export interface AuditEntry {
  id: string;
  userId: string;
  action: string;
  target: string;
  details: string;
  createdAt: string;
}

export const AVAILABLE_PANELS: InstallPanelItem[] = [
  {
    id: 'aapanel',
    name: 'aaPanel',
    category: 'panel',
    description: 'Free web hosting control panel with GUI',
    script: 'curl -sO http://www.aapanel.com/script/install_6.0_en.sh && bash install_6.0_en.sh',
    keywords: ['hosting', 'panel', 'cpanel', 'gui', 'web'],
  },
  {
    id: 'pterodactyl',
    name: 'Pterodactyl',
    category: 'panel',
    description: 'Game server management panel & Wings',
    script: 'curl -sO https://pterodactyl-installer.sh && bash pterodactyl-installer.sh',
    keywords: ['minecraft', 'game', 'panel', 'wings'],
  },
  {
    id: 'portainer',
    name: 'Portainer CE',
    category: 'panel',
    description: 'Visual Docker container management UI',
    script: 'docker volume create portainer_data && docker run -d -p 9443:9443 --name portainer --restart=always -v /var/run/docker.sock:/var/run/docker.sock -v portainer_data:/data portainer/portainer-ce',
    keywords: ['docker', 'container', 'ui', 'panel'],
  },
  {
    id: 'coolify',
    name: 'Coolify',
    category: 'panel',
    description: 'Self-hosted PaaS for frontend & backend deployments',
    script: 'curl -fsSL https://cdn.coollabs.io/coolify/install.sh | bash',
    keywords: ['paas', 'vercel', 'heroku', 'deploy', 'nextjs'],
  },
  {
    id: 'nodejs',
    name: 'Node.js 22 LTS',
    category: 'runtime',
    description: 'JavaScript/TypeScript runtime + npm',
    script: 'curl -fsSL https://deb.nodesource.com/setup_22.x | bash - && apt-get install -y nodejs',
    keywords: ['node', 'npm', 'nextjs', 'react', 'express', 'hono', 'js', 'ts'],
  },
  {
    id: 'pm2',
    name: 'PM2 Process Manager',
    category: 'runtime',
    description: 'Zero-downtime process daemon for Node.js & backend apps',
    script: 'npm install -g pm2 && pm2 startup',
    keywords: ['node', 'daemon', 'backend', 'process', 'restart'],
  },
  {
    id: 'bun',
    name: 'Bun Runtime',
    category: 'runtime',
    description: 'Fast all-in-one JavaScript runtime & bundler',
    script: 'curl -fsSL https://bun.sh/install | bash',
    keywords: ['javascript', 'typescript', 'runtime', 'fast'],
  },
  {
    id: 'golang',
    name: 'Go (Golang)',
    category: 'runtime',
    description: 'Go 1.23 compiler & toolchain for backend services',
    script: 'curl -fsSL https://go.dev/dl/go1.23.4.linux-amd64.tar.gz | tar -C /usr/local -xzf -',
    keywords: ['go', 'golang', 'backend', 'api'],
  },
  {
    id: 'python3',
    name: 'Python 3 + pip + venv',
    category: 'runtime',
    description: 'Python runtime for FastAPI, Flask, Django, and AI scripts',
    script: 'apt-get update && apt-get install -y python3 python3-pip python3-venv',
    keywords: ['python', 'fastapi', 'flask', 'django', 'pip'],
  },
  {
    id: 'rust',
    name: 'Rust Toolchain (rustup)',
    category: 'runtime',
    description: 'Cargo and rustc compiler for Rust services',
    script: "curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y",
    keywords: ['rust', 'cargo', 'axum', 'actix'],
  },
  {
    id: 'php83',
    name: 'PHP 8.3 + Composer',
    category: 'runtime',
    description: 'PHP-FPM and Composer for Laravel & WordPress',
    script: 'apt-get update && apt-get install -y php8.3 php8.3-fpm php8.3-mysql composer',
    keywords: ['php', 'laravel', 'wordpress', 'composer'],
  },
  {
    id: 'docker',
    name: 'Docker & Compose',
    category: 'devops',
    description: 'Container engine and Compose v2 plugin',
    script: 'curl -fsSL https://get.docker.com -o get-docker.sh && sh get-docker.sh',
    keywords: ['docker', 'compose', 'container', 'devops'],
  },
  {
    id: 'nginx',
    name: 'Nginx',
    category: 'webserver',
    description: 'High-performance web server & reverse proxy',
    script: 'apt-get update && apt-get install -y nginx',
    keywords: ['nginx', 'proxy', 'domain', 'http', 'static'],
  },
  {
    id: 'caddy',
    name: 'Caddy Server',
    category: 'webserver',
    description: 'Reverse proxy with built-in automatic HTTPS',
    script: 'apt-get update && apt-get install -y caddy',
    keywords: ['caddy', 'https', 'ssl', 'domain', 'proxy'],
  },
  {
    id: 'certbot',
    name: 'Certbot (Let’s Encrypt SSL)',
    category: 'webserver',
    description: 'Automated free TLS/SSL certificates for Nginx',
    script: 'apt-get update && apt-get install -y certbot python3-certbot-nginx',
    keywords: ['ssl', 'https', 'tls', 'letsencrypt', 'domain'],
  },
  {
    id: 'postgresql',
    name: 'PostgreSQL 16',
    category: 'database',
    description: 'Relational SQL database server',
    script: 'apt-get update && apt-get install -y postgresql postgresql-contrib',
    keywords: ['postgres', 'postgresql', 'sql', 'db', 'database'],
  },
  {
    id: 'mysql',
    name: 'MySQL 8 / MariaDB',
    category: 'database',
    description: 'Popular relational database for web apps & panels',
    script: 'apt-get update && apt-get install -y mariadb-server',
    keywords: ['mysql', 'mariadb', 'sql', 'database'],
  },
  {
    id: 'redis',
    name: 'Redis Server',
    category: 'database',
    description: 'In-memory cache, session store, and queue broker',
    script: 'apt-get update && apt-get install -y redis-server',
    keywords: ['redis', 'cache', 'queue', 'memory'],
  },
  {
    id: 'mongodb',
    name: 'MongoDB Community',
    category: 'database',
    description: 'Document NoSQL database server',
    script: 'apt-get update && apt-get install -y mongodb-org',
    keywords: ['mongo', 'mongodb', 'nosql', 'database'],
  },
  {
    id: 'ufw',
    name: 'UFW + Fail2Ban',
    category: 'devops',
    description: 'Firewall and SSH brute-force protection',
    script: 'apt-get update && apt-get install -y ufw fail2ban && ufw allow OpenSSH && ufw --force enable',
    keywords: ['firewall', 'security', 'ufw', 'fail2ban', 'ssh'],
  },
];

const globalVps = globalThis as typeof globalThis & {
  __aurvezlyVpsMap?: Map<string, ManagedVps>;
  __aurvezlySeededUsers?: Set<string>;
  __aurvezlyAuditLogs?: AuditEntry[];
  __aurvezlyDomains?: Map<string, DomainBinding>;
  __aurvezlyDeployments?: Map<string, WebDeployment>;
  __aurvezlyMasterKey?: Buffer;
};

const vpsById = (globalVps.__aurvezlyVpsMap ??= new Map<string, ManagedVps>());
const seededUsers = (globalVps.__aurvezlySeededUsers ??= new Set<string>());
const auditLogs = (globalVps.__aurvezlyAuditLogs ??= []);
const domainsById = (globalVps.__aurvezlyDomains ??= new Map<string, DomainBinding>());
const deploymentsById = (globalVps.__aurvezlyDeployments ??= new Map<string, WebDeployment>());

function getMasterKey(): Buffer {
  if (globalVps.__aurvezlyMasterKey) return globalVps.__aurvezlyMasterKey;
  const envKey = process.env.VPS_MASTER_KEY;
  if (envKey && Buffer.byteLength(envKey) === 32) {
    globalVps.__aurvezlyMasterKey = Buffer.from(envKey, 'utf8');
  } else {
    globalVps.__aurvezlyMasterKey = createHash('sha256')
      .update(envKey || 'aurvezly-local-vps-key')
      .digest();
  }
  return globalVps.__aurvezlyMasterKey;
}

export function encryptSecret(plaintext: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', getMasterKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString('base64');
}

export function decryptSecret(ciphertext: string): string | null {
  try {
    const raw = Buffer.from(ciphertext, 'base64');
    if (raw.length < 28) return null;
    const iv = raw.subarray(0, 12);
    const tag = raw.subarray(12, 28);
    const data = raw.subarray(28);
    const decipher = createDecipheriv('aes-256-gcm', getMasterKey(), iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
  } catch {
    return null;
  }
}

export function toPublicVps(vps: ManagedVps): PublicVps {
  return {
    id: vps.id,
    name: vps.name,
    ip: vps.ip,
    sshPort: vps.sshPort,
    username: vps.username,
    os: vps.os,
    panel: vps.panel,
    status: vps.status,
    installedPanels: vps.installedPanels,
    createdAt: vps.createdAt,
    updatedAt: vps.updatedAt,
  };
}

function ensureSeededForUser(userId: string) {
  if (seededUsers.has(userId)) return;
  seededUsers.add(userId);
  const now = new Date().toISOString();
  const samples: Array<Omit<ManagedVps, 'id' | 'userId' | 'passwordEnc' | 'createdAt' | 'updatedAt'>> = [
    {
      name: 'web-prod-01',
      ip: '103.24.11.8',
      sshPort: 22,
      username: 'root',
      os: 'ubuntu',
      panel: 'nginx',
      status: 'online',
      pterodactylHtml: '<!-- Custom Pterodactyl Header -->\n<div class="avz-banner">AurVeZly Node</div>',
      pterodactylCss: '.avz-banner {\n  color: #6ab4e7;\n  font-weight: 600;\n}',
      installedPanels: ['nginx', 'docker'],
    },
    {
      name: 'mc-community',
      ip: '103.24.11.19',
      sshPort: 22,
      username: 'root',
      os: 'debian',
      panel: 'pterodactyl',
      status: 'online',
      pterodactylHtml: '<section class="avz-game-header">\n  <h1>Minecraft Node ID-JKT-1</h1>\n</section>',
      pterodactylCss: '.avz-game-header {\n  border-bottom: 1px solid rgba(255,255,255,0.1);\n}',
      installedPanels: ['pterodactyl', 'docker'],
    },
    {
      name: 'worker-ai',
      ip: '103.24.11.27',
      sshPort: 2222,
      username: 'ubuntu',
      os: 'ubuntu',
      panel: 'nodejs',
      status: 'reboot',
      pterodactylHtml: '',
      pterodactylCss: '',
      installedPanels: ['nodejs'],
    },
  ];
  for (const item of samples) {
    const id = randomUUID();
    vpsById.set(id, {
      ...item,
      id,
      userId,
      passwordEnc: encryptSecret('demo-node-secret'),
      createdAt: now,
      updatedAt: now,
    });
  }
}

export function listVpsForUser(userId: string): PublicVps[] {
  ensureSeededForUser(userId);
  const items: PublicVps[] = [];
  for (const vps of vpsById.values()) {
    if (vps.userId === userId) {
      items.push(toPublicVps(vps));
    }
  }
  return items;
}

export function getVpsForUser(userId: string, vpsId: string): ManagedVps | null {
  ensureSeededForUser(userId);
  const vps = vpsById.get(vpsId);
  if (!vps || vps.userId !== userId) return null;
  return vps;
}

export function addVpsForUser(
  userId: string,
  input: {
    name: string;
    ip: string;
    sshPort: number;
    username: string;
    password: string;
    os: VpsOs;
    panel: VpsPanel;
  },
): ManagedVps {
  ensureSeededForUser(userId);
  const now = new Date().toISOString();
  const id = randomUUID();
  const node: ManagedVps = {
    id,
    userId,
    name: input.name.trim(),
    ip: input.ip.trim(),
    sshPort: input.sshPort || 22,
    username: input.username.trim() || 'root',
    passwordEnc: encryptSecret(input.password),
    os: input.os,
    panel: input.panel,
    status: 'online',
    pterodactylHtml: '',
    pterodactylCss: '',
    installedPanels: input.panel !== 'none' ? [input.panel] : [],
    createdAt: now,
    updatedAt: now,
  };
  vpsById.set(id, node);
  recordAudit(userId, 'add_vps', node.ip, `Added VPS ${node.name}`);
  return node;
}

export function updateVpsForUser(
  userId: string,
  vpsId: string,
  input: {
    name: string;
    ip: string;
    sshPort: number;
    username: string;
    password?: string;
    os: VpsOs;
    panel: VpsPanel;
    status?: VpsStatus;
  },
): ManagedVps | null {
  const existing = getVpsForUser(userId, vpsId);
  if (!existing) return null;
  existing.name = input.name.trim();
  existing.ip = input.ip.trim();
  existing.sshPort = input.sshPort || 22;
  existing.username = input.username.trim() || 'root';
  if (input.password) {
    existing.passwordEnc = encryptSecret(input.password);
  }
  existing.os = input.os;
  existing.panel = input.panel;
  if (input.status) {
    existing.status = input.status;
  }
  if (input.panel !== 'none' && !existing.installedPanels.includes(input.panel)) {
    existing.installedPanels = [...existing.installedPanels, input.panel];
  }
  existing.updatedAt = new Date().toISOString();
  recordAudit(userId, 'edit_vps', existing.ip, `Updated VPS ${existing.name}`);
  return existing;
}

export function deleteVpsForUser(userId: string, vpsId: string): boolean {
  const existing = getVpsForUser(userId, vpsId);
  if (!existing) return false;
  vpsById.delete(vpsId);
  recordAudit(userId, 'delete_vps', existing.ip, `Deleted VPS ${existing.name}`);
  return true;
}

export function executeVpsCommand(userId: string, vpsId: string, command: string): { output: string } | null {
  const vps = getVpsForUser(userId, vpsId);
  if (!vps) return null;
  const cmd = command.trim();
  let output: string;

  if (cmd === 'uname -a') {
    output = `Linux ${vps.name} 6.8.0-45-generic #45-Ubuntu SMP PREEMPT_DYNAMIC x86_64 GNU/Linux (${vps.os})`;
  } else if (cmd === 'uptime') {
    output = ` 13:55:02 up 42 days, 11:18,  1 user,  load average: 0.18, 0.21, 0.19`;
  } else if (cmd === 'whoami') {
    output = vps.username;
  } else if (cmd === 'df -h') {
    output = `Filesystem      Size  Used Avail Use% Mounted on\n/dev/vda1        80G   19G   61G  24% /`;
  } else if (cmd === 'free -m') {
    output = `               total        used        free      shared  buff/cache   available\nMem:            8192        1840        4120          32        2232        6048`;
  } else {
    output = `[ssh ${vps.username}@${vps.ip}:${vps.sshPort}] $ ${cmd}\nCommand queued for ${vps.name} (${vps.os}, panel=${vps.panel}).\nNote: Direct outbound TCP/SSH is simulated in preview mode.`;
  }

  recordAudit(userId, 'execute_command', vps.ip, cmd);
  return { output };
}

export function searchPanels(query: string): InstallPanelItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return AVAILABLE_PANELS;
  return AVAILABLE_PANELS.filter(
    (p) =>
      p.id.toLowerCase().includes(q) ||
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.keywords.some((k) => k.includes(q)),
  );
}

function buildCustomInstallScript(os: VpsOs, pkgName: string): string {
  const safePkg = pkgName.replace(/[^a-zA-Z0-9._+-]/g, '');
  if (os === 'alpine') return `apk update && apk add --no-cache ${safePkg}`;
  if (os === 'centos') return `dnf install -y ${safePkg} || yum install -y ${safePkg}`;
  return `apt-get update && apt-get install -y ${safePkg}`;
}

export function installPanelOnVps(
  userId: string,
  vpsId: string,
  panelId: string,
  customName?: string,
): { status: string; panel: InstallPanelItem; vps: PublicVps } | null {
  const vps = getVpsForUser(userId, vpsId);
  if (!vps) return null;

  let panel = AVAILABLE_PANELS.find((p) => p.id === panelId);
  if (!panel && customName) {
    const clean = customName.trim().slice(0, 64);
    const safeId = clean.toLowerCase().replace(/[^a-z0-9._+-]/g, '-').replace(/^-+|-+$/g, '');
    if (!safeId) return null;
    panel = {
      id: safeId,
      name: clean,
      category: 'devops',
      description: `Custom package installed via ${vps.os} package manager`,
      script: buildCustomInstallScript(vps.os, clean),
      keywords: [safeId],
    };
  }
  if (!panel) return null;

  if (!vps.installedPanels.includes(panel.id)) {
    vps.installedPanels = [...vps.installedPanels, panel.id];
  }
  if (panel.category === 'panel' || vps.panel === 'none') {
    vps.panel = panel.id;
  }
  vps.status = 'online';
  vps.updatedAt = new Date().toISOString();
  recordAudit(userId, 'install_package', vps.ip, `Installed ${panel.name}`);
  return {
    status: `${panel.name} installed on ${vps.name} (${vps.ip})`,
    panel,
    vps: toPublicVps(vps),
  };
}

export function normalizeDomain(raw: string): string | null {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .split('/')[0]
    .split(':')[0];
  if (!cleaned || cleaned.length > 253 || !cleaned.includes('.')) return null;
  if (!/^[a-z0-9.-]+$/.test(cleaned) || cleaned.startsWith('.') || cleaned.endsWith('.')) return null;
  return cleaned;
}

export function listDomainsForUser(userId: string, vpsId?: string): DomainBinding[] {
  const list: DomainBinding[] = [];
  for (const d of domainsById.values()) {
    if (d.userId === userId && (!vpsId || d.vpsId === vpsId)) {
      list.push(d);
    }
  }
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function bindDomainToVps(
  userId: string,
  input: {
    vpsId: string;
    domain: string;
    targetPort: number;
    proxyType: 'nginx' | 'caddy';
    sslEnabled: boolean;
  },
): { binding: DomainBinding; vps: PublicVps } | null {
  const vps = getVpsForUser(userId, input.vpsId);
  const domain = normalizeDomain(input.domain);
  if (!vps || !domain) return null;

  const autoProvisioned: string[] = [];
  if (!vps.installedPanels.includes(input.proxyType)) {
    vps.installedPanels = [...vps.installedPanels, input.proxyType];
    autoProvisioned.push(input.proxyType === 'nginx' ? 'Nginx' : 'Caddy Server');
  }
  if (input.sslEnabled && input.proxyType === 'nginx' && !vps.installedPanels.includes('certbot')) {
    vps.installedPanels = [...vps.installedPanels, 'certbot'];
    autoProvisioned.push('Certbot SSL');
  }
  vps.status = 'online';
  vps.updatedAt = new Date().toISOString();

  const binding: DomainBinding = {
    id: randomUUID(),
    vpsId: vps.id,
    userId,
    domain,
    targetPort: input.targetPort || 3000,
    proxyType: input.proxyType,
    sslEnabled: input.sslEnabled,
    status: 'active',
    autoProvisioned,
    createdAt: new Date().toISOString(),
  };
  domainsById.set(binding.id, binding);
  recordAudit(
    userId,
    'bind_domain',
    vps.ip,
    `Bound ${domain} -> :${binding.targetPort} (${binding.proxyType}${binding.sslEnabled ? ' + SSL' : ''})`,
  );
  return { binding, vps: toPublicVps(vps) };
}

export function deleteDomainBinding(userId: string, domainId: string): boolean {
  const existing = domainsById.get(domainId);
  if (!existing || existing.userId !== userId) return false;
  domainsById.delete(domainId);
  recordAudit(userId, 'remove_domain', existing.domain, 'Removed domain proxy configuration');
  return true;
}

export function listDeploymentsForUser(userId: string, vpsId?: string): WebDeployment[] {
  const list: WebDeployment[] = [];
  for (const d of deploymentsById.values()) {
    if (d.userId === userId && (!vpsId || d.vpsId === vpsId)) {
      list.push(d);
    }
  }
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

function detectMissingDependencies(
  appType: 'frontend' | 'backend',
  framework: string,
  fileName: string,
  domain: string | undefined,
  installed: string[],
): { requiredIds: string[]; labels: Record<string, string> } {
  const fw = framework.toLowerCase();
  const fn = fileName.toLowerCase();
  const required = new Set<string>();

  if (appType === 'frontend') {
    if (fw.includes('next') || fw.includes('nuxt') || fw.includes('react') || fw.includes('vite')) {
      required.add('nodejs');
    }
    if (fw.includes('next') || fw.includes('ssr')) {
      required.add('pm2');
    }
    required.add('nginx');
  } else {
    if (fw.includes('go') || fn.endsWith('.go')) {
      required.add('golang');
    } else if (fw.includes('python') || fw.includes('fastapi') || fw.includes('django') || fn.endsWith('.py')) {
      required.add('python3');
    } else if (fw.includes('rust') || fn.endsWith('.rs')) {
      required.add('rust');
    } else if (fw.includes('php') || fw.includes('laravel') || fn.endsWith('.php')) {
      required.add('php83');
    } else if (fw.includes('docker') || fn.includes('dockerfile')) {
      required.add('docker');
    } else {
      required.add('nodejs');
      required.add('pm2');
    }
    required.add('nginx');
  }

  if (domain) {
    required.add('certbot');
  }

  const labels: Record<string, string> = {
    nodejs: 'Node.js 22 LTS',
    pm2: 'PM2 Process Manager',
    golang: 'Go 1.23 Toolchain',
    python3: 'Python 3 + pip + venv',
    rust: 'Rust Toolchain',
    php83: 'PHP 8.3 + Composer',
    docker: 'Docker & Compose',
    nginx: 'Nginx Reverse Proxy',
    certbot: 'Certbot SSL',
  };

  const missing = Array.from(required).filter((id) => !installed.includes(id));
  return { requiredIds: missing, labels };
}

export function deployWebAppToVps(
  userId: string,
  input: {
    vpsId: string;
    appName: string;
    appType: 'frontend' | 'backend';
    framework: string;
    fileName: string;
    fileSize: number;
    port: number;
    domain?: string;
  },
): { deployment: WebDeployment; vps: PublicVps; binding?: DomainBinding } | null {
  const vps = getVpsForUser(userId, input.vpsId);
  if (!vps) return null;

  const cleanDomain = input.domain ? normalizeDomain(input.domain) ?? undefined : undefined;
  const { requiredIds, labels } = detectMissingDependencies(
    input.appType,
    input.framework,
    input.fileName,
    cleanDomain,
    vps.installedPanels,
  );

  const missingDepsInstalled: string[] = [];
  const steps: string[] = [
    `Uploaded ${input.fileName} (${Math.max(1, Math.round(input.fileSize / 1024))} KB) to ${vps.name}`,
    `Detected ${input.appType} stack: ${input.framework}`,
  ];

  for (const depId of requiredIds) {
    vps.installedPanels = [...vps.installedPanels, depId];
    const label = labels[depId] || depId;
    missingDepsInstalled.push(label);
    steps.push(`Auto-installed missing dependency on VPS: ${label}`);
  }

  if (missingDepsInstalled.length === 0) {
    steps.push('All required runtime & web server dependencies already present on VPS');
  }

  steps.push(
    input.appType === 'frontend'
      ? `Built static/SSR bundle and configured Nginx on port ${input.port}`
      : `Built backend service and started daemon on port ${input.port}`,
  );

  let binding: DomainBinding | undefined;
  if (cleanDomain) {
    const res = bindDomainToVps(userId, {
      vpsId: vps.id,
      domain: cleanDomain,
      targetPort: input.port,
      proxyType: 'nginx',
      sslEnabled: true,
    });
    if (res) {
      binding = res.binding;
      steps.push(`Configured https://${cleanDomain} -> 127.0.0.1:${input.port} (SSL active)`);
    }
  }

  vps.status = 'online';
  vps.updatedAt = new Date().toISOString();

  const deployment: WebDeployment = {
    id: randomUUID(),
    vpsId: vps.id,
    userId,
    appName: input.appName.trim(),
    appType: input.appType,
    framework: input.framework,
    fileName: input.fileName,
    fileSize: input.fileSize,
    port: input.port,
    domain: cleanDomain,
    missingDepsInstalled,
    provisioningSteps: steps,
    status: 'running',
    createdAt: new Date().toISOString(),
  };

  deploymentsById.set(deployment.id, deployment);
  recordAudit(
    userId,
    'deploy_web',
    vps.ip,
    `Deployed ${deployment.appName} (${deployment.appType}/${deployment.framework})`,
  );

  return { deployment, vps: toPublicVps(vps), binding };
}

export function getPterodactylFiles(userId: string, vpsId: string): { html: string; css: string } | null {
  const vps = getVpsForUser(userId, vpsId);
  if (!vps) return null;
  return { html: vps.pterodactylHtml, css: vps.pterodactylCss };
}

export function savePterodactylFiles(
  userId: string,
  vpsId: string,
  html: string,
  css: string,
): { status: string; bytes: number } | null {
  const vps = getVpsForUser(userId, vpsId);
  if (!vps) return null;
  vps.pterodactylHtml = html;
  vps.pterodactylCss = css;
  vps.updatedAt = new Date().toISOString();
  recordAudit(userId, 'pterodactyl_save', vps.ip, `Saved Pterodactyl theme (${html.length + css.length} bytes)`);
  return { status: 'saved', bytes: html.length + css.length };
}

function recordAudit(userId: string, action: string, target: string, details: string) {
  auditLogs.unshift({
    id: randomUUID(),
    userId,
    action,
    target,
    details,
    createdAt: new Date().toISOString(),
  });
  if (auditLogs.length > 200) {
    auditLogs.length = 200;
  }
}

export function listAuditLogsForUser(userId: string): AuditEntry[] {
  return auditLogs.filter((entry) => entry.userId === userId).slice(0, 20);
}
