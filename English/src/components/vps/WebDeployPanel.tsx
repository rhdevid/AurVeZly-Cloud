'use client';

import { FormEvent, useState } from 'react';
import type { VpsNode, WebDeployment } from '@/components/VpsManager';

type Props = {
  locale: 'en' | 'id';
  nodes: VpsNode[];
  deployments: WebDeployment[];
  selectedVpsId: string;
  onSelectVps: (id: string) => void;
  busy: boolean;
  onDeployWeb: (formData: FormData, vpsId: string) => Promise<void>;
};

const FRONTEND_STACKS = ['Next.js', 'React / Vite', 'Static HTML', 'Nuxt / Vue'];
const BACKEND_STACKS = ['Node.js / Express / Hono', 'Go (Golang)', 'Python / FastAPI', 'Rust / Axum', 'PHP / Laravel', 'Docker Compose'];

const TEXT = {
  en: {
    title: 'Upload & Auto-Deploy Web App (Frontend / Backend)',
    subtitle: 'Upload your frontend or backend bundle. Missing runtimes, process managers, Nginx, and SSL are automatically prepared on the VPS.',
    vpsLabel: 'Target VPS',
    typeLabel: 'Application Layer',
    frontend: 'Frontend Web',
    backend: 'Backend Web / API',
    frameworkLabel: 'Framework / Runtime',
    appNameLabel: 'App Name',
    appNamePh: 'my-web-app',
    portLabel: 'App Port',
    domainLabel: 'Bind Domain (Optional)',
    domainPh: 'web.yourdomain.com',
    uploadLabel: 'Upload Project Archive or Entry File (.zip, .tar.gz, .html, .js, .go, .py)',
    dropHint: 'Choose file or drag & drop archive here',
    selectedFile: 'Selected:',
    deployBtn: 'Upload & Auto-Provision VPS',
    deploying: 'Provisioning & Deploying…',
    deploymentsTitle: 'Deployed Web Applications',
    empty: 'No web apps deployed yet. Upload a frontend or backend bundle above.',
    depsReady: 'Dependencies already installed on VPS',
    autoInstalled: 'Auto-installed missing dependencies:',
    noNodes: 'Add a VPS node first to deploy web apps.',
  },
  id: {
    title: 'Upload & Deploy Web (Frontend / Backend)',
    subtitle: 'Upload file frontend atau backend kamu. Runtime, PM2, Nginx, dan SSL yang belum ada di VPS akan otomatis disiapkan oleh sistem.',
    vpsLabel: 'Target VPS',
    typeLabel: 'Jenis Aplikasi',
    frontend: 'Frontend Web',
    backend: 'Backend Web / API',
    frameworkLabel: 'Framework / Runtime',
    appNameLabel: 'Nama Aplikasi',
    appNamePh: 'web-saya',
    portLabel: 'Port Aplikasi',
    domainLabel: 'Pasang Domain (Opsional)',
    domainPh: 'web.domainkamu.com',
    uploadLabel: 'Upload Arsip Proyek atau File Utama (.zip, .tar.gz, .html, .js, .go, .py)',
    dropHint: 'Pilih file proyek atau arsip dari perangkat',
    selectedFile: 'File terpilih:',
    deployBtn: 'Upload & Siapkan Dependensi VPS',
    deploying: 'Menyiapkan VPS & Deploy…',
    deploymentsTitle: 'Aplikasi Web Terpasang',
    empty: 'Belum ada aplikasi web yang di-deploy. Upload frontend atau backend di atas.',
    depsReady: 'Semua dependensi sudah tersedia di VPS',
    autoInstalled: 'Otomatis menginstal dependensi yang kurang:',
    noNodes: 'Tambahkan VPS terlebih dahulu untuk deploy aplikasi web.',
  },
};

export default function WebDeployPanel({
  locale,
  nodes,
  deployments,
  selectedVpsId,
  onSelectVps,
  busy,
  onDeployWeb,
}: Props) {
  const t = TEXT[locale];
  const [appType, setAppType] = useState<'frontend' | 'backend'>('frontend');
  const [framework, setFramework] = useState(FRONTEND_STACKS[0]);
  const [appName, setAppName] = useState('');
  const [port, setPort] = useState('3000');
  const [domain, setDomain] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const stackOptions = appType === 'frontend' ? FRONTEND_STACKS : BACKEND_STACKS;

  function switchType(next: 'frontend' | 'backend') {
    setAppType(next);
    setFramework(next === 'frontend' ? FRONTEND_STACKS[0] : BACKEND_STACKS[0]);
    setPort(next === 'frontend' ? '3000' : '8080');
  }

  function handleFileChange(nextFile: File | null) {
    setFile(nextFile);
    if (nextFile && !appName) {
      setAppName(nextFile.name.replace(/\.(zip|tar\.gz|tgz|html|js|ts|py|go|rs|php)$/i, ''));
    }
    if (nextFile) {
      const lower = nextFile.name.toLowerCase();
      if (lower.endsWith('.go')) {
        switchType('backend');
        setFramework('Go (Golang)');
      } else if (lower.endsWith('.py')) {
        switchType('backend');
        setFramework('Python / FastAPI');
      } else if (lower.endsWith('.php')) {
        switchType('backend');
        setFramework('PHP / Laravel');
      } else if (lower.endsWith('.html')) {
        switchType('frontend');
        setFramework('Static HTML');
      }
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedVpsId) return;
    const formData = new FormData();
    formData.append('appName', appName.trim() || file?.name || 'web-app');
    formData.append('appType', appType);
    formData.append('framework', framework);
    formData.append('port', port || '3000');
    if (domain.trim()) formData.append('domain', domain.trim());
    if (file) {
      formData.append('file', file);
    } else {
      formData.append('fileName', `${appName.trim() || 'web-app'}.zip`);
    }
    await onDeployWeb(formData, selectedVpsId);
    setAppName('');
    setDomain('');
    setFile(null);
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
          <form onSubmit={handleSubmit} className="grid gap-4">
            {/* Frontend / Backend selector */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="grid gap-1 text-xs text-slate-300">
                <span>{t.typeLabel}</span>
                <div className="grid grid-cols-2 gap-2 rounded-xl border border-sky-200/10 bg-[#040d15]/60 p-1">
                  <button
                    type="button"
                    onClick={() => switchType('frontend')}
                    className={`rounded-lg py-2 text-xs font-medium transition ${
                      appType === 'frontend' ? 'bg-sky-500/25 text-sky-100' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {t.frontend}
                  </button>
                  <button
                    type="button"
                    onClick={() => switchType('backend')}
                    className={`rounded-lg py-2 text-xs font-medium transition ${
                      appType === 'backend' ? 'bg-sky-500/25 text-sky-100' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {t.backend}
                  </button>
                </div>
              </div>

              <label className="grid gap-1 text-xs text-slate-300">
                {t.vpsLabel}
                <select
                  value={selectedVpsId}
                  onChange={(e) => onSelectVps(e.target.value)}
                  className="h-10 rounded-lg border border-sky-200/15 bg-[#040d15]/80 px-3 text-xs text-slate-100 outline-none focus:border-sky-400"
                >
                  {nodes.map((node) => (
                    <option key={node.id} value={node.id}>
                      {node.name} ({node.ip} · {node.os})
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* App Details */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <label className="grid gap-1 text-xs text-slate-300">
                {t.frameworkLabel}
                <select
                  value={framework}
                  onChange={(e) => setFramework(e.target.value)}
                  className="h-10 rounded-lg border border-sky-200/15 bg-[#040d15]/80 px-3 text-xs text-slate-100 outline-none focus:border-sky-400"
                >
                  {stackOptions.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <label className="grid gap-1 text-xs text-slate-300">
                {t.appNameLabel}
                <input
                  value={appName}
                  onChange={(e) => setAppName(e.target.value)}
                  placeholder={t.appNamePh}
                  className="h-10 rounded-lg border border-sky-200/15 bg-[#040d15]/70 px-3 text-xs text-slate-100 outline-none focus:border-sky-400"
                />
              </label>

              <label className="grid gap-1 text-xs text-slate-300">
                {t.portLabel}
                <input
                  type="number"
                  min={1}
                  max={65535}
                  value={port}
                  onChange={(e) => setPort(e.target.value)}
                  className="h-10 rounded-lg border border-sky-200/15 bg-[#040d15]/70 px-3 font-mono text-xs text-slate-100 outline-none focus:border-sky-400"
                />
              </label>

              <label className="grid gap-1 text-xs text-slate-300">
                {t.domainLabel}
                <input
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  placeholder={t.domainPh}
                  className="h-10 rounded-lg border border-sky-200/15 bg-[#040d15]/70 px-3 text-xs text-slate-100 outline-none focus:border-sky-400"
                />
              </label>
            </div>

            {/* File Upload Box */}
            <label className="grid cursor-pointer gap-2 rounded-xl border border-dashed border-sky-300/25 bg-[#040d15]/50 p-4 text-center transition hover:border-sky-400/50 hover:bg-[#040d15]/70">
              <span className="text-xs font-medium text-slate-200">{t.uploadLabel}</span>
              <span className="text-[11px] text-slate-400">
                {file ? `${t.selectedFile} ${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)` : t.dropHint}
              </span>
              <input
                type="file"
                accept=".zip,.tar,.gz,.tgz,.html,.js,.ts,.tsx,.go,.py,.rs,.php,.json"
                onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                className="sr-only"
              />
            </label>

            <div className="flex justify-end">
              <button type="submit" disabled={busy} className="button blue-button small">
                {busy ? t.deploying : t.deployBtn}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Deployed Apps List with Auto-Provisioning Logs */}
      <section className="glass rounded-2xl p-5">
        <h3 className="mb-3 text-base font-semibold text-slate-100">{t.deploymentsTitle}</h3>
        {deployments.length === 0 ? (
          <p className="text-xs text-slate-400">{t.empty}</p>
        ) : (
          <div className="grid gap-3">
            {deployments.map((dep) => {
              const vps = nodes.find((n) => n.id === dep.vpsId);
              return (
                <article
                  key={dep.id}
                  className="rounded-xl border border-sky-200/15 bg-[#040d15]/55 p-4 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-100">{dep.appName}</span>
                      <span className="rounded bg-sky-500/15 px-2 py-0.5 text-[10px] uppercase text-sky-300">
                        {dep.appType} · {dep.framework}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">
                        {vps?.name || 'VPS'} :{dep.port}
                      </span>
                      {dep.domain && (
                        <span className="font-mono text-[11px] text-sky-300">https://{dep.domain}</span>
                      )}
                    </div>
                    <span className="service-state">{dep.status}</span>
                  </div>

                  <p className="mt-2 text-[11px] text-emerald-300">
                    {dep.missingDepsInstalled.length > 0
                      ? `${t.autoInstalled} ${dep.missingDepsInstalled.join(', ')}`
                      : t.depsReady}
                  </p>

                  <ul className="mt-2 grid gap-1 rounded-lg bg-black/35 p-2.5 font-mono text-[11px] text-slate-300">
                    {dep.provisioningSteps.map((step, idx) => (
                      <li key={idx}>✓ {step}</li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
