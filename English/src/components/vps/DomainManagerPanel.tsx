'use client';

import { FormEvent, useState } from 'react';
import type { DomainBinding, VpsNode } from '@/components/VpsManager';

type Props = {
  locale: 'en' | 'id';
  nodes: VpsNode[];
  domains: DomainBinding[];
  selectedVpsId: string;
  onSelectVps: (id: string) => void;
  busy: boolean;
  onBindDomain: (input: {
    vpsId: string;
    domain: string;
    targetPort: number;
    proxyType: 'nginx' | 'caddy';
    sslEnabled: boolean;
  }) => Promise<void>;
  onDeleteDomain: (vpsId: string, domainId: string) => Promise<void>;
};

const TEXT = {
  en: {
    title: 'Easy Domain & Auto-SSL Binding',
    subtitle: 'Enter your domain first, pick a VPS & port — Nginx/Caddy and Let’s Encrypt SSL are auto-configured if missing.',
    vpsLabel: 'Target VPS',
    domainLabel: 'Domain / Subdomain',
    domainPh: 'app.yourdomain.com',
    portLabel: 'App Port',
    proxyLabel: 'Reverse Proxy',
    sslLabel: 'Auto-provision HTTPS (Let’s Encrypt SSL)',
    bindBtn: 'Connect Domain',
    binding: 'Configuring…',
    dnsHint: 'Point DNS A record to:',
    activeDomains: 'Connected Domains',
    empty: 'No domains connected yet. Add your domain above to bind it to a VPS.',
    autoInstalled: 'Auto-installed:',
    remove: 'Remove',
    noNodes: 'Add a VPS node first to connect a domain.',
  },
  id: {
    title: 'Pasang Domain & Auto-SSL Mudah',
    subtitle: 'Tinggal masukkan domain, pilih VPS & port — sistem otomatis memasang Nginx/Caddy dan SSL Let’s Encrypt jika belum ada.',
    vpsLabel: 'Target VPS',
    domainLabel: 'Domain / Subdomain',
    domainPh: 'app.domainkamu.com',
    portLabel: 'Port Aplikasi',
    proxyLabel: 'Reverse Proxy',
    sslLabel: 'Otomatis pasang HTTPS (SSL Let’s Encrypt)',
    bindBtn: 'Pasang Domain',
    binding: 'Menghubungkan…',
    dnsHint: 'Arahkan DNS A record ke IP:',
    activeDomains: 'Domain Terpasang',
    empty: 'Belum ada domain yang terpasang. Masukkan domain di atas untuk menghubungkan ke VPS.',
    autoInstalled: 'Otomatis dipasang:',
    remove: 'Hapus',
    noNodes: 'Tambahkan VPS terlebih dahulu untuk memasang domain.',
  },
};

export default function DomainManagerPanel({
  locale,
  nodes,
  domains,
  selectedVpsId,
  onSelectVps,
  busy,
  onBindDomain,
  onDeleteDomain,
}: Props) {
  const t = TEXT[locale];
  const [domain, setDomain] = useState('');
  const [targetPort, setTargetPort] = useState('3000');
  const [proxyType, setProxyType] = useState<'nginx' | 'caddy'>('nginx');
  const [sslEnabled, setSslEnabled] = useState(true);

  const selectedNode = nodes.find((n) => n.id === selectedVpsId);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedVpsId || !domain.trim()) return;
    await onBindDomain({
      vpsId: selectedVpsId,
      domain: domain.trim(),
      targetPort: Number(targetPort) || 3000,
      proxyType,
      sslEnabled,
    });
    setDomain('');
  }

  return (
    <div className="grid gap-5">
      <section className="glass rounded-2xl p-5">
        <div className="mb-4">
          <h3 className="text-base font-semibold text-slate-100">{t.title}</h3>
          <p className="mt-1 text-xs text-slate-400">{t.subtitle}</p>
        </div>

        {nodes.length === 0 ? (
          <p className="text-xs text-slate-400">{t.noNodes}</p>
        ) : (
          <form onSubmit={handleSubmit} className="grid gap-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <label className="grid gap-1 text-xs text-slate-300">
                {t.vpsLabel}
                <select
                  value={selectedVpsId}
                  onChange={(e) => onSelectVps(e.target.value)}
                  className="h-10 rounded-lg border border-sky-200/15 bg-[#040d15]/80 px-3 text-xs text-slate-100 outline-none focus:border-sky-400"
                >
                  {nodes.map((node) => (
                    <option key={node.id} value={node.id}>
                      {node.name} ({node.ip})
                    </option>
                  ))}
                </select>
              </label>

              <label className="grid gap-1 text-xs text-slate-300 lg:col-span-2">
                {t.domainLabel}
                <input
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  required
                  placeholder={t.domainPh}
                  className="h-10 rounded-lg border border-sky-200/15 bg-[#040d15]/70 px-3 text-sm text-slate-100 outline-none focus:border-sky-400"
                />
              </label>

              <div className="grid grid-cols-2 gap-2">
                <label className="grid gap-1 text-xs text-slate-300">
                  {t.portLabel}
                  <input
                    type="number"
                    min={1}
                    max={65535}
                    value={targetPort}
                    onChange={(e) => setTargetPort(e.target.value)}
                    className="h-10 rounded-lg border border-sky-200/15 bg-[#040d15]/70 px-3 font-mono text-xs text-slate-100 outline-none focus:border-sky-400"
                  />
                </label>
                <label className="grid gap-1 text-xs text-slate-300">
                  {t.proxyLabel}
                  <select
                    value={proxyType}
                    onChange={(e) => setProxyType(e.target.value as 'nginx' | 'caddy')}
                    className="h-10 rounded-lg border border-sky-200/15 bg-[#040d15]/80 px-2.5 text-xs text-slate-100 outline-none focus:border-sky-400"
                  >
                    <option value="nginx">Nginx</option>
                    <option value="caddy">Caddy</option>
                  </select>
                </label>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={sslEnabled}
                  onChange={(e) => setSslEnabled(e.target.checked)}
                  className="h-4 w-4 rounded border-sky-200/30 bg-[#040d15]"
                />
                <span>{t.sslLabel}</span>
              </label>

              <div className="flex flex-wrap items-center gap-3">
                {selectedNode && (
                  <span className="rounded-lg border border-sky-200/10 bg-[#040d15]/60 px-3 py-1.5 text-[11px] text-slate-300">
                    {t.dnsHint} <code className="font-mono text-sky-300">{selectedNode.ip}</code>
                  </span>
                )}
                <button type="submit" disabled={busy} className="button blue-button small">
                  {busy ? t.binding : t.bindBtn}
                </button>
              </div>
            </div>
          </form>
        )}
      </section>

      <section className="glass rounded-2xl p-5">
        <h3 className="mb-3 text-base font-semibold text-slate-100">{t.activeDomains}</h3>
        {domains.length === 0 ? (
          <p className="text-xs text-slate-400">{t.empty}</p>
        ) : (
          <div className="grid gap-2.5">
            {domains.map((d) => {
              const vps = nodes.find((n) => n.id === d.vpsId);
              return (
                <div
                  key={d.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-200/15 bg-[#040d15]/55 px-4 py-3 text-xs"
                >
                  <div className="grid gap-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-sky-200">
                        {d.sslEnabled ? 'https://' : 'http://'}
                        {d.domain}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">
                        → {vps?.name || 'VPS'} (:{d.targetPort} · {d.proxyType})
                      </span>
                      <span className="service-state">SSL {d.sslEnabled ? 'HTTPS' : 'HTTP'}</span>
                    </div>
                    {d.autoProvisioned.length > 0 && (
                      <span className="text-[11px] text-emerald-300">
                        {t.autoInstalled} {d.autoProvisioned.join(', ')}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onDeleteDomain(d.vpsId, d.id)}
                    className="rounded-lg border border-rose-400/25 bg-rose-500/10 px-3 py-1 text-[11px] text-rose-200 hover:bg-rose-500/20"
                  >
                    {t.remove}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
