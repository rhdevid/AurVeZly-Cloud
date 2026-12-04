'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import InstallCatalogPanel from '@/components/vps/InstallCatalogPanel';
import DomainManagerPanel from '@/components/vps/DomainManagerPanel';
import WebDeployPanel from '@/components/vps/WebDeployPanel';

export type VpsOs = 'ubuntu' | 'debian' | 'centos' | 'alpine';
export type VpsPanel = string;
export type VpsStatus = 'online' | 'offline' | 'reboot';

export interface VpsNode {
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

export interface InstallPanel {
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

export interface AuditLog {
  id: string;
  action: string;
  target: string;
  details: string;
  createdAt: string;
}

type ActiveModal =
  | { type: 'add' }
  | { type: 'edit'; node: VpsNode }
  | { type: 'terminal'; node: VpsNode }
  | { type: 'pterodactyl'; node: VpsNode }
  | null;

type VpsSubTab = 'nodes' | 'install' | 'domains' | 'deploy';

const COPY = {
  en: {
    tabNodes: 'VPS Servers',
    tabInstall: 'Search & Install',
    tabDomains: 'Domains & SSL',
    tabDeploy: 'Upload & Deploy Web',
    totalVps: 'Total VPS',
    online: 'Online',
    domainsCount: 'Domains',
    appsCount: 'Web Apps',
    vpsList: 'Managed VPS Servers',
    addVps: '+ Add VPS',
    noNodes: 'No VPS nodes yet. Add your first server to start managing SSH and panels.',
    colName: 'Name',
    colIp: 'IP Address',
    colPort: 'SSH Port',
    colOs: 'OS',
    colInstalled: 'Installed Stack',
    colStatus: 'Status',
    colActions: 'Actions',
    statusOnline: 'Online',
    statusOffline: 'Offline',
    statusReboot: 'Needs reboot',
    actTerminal: 'SSH / Cmd',
    actEdit: 'Edit',
    actPterodactyl: 'Pterodactyl',
    actDelete: 'Delete',
    auditTitle: 'Recent Activity',
    noAudit: 'No VPS operations recorded in this session yet.',
    addTitle: 'Add New VPS',
    editTitle: 'Edit VPS Configuration',
    fieldName: 'VPS Name',
    fieldIp: 'IP Address',
    fieldPort: 'SSH Port',
    fieldUser: 'Username',
    fieldPass: 'SSH Password',
    fieldPassHint: 'Leave blank to keep existing encrypted password',
    fieldOs: 'Operating System',
    fieldPanel: 'Initial Panel',
    panelNone: 'None',
    save: 'Save VPS',
    cancel: 'Cancel',
    terminalTitle: 'SSH Command Console',
    terminalPlaceholder: 'e.g. uname -a, uptime, df -h, free -m',
    runCommand: 'Execute',
    running: 'Running…',
    pteroTitle: 'Pterodactyl Panel Editor',
    pteroHtml: 'Custom HTML',
    pteroCss: 'Custom CSS',
    pteroSave: 'Save Theme',
  },
  id: {
    tabNodes: 'Server VPS',
    tabInstall: 'Cari & Install',
    tabDomains: 'Domain & SSL',
    tabDeploy: 'Upload & Deploy Web',
    totalVps: 'Total VPS',
    online: 'Online',
    domainsCount: 'Domain',
    appsCount: 'Web App',
    vpsList: 'Daftar VPS Terkelola',
    addVps: '+ Tambah VPS',
    noNodes: 'Belum ada VPS. Tambahkan server pertama untuk mulai mengelola SSH dan panel.',
    colName: 'Nama',
    colIp: 'IP Address',
    colPort: 'Port SSH',
    colOs: 'OS',
    colInstalled: 'Stack Terpasang',
    colStatus: 'Status',
    colActions: 'Aksi',
    statusOnline: 'Online',
    statusOffline: 'Offline',
    statusReboot: 'Perlu reboot',
    actTerminal: 'SSH / Cmd',
    actEdit: 'Edit',
    actPterodactyl: 'Pterodactyl',
    actDelete: 'Hapus',
    auditTitle: 'Aktivitas Terbaru',
    noAudit: 'Belum ada operasi VPS yang tercatat di sesi ini.',
    addTitle: 'Tambah VPS Baru',
    editTitle: 'Edit Konfigurasi VPS',
    fieldName: 'Nama VPS',
    fieldIp: 'IP Address',
    fieldPort: 'SSH Port',
    fieldUser: 'Username',
    fieldPass: 'Password SSH',
    fieldPassHint: 'Kosongkan untuk mempertahankan password terenkripsi saat ini',
    fieldOs: 'Sistem Operasi',
    fieldPanel: 'Panel Awal',
    panelNone: 'Tidak Ada',
    save: 'Simpan VPS',
    cancel: 'Batal',
    terminalTitle: 'Konsol Perintah SSH',
    terminalPlaceholder: 'mis. uname -a, uptime, df -h, free -m',
    runCommand: 'Jalankan',
    running: 'Menjalankan…',
    pteroTitle: 'Editor Panel Pterodactyl',
    pteroHtml: 'HTML Kustom',
    pteroCss: 'CSS Kustom',
    pteroSave: 'Simpan Tampilan',
  },
};

export default function VpsManager({
  locale = 'en',
  apiBase,
  onNotify,
  onItemsChange,
}: {
  locale?: 'en' | 'id';
  apiBase?: string;
  onNotify?: (message: string) => void;
  onItemsChange?: (items: VpsNode[]) => void;
}) {
  const t = COPY[locale];
  const base = (apiBase || process.env.NEXT_PUBLIC_AUTH_API_URL || '/api/v1').replace(/\/$/, '');

  const [subTab, setSubTab] = useState<VpsSubTab>('nodes');
  const [nodes, setNodes] = useState<VpsNode[]>([]);
  const [panels, setPanels] = useState<InstallPanel[]>([]);
  const [domains, setDomains] = useState<DomainBinding[]>([]);
  const [deployments, setDeployments] = useState<WebDeployment[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [selectedVpsId, setSelectedVpsId] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<ActiveModal>(null);
  const [busy, setBusy] = useState(false);

  const [formName, setFormName] = useState('');
  const [formIp, setFormIp] = useState('');
  const [formPort, setFormPort] = useState('22');
  const [formUsername, setFormUsername] = useState('root');
  const [formPassword, setFormPassword] = useState('');
  const [formOs, setFormOs] = useState<VpsOs>('ubuntu');
  const [formPanel, setFormPanel] = useState<VpsPanel>('none');

  const [commandInput, setCommandInput] = useState('uname -a');
  const [commandOutput, setCommandOutput] = useState('');
  const [pteroHtml, setPteroHtml] = useState('');
  const [pteroCss, setPteroCss] = useState('');

  const notify = useCallback(
    (msg: string) => {
      if (onNotify) onNotify(msg);
    },
    [onNotify],
  );

  const loadData = useCallback(async () => {
    try {
      const [vpsRes, installRes] = await Promise.all([
        fetch(`${base}/vps/`, { credentials: 'include', cache: 'no-store' }),
        fetch(`${base}/install/`, { credentials: 'include', cache: 'no-store' }),
      ]);
      if (vpsRes.ok) {
        const vpsData = (await vpsRes.json()) as {
          items?: VpsNode[];
          auditLogs?: AuditLog[];
          domains?: DomainBinding[];
          deployments?: WebDeployment[];
        };
        const items = vpsData.items ?? [];
        setNodes(items);
        setAuditLogs(vpsData.auditLogs ?? []);
        setDomains(vpsData.domains ?? []);
        setDeployments(vpsData.deployments ?? []);
        onItemsChange?.(items);
        setSelectedVpsId((prev) => (prev && items.some((n) => n.id === prev) ? prev : items[0]?.id ?? ''));
      }
      if (installRes.ok) {
        const installData = (await installRes.json()) as { panels?: InstallPanel[] };
        setPanels(installData.panels ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, [base, onItemsChange]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function openAddModal() {
    setFormName('');
    setFormIp('');
    setFormPort('22');
    setFormUsername('root');
    setFormPassword('');
    setFormOs('ubuntu');
    setFormPanel('none');
    setModal({ type: 'add' });
  }

  function openEditModal(node: VpsNode) {
    setFormName(node.name);
    setFormIp(node.ip);
    setFormPort(String(node.sshPort));
    setFormUsername(node.username);
    setFormPassword('');
    setFormOs(node.os);
    setFormPanel(node.panel);
    setModal({ type: 'edit', node });
  }

  function openTerminalModal(node: VpsNode) {
    setCommandInput('uname -a');
    setCommandOutput(`Connected to ${node.username}@${node.ip}:${node.sshPort} (${node.name})`);
    setModal({ type: 'terminal', node });
  }

  async function openPterodactylModal(node: VpsNode) {
    setPteroHtml('');
    setPteroCss('');
    setModal({ type: 'pterodactyl', node });
    const res = await fetch(`${base}/pterodactyl/${node.id}/`, { credentials: 'include', cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as { html?: string; css?: string };
      setPteroHtml(data.html ?? '');
      setPteroCss(data.css ?? '');
    }
  }

  async function submitVpsForm(event: FormEvent) {
    event.preventDefault();
    if (!modal || (modal.type !== 'add' && modal.type !== 'edit')) return;
    setBusy(true);
    try {
      const url = modal.type === 'add' ? `${base}/vps/` : `${base}/vps/${modal.node.id}/`;
      const method = modal.type === 'add' ? 'POST' : 'PATCH';
      const res = await fetch(url, {
        method,
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formName,
          ip: formIp,
          sshPort: Number(formPort) || 22,
          username: formUsername,
          password: formPassword || undefined,
          os: formOs,
          panel: formPanel,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        notify(data.error || 'Operation failed.');
        return;
      }
      setModal(null);
      await loadData();
      notify(modal.type === 'add' ? 'VPS added.' : 'VPS updated.');
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(node: VpsNode) {
    setBusy(true);
    try {
      const res = await fetch(`${base}/vps/${node.id}/`, { method: 'DELETE', credentials: 'include' });
      if (res.ok) {
        await loadData();
        notify(`Removed ${node.name}.`);
      }
    } finally {
      setBusy(false);
    }
  }

  async function runSshCommand(event: FormEvent) {
    event.preventDefault();
    if (modal?.type !== 'terminal' || !commandInput.trim()) return;
    setBusy(true);
    try {
      const res = await fetch(`${base}/vps/${modal.node.id}/command/`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: commandInput }),
      });
      const data = (await res.json().catch(() => ({}))) as { output?: string; error?: string };
      setCommandOutput((prev) => `${prev}\n\n$ ${commandInput}\n${data.output || data.error || ''}`);
      await loadData();
    } finally {
      setBusy(false);
    }
  }

  async function handleInstallPreset(panel: InstallPanel) {
    if (!selectedVpsId) return;
    setBusy(true);
    try {
      const res = await fetch(`${base}/install/`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vpsId: selectedVpsId, panelId: panel.id }),
      });
      const data = (await res.json().catch(() => ({}))) as { status?: string; error?: string };
      notify(data.status || data.error || 'Installation complete.');
      await loadData();
    } finally {
      setBusy(false);
    }
  }

  async function handleInstallCustom(customName: string) {
    if (!selectedVpsId) return;
    setBusy(true);
    try {
      const res = await fetch(`${base}/install/`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vpsId: selectedVpsId, customName }),
      });
      const data = (await res.json().catch(() => ({}))) as { status?: string; error?: string };
      notify(data.status || data.error || 'Custom package installed.');
      await loadData();
    } finally {
      setBusy(false);
    }
  }

  async function handleBindDomain(input: {
    vpsId: string;
    domain: string;
    targetPort: number;
    proxyType: 'nginx' | 'caddy';
    sslEnabled: boolean;
  }) {
    setBusy(true);
    try {
      const res = await fetch(`${base}/vps/${input.vpsId}/domains/`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data = (await res.json().catch(() => ({}))) as {
        binding?: DomainBinding;
        error?: string;
      };
      if (!res.ok) {
        notify(data.error || 'Failed to bind domain.');
        return;
      }
      await loadData();
      notify(`Domain ${data.binding?.domain ?? input.domain} configured!`);
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteDomain(vpsId: string, domainId: string) {
    setBusy(true);
    try {
      const res = await fetch(`${base}/vps/${vpsId}/domains/?domainId=${encodeURIComponent(domainId)}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (res.ok) {
        await loadData();
        notify('Domain removed.');
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleDeployWeb(formData: FormData, vpsId: string) {
    setBusy(true);
    try {
      const res = await fetch(`${base}/vps/${vpsId}/deploy/`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      const data = (await res.json().catch(() => ({}))) as {
        deployment?: WebDeployment;
        error?: string;
      };
      if (!res.ok) {
        notify(data.error || 'Deployment failed.');
        return;
      }
      await loadData();
      notify(`Deployed ${data.deployment?.appName ?? 'app'} with auto-provisioned stack!`);
    } finally {
      setBusy(false);
    }
  }

  async function submitPterodactyl(event: FormEvent) {
    event.preventDefault();
    if (modal?.type !== 'pterodactyl') return;
    setBusy(true);
    try {
      const res = await fetch(`${base}/pterodactyl/${modal.node.id}/`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ html: pteroHtml, css: pteroCss }),
      });
      if (res.ok) {
        setModal(null);
        await loadData();
        notify('Pterodactyl theme saved.');
      }
    } finally {
      setBusy(false);
    }
  }

  const onlineCount = nodes.filter((n) => n.status === 'online').length;
  const subTabs: Array<[VpsSubTab, string]> = [
    ['nodes', t.tabNodes],
    ['install', t.tabInstall],
    ['domains', t.tabDomains],
    ['deploy', t.tabDeploy],
  ];

  return (
    <div className="grid gap-5">
      {/* Top KPI Cards */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <article className="glass rounded-2xl p-4">
          <span className="text-[11px] uppercase tracking-wider text-slate-400">{t.totalVps}</span>
          <div className="mt-1 text-2xl font-semibold text-slate-100">{nodes.length}</div>
        </article>
        <article className="glass rounded-2xl p-4">
          <span className="text-[11px] uppercase tracking-wider text-slate-400">{t.online}</span>
          <div className="mt-1 text-2xl font-semibold text-emerald-300">{onlineCount}</div>
        </article>
        <article className="glass rounded-2xl p-4">
          <span className="text-[11px] uppercase tracking-wider text-slate-400">{t.domainsCount}</span>
          <div className="mt-1 text-2xl font-semibold text-sky-300">{domains.length}</div>
        </article>
        <article className="glass rounded-2xl p-4">
          <span className="text-[11px] uppercase tracking-wider text-slate-400">{t.appsCount}</span>
          <div className="mt-1 text-2xl font-semibold text-indigo-300">{deployments.length}</div>
        </article>
      </section>

      {/* Sub-navigation Tabs */}
      <div className="tabs glass" role="tablist">
        {subTabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={subTab === id}
            className={subTab === id ? 'active' : ''}
            onClick={() => setSubTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {subTab === 'nodes' && (
        <>
          <section className="glass rounded-2xl p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-base font-semibold text-slate-100">{t.vpsList}</h3>
              <button type="button" className="button blue-button small" onClick={openAddModal}>
                {t.addVps}
              </button>
            </div>

            {loading ? (
              <p className="py-6 text-sm text-slate-400">Loading…</p>
            ) : nodes.length === 0 ? (
              <p className="py-6 text-sm text-slate-400">{t.noNodes}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-sky-200/10 text-[11px] uppercase tracking-wider text-slate-400">
                      <th className="py-2.5 pr-4 font-medium">{t.colName}</th>
                      <th className="py-2.5 pr-4 font-medium">{t.colIp}</th>
                      <th className="py-2.5 pr-4 font-medium">{t.colPort}</th>
                      <th className="py-2.5 pr-4 font-medium">{t.colOs}</th>
                      <th className="py-2.5 pr-4 font-medium">{t.colInstalled}</th>
                      <th className="py-2.5 pr-4 font-medium">{t.colStatus}</th>
                      <th className="py-2.5 text-right font-medium">{t.colActions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sky-200/10">
                    {nodes.map((node) => (
                      <tr key={node.id} className="hover:bg-white/[0.03]">
                        <td className="py-3 pr-4 font-semibold text-slate-100">{node.name}</td>
                        <td className="py-3 pr-4 font-mono text-sky-200">{node.ip}</td>
                        <td className="py-3 pr-4 font-mono text-slate-300">{node.sshPort}</td>
                        <td className="py-3 pr-4 capitalize text-slate-300">{node.os}</td>
                        <td className="py-3 pr-4">
                          <div className="flex flex-wrap gap-1">
                            {(node.installedPanels.length > 0 ? node.installedPanels : [node.panel]).map((pkg) => (
                              <span
                                key={pkg}
                                className="rounded border border-sky-200/15 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-sky-200"
                              >
                                {pkg}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-3 pr-4">
                          <span className={`service-state ${node.status === 'online' ? '' : 'paused'}`}>
                            {node.status === 'online'
                              ? t.statusOnline
                              : node.status === 'reboot'
                                ? t.statusReboot
                                : t.statusOffline}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <div className="inline-flex flex-wrap justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openTerminalModal(node)}
                              className="rounded-lg border border-sky-200/15 bg-white/5 px-2.5 py-1 text-[11px] text-sky-200 hover:bg-white/10"
                            >
                              {t.actTerminal}
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(node)}
                              className="rounded-lg border border-sky-200/15 bg-white/5 px-2.5 py-1 text-[11px] text-slate-200 hover:bg-white/10"
                            >
                              {t.actEdit}
                            </button>
                            <button
                              type="button"
                              onClick={() => openPterodactylModal(node)}
                              className="rounded-lg border border-sky-200/15 bg-white/5 px-2.5 py-1 text-[11px] text-slate-200 hover:bg-white/10"
                            >
                              {t.actPterodactyl}
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleDelete(node)}
                              className="rounded-lg border border-rose-400/25 bg-rose-500/10 px-2.5 py-1 text-[11px] text-rose-200 hover:bg-rose-500/20"
                            >
                              {t.actDelete}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="glass rounded-2xl p-5">
            <h3 className="mb-3 text-base font-semibold text-slate-100">{t.auditTitle}</h3>
            {auditLogs.length === 0 ? (
              <p className="text-xs text-slate-400">{t.noAudit}</p>
            ) : (
              <ul className="divide-y divide-sky-200/10 text-xs">
                {auditLogs.slice(0, 6).map((entry) => (
                  <li key={entry.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] text-sky-300">
                        {entry.action}
                      </span>
                      <span className="font-mono text-slate-300">{entry.target}</span>
                      <span className="text-slate-400">{entry.details}</span>
                    </div>
                    <span className="font-mono text-[10px] text-slate-500">
                      {new Date(entry.createdAt).toLocaleTimeString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      {subTab === 'install' && (
        <InstallCatalogPanel
          locale={locale}
          nodes={nodes}
          panels={panels}
          selectedVpsId={selectedVpsId}
          onSelectVps={setSelectedVpsId}
          busy={busy}
          onInstallPreset={handleInstallPreset}
          onInstallCustom={handleInstallCustom}
        />
      )}

      {subTab === 'domains' && (
        <DomainManagerPanel
          locale={locale}
          nodes={nodes}
          domains={domains}
          selectedVpsId={selectedVpsId}
          onSelectVps={setSelectedVpsId}
          busy={busy}
          onBindDomain={handleBindDomain}
          onDeleteDomain={handleDeleteDomain}
        />
      )}

      {subTab === 'deploy' && (
        <WebDeployPanel
          locale={locale}
          nodes={nodes}
          deployments={deployments}
          selectedVpsId={selectedVpsId}
          onSelectVps={setSelectedVpsId}
          busy={busy}
          onDeployWeb={handleDeployWeb}
        />
      )}

      {/* Add / Edit VPS Modal */}
      {(modal?.type === 'add' || modal?.type === 'edit') && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModal(null);
          }}
        >
          <section className="glass order-modal max-w-lg" role="dialog" aria-modal="true">
            <button type="button" className="modal-close" onClick={() => setModal(null)} aria-label={t.cancel}>
              ×
            </button>
            <h2 className="mb-4">{modal.type === 'add' ? t.addTitle : t.editTitle}</h2>
            <form onSubmit={submitVpsForm} className="grid gap-3">
              <label className="grid gap-1 text-xs text-slate-300">
                {t.fieldName}
                <input
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  required
                  placeholder="VPS-Web-01"
                  className="h-10 rounded-lg border border-sky-200/15 bg-[#040d15]/60 px-3 text-sm text-slate-100 outline-none focus:border-sky-400"
                />
              </label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label className="grid gap-1 text-xs text-slate-300 sm:col-span-2">
                  {t.fieldIp}
                  <input
                    value={formIp}
                    onChange={(e) => setFormIp(e.target.value)}
                    required
                    placeholder="103.24.11.8"
                    className="h-10 rounded-lg border border-sky-200/15 bg-[#040d15]/60 px-3 font-mono text-sm text-slate-100 outline-none focus:border-sky-400"
                  />
                </label>
                <label className="grid gap-1 text-xs text-slate-300">
                  {t.fieldPort}
                  <input
                    type="number"
                    min={1}
                    max={65535}
                    value={formPort}
                    onChange={(e) => setFormPort(e.target.value)}
                    required
                    className="h-10 rounded-lg border border-sky-200/15 bg-[#040d15]/60 px-3 font-mono text-sm text-slate-100 outline-none focus:border-sky-400"
                  />
                </label>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="grid gap-1 text-xs text-slate-300">
                  {t.fieldUser}
                  <input
                    value={formUsername}
                    onChange={(e) => setFormUsername(e.target.value)}
                    required
                    className="h-10 rounded-lg border border-sky-200/15 bg-[#040d15]/60 px-3 text-sm text-slate-100 outline-none focus:border-sky-400"
                  />
                </label>
                <label className="grid gap-1 text-xs text-slate-300">
                  {t.fieldPass}
                  <input
                    type="password"
                    value={formPassword}
                    onChange={(e) => setFormPassword(e.target.value)}
                    required={modal.type === 'add'}
                    placeholder={modal.type === 'edit' ? t.fieldPassHint : '••••••••'}
                    className="h-10 rounded-lg border border-sky-200/15 bg-[#040d15]/60 px-3 text-sm text-slate-100 outline-none focus:border-sky-400"
                  />
                </label>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="grid gap-1 text-xs text-slate-300">
                  {t.fieldOs}
                  <select
                    value={formOs}
                    onChange={(e) => setFormOs(e.target.value as VpsOs)}
                    className="h-10 rounded-lg border border-sky-200/15 bg-[#040d15]/80 px-3 text-sm text-slate-100 outline-none focus:border-sky-400"
                  >
                    <option value="ubuntu">Ubuntu</option>
                    <option value="debian">Debian</option>
                    <option value="centos">CentOS</option>
                    <option value="alpine">Alpine</option>
                  </select>
                </label>
                <label className="grid gap-1 text-xs text-slate-300">
                  {t.fieldPanel}
                  <select
                    value={formPanel}
                    onChange={(e) => setFormPanel(e.target.value)}
                    className="h-10 rounded-lg border border-sky-200/15 bg-[#040d15]/80 px-3 text-sm text-slate-100 outline-none focus:border-sky-400"
                  >
                    <option value="none">{t.panelNone}</option>
                    <option value="aapanel">aaPanel</option>
                    <option value="pterodactyl">Pterodactyl</option>
                    <option value="nodejs">Node.js</option>
                    <option value="docker">Docker</option>
                    <option value="nginx">Nginx</option>
                  </select>
                </label>
              </div>
              <div className="mt-2 flex justify-end gap-2">
                <button type="button" className="button glass-button small" onClick={() => setModal(null)}>
                  {t.cancel}
                </button>
                <button type="submit" className="button blue-button small" disabled={busy}>
                  {t.save}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* SSH Command Console Modal */}
      {modal?.type === 'terminal' && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModal(null);
          }}
        >
          <section className="glass order-modal w-full max-w-2xl" role="dialog" aria-modal="true">
            <button type="button" className="modal-close" onClick={() => setModal(null)} aria-label={t.cancel}>
              ×
            </button>
            <h2 className="mb-1">{t.terminalTitle}</h2>
            <p className="mb-3 font-mono text-xs text-sky-300">
              {modal.node.username}@{modal.node.ip}:{modal.node.sshPort} · {modal.node.name}
            </p>
            <pre className="mb-3 max-h-60 overflow-auto rounded-xl border border-sky-200/15 bg-[#030910] p-3 font-mono text-xs text-emerald-200 whitespace-pre-wrap">
              {commandOutput}
            </pre>
            <form onSubmit={runSshCommand} className="flex gap-2">
              <input
                value={commandInput}
                onChange={(e) => setCommandInput(e.target.value)}
                placeholder={t.terminalPlaceholder}
                className="h-10 flex-1 rounded-lg border border-sky-200/15 bg-[#040d15]/60 px-3 font-mono text-xs text-slate-100 outline-none focus:border-sky-400"
              />
              <button type="submit" className="button blue-button small" disabled={busy}>
                {busy ? t.running : t.runCommand}
              </button>
            </form>
          </section>
        </div>
      )}

      {/* Pterodactyl Editor Modal */}
      {modal?.type === 'pterodactyl' && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModal(null);
          }}
        >
          <section className="glass order-modal w-full max-w-2xl" role="dialog" aria-modal="true">
            <button type="button" className="modal-close" onClick={() => setModal(null)} aria-label={t.cancel}>
              ×
            </button>
            <h2 className="mb-1">{t.pteroTitle}</h2>
            <p className="mb-3 font-mono text-xs text-sky-300">
              {modal.node.name} ({modal.node.ip})
            </p>
            <form onSubmit={submitPterodactyl} className="grid gap-3">
              <label className="grid gap-1 text-xs text-slate-300">
                {t.pteroHtml}
                <textarea
                  rows={5}
                  value={pteroHtml}
                  onChange={(e) => setPteroHtml(e.target.value)}
                  className="rounded-lg border border-sky-200/15 bg-[#040d15]/70 p-3 font-mono text-xs text-slate-100 outline-none focus:border-sky-400"
                />
              </label>
              <label className="grid gap-1 text-xs text-slate-300">
                {t.pteroCss}
                <textarea
                  rows={5}
                  value={pteroCss}
                  onChange={(e) => setPteroCss(e.target.value)}
                  className="rounded-lg border border-sky-200/15 bg-[#040d15]/70 p-3 font-mono text-xs text-slate-100 outline-none focus:border-sky-400"
                />
              </label>
              <div className="flex justify-end gap-2">
                <button type="button" className="button glass-button small" onClick={() => setModal(null)}>
                  {t.cancel}
                </button>
                <button type="submit" className="button blue-button small" disabled={busy}>
                  {t.pteroSave}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
