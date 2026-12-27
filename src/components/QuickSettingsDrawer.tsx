import {
  AudioLines,
  Download,
  Moon,
  Server,
  ShieldCheck,
  Sparkles,
  Sun,
  Tv,
  Wifi,
  X,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { downloadAndroidCompanionZip } from '../lib/androidCompanionPack';
import { getServerBaseUrl, setServerBaseUrl, testServerConnection } from '../lib/api';
import { detectAndroidInfo, getGrantedKeys, type DevicePermissions } from '../lib/deviceContext';
import type { EdgeGlowStyle } from './EdgeGlowFrame';
import { PWAInstallButton } from './PWAInstallButton';

interface QuickSettingsDrawerProps {
  open: boolean;
  onClose: () => void;
  assistantOpen: boolean;
  onToggleAssistant: () => void;
  glowStyle: EdgeGlowStyle;
  onCycleGlowStyle: () => void;
  tvMode: boolean;
  onToggleTvMode: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  permissions: DevicePermissions;
  onOpenPermissions: () => void;
  onOpenLiveVoice: () => void;
  onNotify: (msg: string) => void;
}

export const QuickSettingsDrawer: React.FC<QuickSettingsDrawerProps> = ({
  open,
  onClose,
  assistantOpen,
  onToggleAssistant,
  glowStyle,
  onCycleGlowStyle,
  tvMode,
  onToggleTvMode,
  theme,
  onToggleTheme,
  permissions,
  onOpenPermissions,
  onOpenLiveVoice,
  onNotify,
}) => {
  const [serverInput, setServerInput] = useState('');
  const [serverStatus, setServerStatus] = useState<string>('');
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    if (open) {
      setServerInput(getServerBaseUrl());
      setServerStatus('');
    }
  }, [open]);

  if (!open) return null;

  const android = detectAndroidInfo();
  const grantedCount = getGrantedKeys(permissions).length;
  const glowLabel =
    glowStyle === 'rainbow'
      ? 'Pelangi'
      : glowStyle === 'violet'
        ? 'Ungu Neon'
        : glowStyle === 'cyan'
          ? 'Sian Biru'
          : 'Mati';

  const handleTestServer = async () => {
    setTesting(true);
    const res = await testServerConnection(serverInput);
    setTesting(false);
    if (res.ok) {
      const saved = setServerBaseUrl(serverInput);
      setServerStatus(`Berjaya · ${saved || window.location.origin} · ${res.latencyMs} ms`);
      onNotify('Sambungan pelayan IMRAN AI berjaya.');
    } else {
      setServerStatus(`Gagal · ${res.error || 'Tiada respons'}`);
    }
  };

  const handleResetServer = () => {
    setServerBaseUrl('');
    setServerInput('');
    setServerStatus(`Lalai aktif · ${window.location.origin}`);
    onNotify('URL pelayan ditetapkan semula ke pelayan lalai.');
  };

  const handleDownloadPack = async () => {
    const targetUrl = getServerBaseUrl() || window.location.origin;
    await downloadAndroidCompanionZip(targetUrl);
    onNotify('Pek Android 9+ & TV (.zip) berjaya dimuat turun.');
  };

  return (
    <div
      className="fixed inset-0 z-[75] flex items-end sm:items-center justify-center bg-black/70 p-0 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Panel Tetapan Pantas Android IMRAN AI"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 space-y-5 shadow-2xl max-h-[90dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto h-1 w-10 rounded-full bg-white/20 sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold leading-tight">Panel Tetapan Pantas</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {android.isAndroid
                ? `Android ${android.androidVersion || '9+'}`
                : 'Pelayar Web'}
              {' · '}
              {android.isLikelyTv || tvMode ? 'Mod TV / Skrin Lebar' : 'Telefon / Desktop'}
              {android.isSplitScreen ? ' · Split-Screen' : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel pantas"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Android-style Quick Settings Toggle Tiles */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onToggleAssistant}
            className={`flex min-h-[68px] flex-col items-start justify-between rounded-2xl border p-3.5 text-left transition-colors cursor-pointer ${
              assistantOpen
                ? 'border-violet-400/60 bg-violet-600 text-white'
                : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-violet-500/40'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <div>
              <div className="text-xs font-semibold">Pembantu Terapung</div>
              <div className={`text-[11px] ${assistantOpen ? 'text-violet-100' : 'text-[var(--text-secondary)]'}`}>
                {assistantOpen ? 'Aktif' : 'Mati'}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={onCycleGlowStyle}
            className={`flex min-h-[68px] flex-col items-start justify-between rounded-2xl border p-3.5 text-left transition-colors cursor-pointer ${
              glowStyle !== 'off'
                ? 'border-cyan-400/50 bg-gradient-to-br from-violet-700/80 via-fuchsia-700/60 to-cyan-700/70 text-white'
                : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
            }`}
          >
            <Wifi className="w-4 h-4" />
            <div>
              <div className="text-xs font-semibold">Cahaya Hujung</div>
              <div className={`text-[11px] ${glowStyle !== 'off' ? 'text-white/85' : 'text-[var(--text-secondary)]'}`}>
                {glowLabel}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenLiveVoice();
            }}
            className="flex min-h-[68px] flex-col items-start justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 text-left text-[var(--text-primary)] hover:border-violet-500/40 transition-colors cursor-pointer"
          >
            <AudioLines className="w-4 h-4 text-violet-300" />
            <div>
              <div className="text-xs font-semibold">Live Voice</div>
              <div className="text-[11px] text-[var(--text-secondary)]">Buka suara langsung</div>
            </div>
          </button>

          <button
            type="button"
            onClick={onToggleTvMode}
            className={`flex min-h-[68px] flex-col items-start justify-between rounded-2xl border p-3.5 text-left transition-colors cursor-pointer ${
              tvMode
                ? 'border-violet-400/60 bg-violet-600 text-white'
                : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-violet-500/40'
            }`}
          >
            <Tv className="w-4 h-4" />
            <div>
              <div className="text-xs font-semibold">Mod TV / D-Pad</div>
              <div className={`text-[11px] ${tvMode ? 'text-violet-100' : 'text-[var(--text-secondary)]'}`}>
                {tvMode ? 'Aktif (Fokus besar)' : 'Automatik'}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenPermissions();
            }}
            className={`flex min-h-[68px] flex-col items-start justify-between rounded-2xl border p-3.5 text-left transition-colors cursor-pointer ${
              grantedCount > 0
                ? 'border-violet-400/50 bg-violet-600/20 text-[var(--text-primary)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-violet-500/40'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-violet-300" />
            <div>
              <div className="text-xs font-semibold">Izin Data Peranti</div>
              <div className="text-[11px] text-[var(--text-secondary)]">
                {grantedCount > 0 ? `${grantedCount}/5 dibenarkan` : 'Belum diizinkan'}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="flex min-h-[68px] flex-col items-start justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 text-left text-[var(--text-primary)] hover:border-violet-500/40 transition-colors cursor-pointer"
          >
            {theme === 'dark' ? <Moon className="w-4 h-4 text-violet-300" /> : <Sun className="w-4 h-4 text-amber-300" />}
            <div>
              <div className="text-xs font-semibold">Tema Paparan</div>
              <div className="text-[11px] text-[var(--text-secondary)]">
                {theme === 'dark' ? 'Gelap (Rasmi)' : 'Cerah'}
              </div>
            </div>
          </button>
        </div>

        {/* Custom Server App Connection */}
        <div className="space-y-2.5 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Server className="w-4 h-4 text-violet-300" />
            <span>Sambungan Server App (Pilihan)</span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            Biarkan kosong untuk guna pelayan ini, atau masukkan URL server IMRAN AI sendiri (contoh: pelayan rumah atau LAN TV).
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              value={serverInput}
              onChange={(e) => setServerInput(e.target.value)}
              placeholder="https://server-anda.com atau http://192.168.1.10:3000"
              className="flex-1 min-h-[42px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-xs focus:border-violet-500 focus:outline-none"
            />
            <button
              type="button"
              disabled={testing}
              onClick={handleTestServer}
              className="min-h-[42px] rounded-xl bg-violet-600 px-4 text-xs font-medium text-white hover:bg-violet-500 disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              {testing ? 'Menguji...' : 'Uji & Simpan'}
            </button>
          </div>
          <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
            <span className="tabular-nums truncate">{serverStatus || `Lalai: ${window.location.origin}`}</span>
            {getServerBaseUrl() && (
              <button type="button" onClick={handleResetServer} className="text-violet-300 hover:underline cursor-pointer shrink-0 ml-2">
                Guna lalai
              </button>
            )}
          </div>
        </div>

        {/* Install PWA + Native Android 9+ / TV Companion Pack */}
        <div className="space-y-2.5 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <PWAInstallButton compact />
            <button
              type="button"
              onClick={handleDownloadPack}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-violet-400/35 bg-violet-600/15 px-3.5 py-1.5 text-xs font-medium text-violet-100 hover:bg-violet-600/25 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Muat Turun Pek Android 9+ & TV (.zip)
            </button>
          </div>
          <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
            Nota jujur: Di pelayar web, Quick Settings Panel dan tetingkap terapung berfungsi penuh di dalam IMRAN AI. Untuk Tile sistem Android, overlay di atas aplikasi lain, dan mod pembantu lalai (<code className="text-violet-300">ASSIST</code>), bina fail Kotlin/XML daripada pek `.zip` ini menggunakan Android Studio.
          </p>
        </div>
      </div>
    </div>
  );
};
