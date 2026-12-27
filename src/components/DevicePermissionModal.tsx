import { BatteryCharging, Clipboard, MapPin, Monitor, ShieldCheck, Wifi, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import type { DevicePermissionKey, DevicePermissions } from '../lib/deviceContext';

interface DevicePermissionModalProps {
  open: boolean;
  permissions: DevicePermissions;
  pendingQuery?: string | null;
  onSave: (next: DevicePermissions, retryPendingQuery: boolean) => void;
  onClose: () => void;
}

const ITEMS: { key: DevicePermissionKey; label: string; desc: string; icon: React.ReactNode }[] = [
  {
    key: 'battery',
    label: 'Status Bateri',
    desc: 'Tahap peratus bateri dan status mengecas telefon atau tablet.',
    icon: <BatteryCharging className="w-4 h-4 text-violet-300" />,
  },
  {
    key: 'network',
    label: 'Rangkaian & Sambungan',
    desc: 'Jenis sambungan (Wi-Fi/4G/5G), status dalam talian dan anggaran kelajuan.',
    icon: <Wifi className="w-4 h-4 text-violet-300" />,
  },
  {
    key: 'screen',
    label: 'Skrin, Peranti & Mod TV',
    desc: 'Resolusi skrin, orientasi menegak/melintang, split-screen, CPU/RAM anggaran & zon masa.',
    icon: <Monitor className="w-4 h-4 text-violet-300" />,
  },
  {
    key: 'location',
    label: 'Lokasi Anggaran (GPS)',
    desc: 'Koordinat lokasi anggaran sahaja apabila awak meminta maklumat setempat.',
    icon: <MapPin className="w-4 h-4 text-violet-300" />,
  },
  {
    key: 'clipboard',
    label: 'Papan Keratan (Clipboard)',
    desc: 'Membaca teks yang disalin hanya apabila awak memberi arahan secara langsung.',
    icon: <Clipboard className="w-4 h-4 text-violet-300" />,
  },
];

export const DevicePermissionModal: React.FC<DevicePermissionModalProps> = ({
  open,
  permissions,
  pendingQuery,
  onSave,
  onClose,
}) => {
  const [draft, setDraft] = useState<DevicePermissions>(permissions);

  useEffect(() => {
    if (open) setDraft(permissions);
  }, [open, permissions]);

  if (!open) return null;

  const toggle = (key: DevicePermissionKey) => {
    setDraft((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const allowAll = () => {
    setDraft({
      battery: true,
      network: true,
      screen: true,
      location: true,
      clipboard: true,
      updatedAt: new Date().toISOString(),
    });
  };

  const revokeAll = () => {
    setDraft({
      battery: false,
      network: false,
      screen: false,
      location: false,
      clipboard: false,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="imran-perm-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4 shadow-2xl max-h-[90dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-600/20 text-violet-300">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 id="imran-perm-title" className="font-display text-lg font-semibold leading-tight">
                Izin Akses Data Peranti
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                IMRAN AI meminta kebenaran awak sebelum membaca sebarang data telefon atau TV.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {pendingQuery && (
          <div className="rounded-xl border border-violet-500/25 bg-violet-500/10 px-3.5 py-2.5 text-xs text-violet-100">
            Soalan menunggu izin: <span className="font-medium">&ldquo;{pendingQuery.slice(0, 100)}&rdquo;</span>
          </div>
        )}

        <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40">
          {ITEMS.map((item) => {
            const enabled = draft[item.key];
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => toggle(item.key)}
                className="flex w-full min-h-[56px] items-center justify-between gap-3 px-4 py-3 text-left hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer first:rounded-t-xl last:rounded-b-xl"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="mt-0.5 shrink-0">{item.icon}</div>
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[var(--text-primary)]">{item.label}</div>
                    <p className="text-xs text-[var(--text-secondary)] leading-snug">{item.desc}</p>
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors ${
                    enabled ? 'bg-violet-600' : 'bg-white/15'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      enabled ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2 text-xs">
          <button
            type="button"
            onClick={allowAll}
            className="text-violet-300 hover:text-violet-200 font-medium cursor-pointer"
          >
            Pilih semua
          </button>
          <button
            type="button"
            onClick={revokeAll}
            className="text-[var(--text-secondary)] hover:text-rose-300 cursor-pointer"
          >
            Tarik balik semua
          </button>
        </div>

        <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
          Privasi: Data hanya dibaca apabila izin dihidupkan dan tidak pernah disimpan di pelayan. Untuk membaca SMS, Kenalan atau Notifikasi aplikasi lain pada Android, pasang pek companion APK rasmi dan beri kebenaran terus dalam Tetapan Android.
        </p>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
          >
            Jangan Izinkan
          </button>
          <button
            type="button"
            onClick={() => onSave(draft, Boolean(pendingQuery))}
            className="min-h-[44px] rounded-xl bg-violet-600 px-5 py-2 text-sm font-medium text-white hover:bg-violet-500 transition-colors cursor-pointer whitespace-nowrap"
          >
            Simpan Izin
          </button>
        </div>
      </div>
    </div>
  );
};
