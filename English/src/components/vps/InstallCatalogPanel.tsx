'use client';

import { useMemo, useState } from 'react';
import type { InstallPanel, VpsNode } from '@/components/VpsManager';

type Props = {
  locale: 'en' | 'id';
  nodes: VpsNode[];
  panels: InstallPanel[];
  selectedVpsId: string;
  onSelectVps: (id: string) => void;
  busy: boolean;
  onInstallPreset: (panel: InstallPanel) => Promise<void>;
  onInstallCustom: (pkgName: string) => Promise<void>;
};

const TEXT = {
  en: {
    title: 'Universal Stack & Package Installer',
    subtitle: 'Search any panel, runtime, database, or type any custom package name to install onto your VPS.',
    target: 'Target VPS',
    searchPlaceholder: 'Search nginx, postgres, docker, python, redis, coolify, or any apt/apk package…',
    all: 'All',
    panel: 'Panels',
    runtime: 'Runtimes',
    database: 'Databases',
    webserver: 'Web & SSL',
    devops: 'DevOps',
    installed: 'Installed',
    install: 'Install',
    installing: 'Installing…',
    customTitle: 'Install custom package',
    customDesc: 'Not in the preset catalog? Install directly via your VPS OS package manager.',
    customBtn: 'Install "{name}" on VPS',
    noNodes: 'Add a VPS node first to install packages.',
  },
  id: {
    title: 'Installer Panel & Paket Universal',
    subtitle: 'Cari panel, runtime, database apa saja, atau ketik nama paket kustom untuk langsung diinstal ke VPS.',
    target: 'Target VPS',
    searchPlaceholder: 'Cari nginx, postgres, docker, python, redis, coolify, atau paket apa saja…',
    all: 'Semua',
    panel: 'Panel',
    runtime: 'Runtime',
    database: 'Database',
    webserver: 'Web & SSL',
    devops: 'DevOps',
    installed: 'Terpasang',
    install: 'Install',
    installing: 'Menginstal…',
    customTitle: 'Install paket kustom',
    customDesc: 'Tidak ada di daftar preset? Langsung install lewat package manager OS VPS kamu.',
    customBtn: 'Install "{name}" di VPS',
    noNodes: 'Tambahkan VPS terlebih dahulu untuk menginstal paket.',
  },
};

export default function InstallCatalogPanel({
  locale,
  nodes,
  panels,
  selectedVpsId,
  onSelectVps,
  busy,
  onInstallPreset,
  onInstallCustom,
}: Props) {
  const t = TEXT[locale];
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('all');

  const activeNode = nodes.find((n) => n.id === selectedVpsId);
  const installedSet = useMemo(() => new Set(activeNode?.installedPanels ?? []), [activeNode]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return panels.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.id.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [panels, query, category]);

  const trimmedQuery = query.trim();
  const hasExactMatch = filtered.some(
    (p) => p.id.toLowerCase() === trimmedQuery.toLowerCase() || p.name.toLowerCase() === trimmedQuery.toLowerCase(),
  );

  const categories: Array<[string, string]> = [
    ['all', t.all],
    ['panel', t.panel],
    ['runtime', t.runtime],
    ['database', t.database],
    ['webserver', t.webserver],
    ['devops', t.devops],
  ];

  return (
    <section className="glass rounded-2xl p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-100">{t.title}</h3>
          <p className="mt-1 text-xs text-slate-400">{t.subtitle}</p>
        </div>
        {nodes.length > 0 && (
          <label className="flex items-center gap-2 text-xs text-slate-300">
            <span>{t.target}:</span>
            <select
              value={selectedVpsId}
              onChange={(e) => onSelectVps(e.target.value)}
              className="rounded-lg border border-sky-200/15 bg-[#040d15]/80 px-3 py-1.5 text-xs text-slate-100 outline-none focus:border-sky-400"
            >
              {nodes.map((node) => (
                <option key={node.id} value={node.id}>
                  {node.name} ({node.ip} · {node.os})
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {/* Search Bar & Category Filter */}
      <div className="mb-4 grid gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.searchPlaceholder}
          className="h-10 w-full rounded-xl border border-sky-200/15 bg-[#040d15]/70 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-sky-400"
        />
        <div className="flex flex-wrap gap-1.5">
          {categories.map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setCategory(key)}
              className={`rounded-lg border px-3 py-1.5 text-xs transition ${
                category === key
                  ? 'border-sky-400/40 bg-sky-500/20 text-sky-100'
                  : 'border-sky-200/10 bg-white/[0.03] text-slate-400 hover:text-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {nodes.length === 0 ? (
        <p className="py-4 text-xs text-slate-400">{t.noNodes}</p>
      ) : (
        <div className="grid gap-3">
          {/* Custom Package Install Banner whenever the user types a search query */}
          {trimmedQuery.length > 0 && !hasExactMatch && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-400/30 bg-sky-500/10 p-4">
              <div>
                <h4 className="text-sm font-semibold text-sky-100">
                  {t.customTitle}: <span className="font-mono text-sky-300">{trimmedQuery}</span>
                </h4>
                <p className="mt-0.5 text-xs text-slate-300">{t.customDesc}</p>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  await onInstallCustom(trimmedQuery);
                  setQuery('');
                }}
                className="button blue-button small"
              >
                {busy ? t.installing : t.customBtn.replace('{name}', trimmedQuery)}
              </button>
            </div>
          )}

          {/* Filtered Preset Catalog Grid */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((panel) => {
              const isInstalled = installedSet.has(panel.id);
              return (
                <article
                  key={panel.id}
                  className="flex flex-col justify-between rounded-xl border border-sky-200/15 bg-[#040d15]/55 p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-semibold text-slate-100">{panel.name}</h4>
                      {isInstalled ? (
                        <span className="rounded-md border border-emerald-400/25 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-200">
                          {t.installed}
                        </span>
                      ) : (
                        <span className="rounded-md border border-sky-200/10 bg-white/5 px-2 py-0.5 text-[10px] uppercase text-slate-400">
                          {panel.category}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{panel.description}</p>
                    <code className="mt-2 block truncate rounded bg-black/35 px-2 py-1 text-[10px] text-sky-300">
                      {panel.script}
                    </code>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onInstallPreset(panel)}
                    className={`button small mt-3 w-full ${isInstalled ? 'glass-button' : 'blue-button'}`}
                  >
                    {busy ? t.installing : isInstalled ? `${t.install} (${t.installed})` : t.install}
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
