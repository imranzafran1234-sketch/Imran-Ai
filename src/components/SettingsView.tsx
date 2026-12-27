import { Code2, Download, Lock, LogOut, Play, Shield, Trash2, UserCheck, Volume2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { apiFetch, setAuthToken } from '../lib/api';
import {
  applyVoiceProfile,
  getAvailableVoices,
  getVoiceProfile,
  IMRAN_VOICE_PROFILES,
  previewVoiceProfile,
  speakText,
} from '../lib/voice';
import type { AuditLogItem, ModelStats, SettingsTab, UserProfile, VoiceProfileId } from '../types';

interface AccountSummary {
  id: string;
  name: string;
  email: string;
  avatarColor: string;
  isCurrent: boolean;
  isGuest: boolean;
}

interface SettingsViewProps {
  user: UserProfile;
  isGuest: boolean;
  accounts: AccountSummary[];
  onUserUpdated: (user: UserProfile) => void;
  onRefreshAuth: () => void;
  onNotify: (msg: string) => void;
  onToggleTheme: (theme: 'dark' | 'light') => void;
}

const TABS: { id: SettingsTab; label: string }[] = [
  { id: 'account', label: 'Akaun' },
  { id: 'switch-account', label: 'Tukar Akaun' },
  { id: 'customize', label: 'Sesuaikan IMRAN AI' },
  { id: 'voice', label: 'Suara' },
  { id: 'security', label: 'Keselamatan' },
  { id: 'codex', label: 'Codex' },
  { id: 'privacy', label: 'Privasi' },
  { id: 'terms', label: 'Privacy & Terms' },
];

export const SettingsView: React.FC<SettingsViewProps> = ({
  user,
  isGuest,
  accounts,
  onUserUpdated,
  onRefreshAuth,
  onNotify,
  onToggleTheme,
}) => {
  const [active, setActive] = useState<SettingsTab>('account');
  const [name, setName] = useState(user.name);
  const [customInstr, setCustomInstr] = useState(user.customInstructions);
  const [lang, setLang] = useState(user.preferredLanguage);
  const [voiceSettings, setVoiceSettings] = useState(user.voiceSettings);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [previewingId, setPreviewingId] = useState<VoiceProfileId | null>(null);

  // Auth form
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPass, setAuthPass] = useState('');
  const [authName, setAuthName] = useState('');

  // Security / Audit
  const [logs, setLogs] = useState<AuditLogItem[]>([]);

  // Codex / Training
  const [modelStats, setModelStats] = useState<(ModelStats & { corpusTopics?: number; webLearnedDocs?: number; userTrainedDocs?: number; positiveFeedbackCount?: number }) | null>(null);
  const [corpus, setCorpus] = useState('');
  const [webTopic, setWebTopic] = useState('');
  const [trainingWeb, setTrainingWeb] = useState(false);
  const [benchmark, setBenchmark] = useState<{ total: number; passed: number; accuracyPct: number; results: { prompt: string; expectedTopic: string; gotTopic: string | null; pass: boolean }[] } | null>(null);
  const [runningBench, setRunningBench] = useState(false);
  const [deepTraining, setDeepTraining] = useState(false);
  const [trainingReport, setTrainingReport] = useState<{
    completedAt: string;
    durationMs: number;
    filesRead: { file: string; words: number }[];
    corpusTopicsTrained: number;
    userRecordsTrained: number;
    webTopicsLearned: number;
    totalWordsProcessed: number;
  } | null>(null);
  const [codeSample, setCodeSample] = useState('function kira(a, b) {\n  return a + b;\n}');
  const [codeReport, setCodeReport] = useState<{ score: number; summary: string; issues: { severity: string; message: string }[] } | null>(null);
  const [runningEco, setRunningEco] = useState(false);
  const [ecoEval, setEcoEval] = useState<{
    evaluatedAt: string;
    totalChecks: number;
    passedChecks: number;
    scorePct: number;
    checks: { subsystem: string; pass: boolean; latencyMs: number; detail: string; limitation?: string }[];
    hardwareBlueprint: {
      currentTier: string;
      chatgptScaleRequirements: { item: string; spec: string; estNote: string }[];
      honestSummary: string;
    };
  } | null>(null);

  useEffect(() => {
    setVoices(getAvailableVoices());
    apiFetch<{ logs: AuditLogItem[] }>('/api/audit').then((r) => setLogs(r.logs)).catch(() => {});
    apiFetch<{ stats: ModelStats }>('/api/ai/model').then((r) => setModelStats(r.stats)).catch(() => {});
    apiFetch<{ report: typeof trainingReport }>('/api/ai/training-report').then((r) => setTrainingReport(r.report)).catch(() => {});
  }, [active]);

  const saveProfile = async (patch: Record<string, unknown>, msg = 'Tetapan berjaya disimpan.') => {
    const res = await apiFetch<{ user: UserProfile }>('/api/account/profile', {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    onUserUpdated(res.user);
    onNotify(msg);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (authMode === 'register') {
        const res = await apiFetch<{ user: UserProfile; token: string }>('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name: authName, email: authEmail, password: authPass }),
        });
        setAuthToken(res.token);
        onUserUpdated(res.user);
        onRefreshAuth();
        onNotify('Akaun berjaya didaftarkan & log masuk.');
      } else if (authMode === 'login') {
        const res = await apiFetch<{ user: UserProfile; token: string }>('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email: authEmail, password: authPass }),
        });
        setAuthToken(res.token);
        onUserUpdated(res.user);
        onRefreshAuth();
        onNotify('Berjaya log masuk!');
      } else {
        const res = await apiFetch<{ note: string }>('/api/auth/forgot-password', {
          method: 'POST',
          body: JSON.stringify({ email: authEmail }),
        });
        onNotify(res.note);
      }
      setAuthPass('');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Operasi akaun gagal.');
    }
  };

  const handleLogout = async () => {
    await apiFetch('/api/auth/logout', { method: 'POST' });
    setAuthToken(null);
    onRefreshAuth();
    onNotify('Anda telah log keluar ke ruang tetamu tempatan.');
  };

  const handleExportData = async () => {
    const data = await apiFetch<Record<string, unknown>>('/api/account/export');
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `imran_ai_data_${Date.now()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    onNotify('Eksport data penuh berjaya dimuat turun.');
  };

  const handleDeleteAccount = async () => {
    await apiFetch('/api/account', { method: 'DELETE' });
    setAuthToken(null);
    onRefreshAuth();
    onNotify('Data akaun dipadam sepenuhnya.');
  };

  const handleTrainModel = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch<{ stats: ModelStats }>('/api/ai/train', {
        method: 'POST',
        body: JSON.stringify({ corpus }),
      });
      setModelStats(res.stats);
      setCorpus('');
      onNotify('Model bahasa tempatan IMRAN AI berjaya dilatih dengan data baharu!');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal melatih model.');
    }
  };

  const handleTrainFromWeb = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!webTopic.trim()) return;
    setTrainingWeb(true);
    try {
      const res = await apiFetch<{ learned: number; note: string; stats: ModelStats }>('/api/ai/train-web', {
        method: 'POST',
        body: JSON.stringify({ topic: webTopic }),
      });
      setModelStats(res.stats);
      setWebTopic('');
      onNotify(res.learned > 0 ? `IMRAN berjaya mempelajari ${res.learned} sumber web baharu!` : res.note);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal belajar dari web.');
    } finally {
      setTrainingWeb(false);
    }
  };

  const handleRunBenchmark = async () => {
    setRunningBench(true);
    try {
      const res = await apiFetch<{ benchmark: NonNullable<typeof benchmark>; stats: ModelStats }>('/api/ai/evaluate', {
        method: 'POST',
      });
      setBenchmark(res.benchmark);
      setModelStats(res.stats);
      onNotify(`Ujian benchmark selesai: ${res.benchmark.passed}/${res.benchmark.total} (${res.benchmark.accuracyPct}%).`);
    } finally {
      setRunningBench(false);
    }
  };

  const handleDeepTrainAll = async () => {
    setDeepTraining(true);
    try {
      const res = await apiFetch<{
        report: NonNullable<typeof trainingReport> & { stats: ModelStats; benchmark: NonNullable<typeof benchmark> };
      }>('/api/ai/deep-train', {
        method: 'POST',
        body: JSON.stringify({ includeWeb: true }),
      });
      setTrainingReport(res.report);
      setModelStats(res.report.stats);
      setBenchmark(res.report.benchmark);
      onNotify(`Latihan penuh selesai: ${res.report.totalWordsProcessed.toLocaleString('en-US')} perkataan, benchmark ${res.report.benchmark.accuracyPct}%!`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal menjalankan latihan penuh.');
    } finally {
      setDeepTraining(false);
    }
  };

  const handleRunEcosystemEval = async () => {
    setRunningEco(true);
    try {
      const res = await apiFetch<{ evaluation: NonNullable<typeof ecoEval> }>('/api/ai/ecosystem-eval', {
        method: 'POST',
      });
      setEcoEval(res.evaluation);
      onNotify(`Audit ekosistem selesai: ${res.evaluation.passedChecks}/${res.evaluation.totalChecks} (${res.evaluation.scorePct}%).`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal menjalankan audit ekosistem.');
    } finally {
      setRunningEco(false);
    }
  };

  const handleAnalyzeCode = async () => {
    const res = await apiFetch<{ score: number; summary: string; issues: { severity: string; message: string }[] }>('/api/code/analyze', {
      method: 'POST',
      body: JSON.stringify({ code: codeSample, language: 'javascript' }),
    });
    setCodeReport(res);
  };

  return (
    <div className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-semibold tracking-tight">Tetapan</h1>
        <p className="text-sm text-[var(--text-secondary)]">Akaun, suara, keselamatan, latihan model tempatan dan kawalan privasi.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-6">
        <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActive(t.id)}
              className={`rounded-xl px-3.5 py-2.5 text-left text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                active === t.id
                  ? 'bg-violet-600 text-white'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-6">
          {active === 'account' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-600 text-white font-display font-bold text-lg">
                    {user.name.slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <div className="font-medium text-[var(--text-primary)]">{user.name}</div>
                    <div className="text-xs text-[var(--text-secondary)]">{user.email} · {isGuest ? 'Ruang Tempatan' : 'Akaun Berdaftar'}</div>
                  </div>
                </div>
                {!isGuest && (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-xs hover:border-rose-400 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Log Keluar
                  </button>
                )}
              </div>

              <div className="space-y-3 max-w-md">
                <label className="block space-y-1">
                  <span className="text-xs text-[var(--text-secondary)]">Nama Paparan</span>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm focus:border-violet-500 focus:outline-none"
                  />
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => saveProfile({ name })}
                    className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white cursor-pointer"
                  >
                    Simpan Profil
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleTheme(user.theme === 'dark' ? 'light' : 'dark')}
                    className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-sm cursor-pointer"
                  >
                    Tema: {user.theme === 'dark' ? 'Gelap' : 'Cerah'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {active === 'switch-account' && (
            <div className="space-y-6">
              <div className="space-y-2">
                <h3 className="font-display text-sm font-semibold">Akaun Tersimpan di Pelayan Ini</h3>
                <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)]">
                  {accounts.map((a) => (
                    <div key={a.id} className="flex items-center justify-between p-3 text-sm">
                      <div>
                        <div className="font-medium">{a.name}</div>
                        <div className="text-xs text-[var(--text-secondary)]">{a.email}</div>
                      </div>
                      {a.isCurrent && (
                        <span className="inline-flex items-center gap-1 text-xs text-violet-400">
                          <UserCheck className="w-3.5 h-3.5" /> Aktif
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3 max-w-md border-t border-[var(--border-subtle)] pt-5">
                <div className="flex gap-1 rounded-xl bg-[var(--bg-elevated)] p-1 w-fit">
                  {([
                    ['login', 'Log Masuk'],
                    ['register', 'Daftar'],
                    ['forgot', 'Lupa Kata Laluan'],
                  ] as const).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setAuthMode(id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                        authMode === id ? 'bg-violet-600 text-white' : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleAuthSubmit} className="space-y-3">
                  {authMode === 'register' && (
                    <input
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      placeholder="Nama penuh"
                      required
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm"
                    />
                  )}
                  <input
                    type="email"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="E-mel"
                    required
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm"
                  />
                  {authMode !== 'forgot' && (
                    <input
                      type="password"
                      value={authPass}
                      onChange={(e) => setAuthPass(e.target.value)}
                      placeholder="Kata laluan (min 6 aksara)"
                      required
                      className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm"
                    />
                  )}
                  <button
                    type="submit"
                    className="rounded-xl bg-violet-600 px-5 py-2 text-sm font-medium text-white cursor-pointer"
                  >
                    {authMode === 'register' ? 'Daftar Akaun' : authMode === 'login' ? 'Log Masuk' : 'Hantar Tetapan Semula'}
                  </button>
                </form>
              </div>
            </div>
          )}

          {active === 'customize' && (
            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-medium text-[var(--text-secondary)]">Bahasa Utama</label>
                <select
                  value={lang}
                  onChange={(e) => setLang(e.target.value as 'ms' | 'en' | 'auto')}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
                >
                  <option value="auto">Automatik (Melayu & English)</option>
                  <option value="ms">Bahasa Melayu</option>
                  <option value="en">English</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-[var(--text-secondary)]">Arahan Peribadi Tambahan</label>
                <textarea
                  value={customInstr}
                  onChange={(e) => setCustomInstr(e.target.value)}
                  rows={4}
                  placeholder="Contoh: Terangkan topik teknikal dengan contoh harian Malaysia..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-sm focus:border-violet-500 focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => saveProfile({ customInstructions: customInstr, preferredLanguage: lang })}
                className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white cursor-pointer"
              >
                Simpan Penyesuaian
              </button>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Lock className="w-4 h-4 text-violet-400" />
                  <span>Identiti Tetap IMRAN AI (Sentiasa Aktif)</span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  Personaliti mesra, emosi mengikut konteks, penggunaan emoji semula jadi, carian web automatik dan UI interaktif adalah identiti teras IMRAN AI dan tidak boleh dimatikan.
                </p>
              </div>
            </div>
          )}

          {active === 'voice' && (() => {
            const activeProfile = getVoiceProfile(voiceSettings);
            const pitchLabel =
              voiceSettings.pitch <= 0.56
                ? 'Sangat Berat'
                : voiceSettings.pitch <= 0.74
                  ? 'Berat / Bariton'
                  : voiceSettings.pitch <= 1.04
                    ? 'Sederhana'
                    : voiceSettings.pitch <= 1.28
                      ? 'Cerah'
                      : 'Halus / Tinggi';

            return (
              <div className="space-y-6">
                <div className="space-y-1">
                  <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                    Karakter & Nada Suara IMRAN AI
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Pilih watak suara — bukan sekadar suara bahasa peranti. Tekan ikon main pada mana-mana kad untuk mendengar nada serta-merta.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {IMRAN_VOICE_PROFILES.map((p) => {
                    const selected = activeProfile.id === p.id;
                    const playing = previewingId === p.id;
                    return (
                      <div
                        key={p.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setVoiceSettings((prev) => applyVoiceProfile(prev, p.id))}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setVoiceSettings((prev) => applyVoiceProfile(prev, p.id));
                          }
                        }}
                        className={`flex flex-col justify-between gap-2.5 rounded-xl border p-3.5 transition-colors cursor-pointer ${
                          selected
                            ? 'border-violet-500 bg-violet-600/15'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-violet-500/50'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-display text-sm font-semibold text-[var(--text-primary)]">
                              {p.name}
                            </div>
                            <div className="text-[11px] font-medium text-violet-300">{p.badge}</div>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              const next = applyVoiceProfile(voiceSettings, p.id);
                              setVoiceSettings(next);
                              setPreviewingId(p.id);
                              previewVoiceProfile(p.id, voiceSettings, () => setPreviewingId(null));
                            }}
                            aria-label={`Dengar contoh suara ${p.name}`}
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                              playing
                                ? 'border-violet-400 bg-violet-600 text-white'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-violet-400'
                            }`}
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                          </button>
                        </div>
                        <p className="text-xs text-[var(--text-secondary)] leading-snug">{p.description}</p>
                        <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-secondary)] tabular-nums">
                          <span>Nada {p.pitch.toFixed(2)}</span>
                          <span>{p.rate.toFixed(2)}×</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-3.5 max-w-xl rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
                  <div className="flex items-center justify-between text-xs font-medium text-[var(--text-primary)]">
                    <span>Penalaan Halus Suara</span>
                    <span className="text-violet-300">{pitchLabel}</span>
                  </div>
                  <label className="flex items-center gap-3 text-xs">
                    <span className="w-32 text-[var(--text-secondary)]">Ketebalan / Nada</span>
                    <input
                      type="range"
                      min={0.42}
                      max={1.6}
                      step={0.02}
                      value={voiceSettings.pitch}
                      onChange={(e) => setVoiceSettings((p) => ({ ...p, pitch: Number(e.target.value) }))}
                      className="flex-1 accent-violet-500"
                    />
                    <span className="w-12 text-right font-mono tabular-nums">{voiceSettings.pitch.toFixed(2)}</span>
                  </label>
                  <label className="flex items-center gap-3 text-xs">
                    <span className="w-32 text-[var(--text-secondary)]">Kelajuan</span>
                    <input
                      type="range"
                      min={0.6}
                      max={1.6}
                      step={0.04}
                      value={voiceSettings.rate}
                      onChange={(e) => setVoiceSettings((p) => ({ ...p, rate: Number(e.target.value) }))}
                      className="flex-1 accent-violet-500"
                    />
                    <span className="w-12 text-right font-mono tabular-nums">{voiceSettings.rate.toFixed(2)}×</span>
                  </label>
                  <label className="flex items-center gap-3 text-xs">
                    <span className="w-32 text-[var(--text-secondary)]">Jeda Pernafasan</span>
                    <input
                      type="range"
                      min={0}
                      max={500}
                      step={20}
                      value={voiceSettings.pauseMs ?? activeProfile.pauseMs}
                      onChange={(e) => setVoiceSettings((p) => ({ ...p, pauseMs: Number(e.target.value) }))}
                      className="flex-1 accent-violet-500"
                    />
                    <span className="w-12 text-right font-mono tabular-nums">
                      {voiceSettings.pauseMs ?? activeProfile.pauseMs}ms
                    </span>
                  </label>
                  <label className="flex items-center gap-3 text-xs">
                    <span className="w-32 text-[var(--text-secondary)]">Kelantangan</span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={voiceSettings.volume}
                      onChange={(e) => setVoiceSettings((p) => ({ ...p, volume: Number(e.target.value) }))}
                      className="flex-1 accent-violet-500"
                    />
                    <span className="w-12 text-right font-mono tabular-nums">{Math.round(voiceSettings.volume * 100)}%</span>
                  </label>
                </div>

                {voices.length > 0 && (
                  <details className="max-w-xl rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3 text-xs">
                    <summary className="cursor-pointer font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                      Pilihan Asas Enjin Peranti (Opsional)
                    </summary>
                    <div className="mt-3 space-y-1.5">
                      <select
                        value={voiceSettings.voiceName}
                        onChange={(e) => setVoiceSettings((p) => ({ ...p, voiceName: e.target.value }))}
                        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs"
                      >
                        <option value="">Automatik mengikut karakter dipilih</option>
                        {voices.map((v) => (
                          <option key={v.name} value={v.name}>
                            {v.name} ({v.lang})
                          </option>
                        ))}
                      </select>
                      <p className="text-[11px] text-[var(--text-secondary)]">
                        Ini hanya menentukan bunyi asas sistem operasi sebelum IMRAN mengubah ketebalan nada, kelajuan dan ritma karakter.
                      </p>
                    </div>
                  </details>
                )}

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => speakText(activeProfile.sampleLine, voiceSettings, undefined, { withCue: true })}
                    className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-sm cursor-pointer hover:border-violet-500"
                  >
                    <Volume2 className="w-4 h-4" />
                    Uji Karakter ({activeProfile.name})
                  </button>
                  <button
                    type="button"
                    onClick={() => saveProfile({ voiceSettings }, `Suara ${activeProfile.name} disimpan.`)}
                    className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500 cursor-pointer"
                  >
                    Simpan Suara
                  </button>
                </div>

                <p className="max-w-xl text-[11px] text-[var(--text-secondary)] leading-relaxed">
                  Nota jujur: Semua karakter suara dijalankan 100% secara tempatan melalui modulasi nada, kelajuan dan jeda pelayar tanpa API suara pihak ketiga. Kedalaman bunyi bass sebenar bergantung pada enjin suara yang tersedia pada peranti anda.
                </p>
              </div>
            );
          })()}

          {active === 'security' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Shield className="w-4 h-4 text-violet-400" />
                <span>Perlindungan Aktif & Log Audit</span>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                Kata laluan dicincang dengan scrypt + salt rawak, sesi menggunakan token rawak SHA-256, sembang berkunci disahkan PIN, muat naik ZIP diimbas tanpa pelaksanaan kod, dan carian web menyekat alamat dalaman.
              </p>
              <div className="divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] max-h-72 overflow-y-auto">
                {logs.length === 0 ? (
                  <p className="p-4 text-xs text-[var(--text-secondary)]">Tiada rekod audit lagi.</p>
                ) : (
                  logs.map((l) => (
                    <div key={l.id} className="p-3 text-xs flex justify-between gap-3">
                      <div>
                        <span className="font-mono text-violet-300">{l.action}</span>
                        <span className="ml-2 text-[var(--text-secondary)]">{l.detail}</span>
                      </div>
                      <span className="text-[var(--text-secondary)] whitespace-nowrap tabular-nums">
                        {new Date(l.createdAt).toLocaleTimeString('ms-MY')}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {active === 'codex' && (
            <div className="space-y-6">
              {modelStats && (
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-2.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-display text-sm font-semibold text-[var(--text-primary)]">{modelStats.name}</div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={deepTraining}
                        onClick={handleDeepTrainAll}
                        className="rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-violet-500 disabled:opacity-50 cursor-pointer"
                      >
                        {deepTraining ? 'Membaca & Melatih...' : 'Baca & Latih Semua'}
                      </button>
                      <button
                        type="button"
                        disabled={runningBench}
                        onClick={handleRunBenchmark}
                        className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium hover:border-violet-500 disabled:opacity-50 cursor-pointer"
                      >
                        {runningBench ? 'Menguji...' : 'Ujian Benchmark'}
                      </button>
                      <button
                        type="button"
                        disabled={runningEco}
                        onClick={handleRunEcosystemEval}
                        className="rounded-lg border border-violet-500/40 bg-violet-600/15 px-3 py-1.5 text-xs font-medium text-violet-200 hover:bg-violet-600/25 disabled:opacity-50 cursor-pointer"
                      >
                        {runningEco ? 'Mengaudit...' : 'Audit Ekosistem Penuh'}
                      </button>
                    </div>
                  </div>
                  <p className="text-[var(--text-secondary)]">{modelStats.architecture}</p>
                  <p className="font-mono text-violet-300 tabular-nums">
                    Kosa kata: {modelStats.vocabularySize} · Bigram: {modelStats.bigramCount} · Trigram: {modelStats.trigramCount} · Topik terlatih: {modelStats.corpusTopics ?? 114} · Ilmu web: {modelStats.webLearnedDocs ?? 0} · Latihan pengguna: {modelStats.userTrainedDocs ?? 0} · Maklum balas positif: {modelStats.positiveFeedbackCount ?? 0}
                  </p>
                  {trainingReport && (
                    <p className="text-emerald-300 tabular-nums">
                      Laporan latihan penuh terakhir: {trainingReport.filesRead.length} fail ekosistem · {trainingReport.corpusTopicsTrained} topik korpus · {trainingReport.userRecordsTrained} rekod skill/projek/pustaka · {trainingReport.webTopicsLearned} topik web · {trainingReport.totalWordsProcessed.toLocaleString('en-US')} patah perkataan dibaca.
                    </p>
                  )}
                  <p className="text-[var(--text-secondary)] leading-relaxed">{modelStats.honestDisclosure}</p>
                </div>
              )}

              {benchmark && (
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2 text-xs">
                  <div className="font-semibold text-[var(--text-primary)] tabular-nums">
                    Keputusan Benchmark Sebenar: {benchmark.passed}/{benchmark.total} ({benchmark.accuracyPct}%)
                  </div>
                  <div className="divide-y divide-[var(--border-subtle)] max-h-52 overflow-y-auto">
                    {benchmark.results.map((r, i) => (
                      <div key={i} className="flex items-center justify-between gap-2 py-1.5">
                        <span className="text-[var(--text-secondary)] truncate">{r.prompt}</span>
                        <span className={r.pass ? 'text-emerald-400 shrink-0' : 'text-rose-400 shrink-0'}>
                          {r.pass ? 'Lulus' : 'Gagal'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {ecoEval && (
                <div className="rounded-xl border border-violet-500/35 bg-[var(--bg-surface)] p-4 space-y-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-semibold text-[var(--text-primary)]">
                      Laporan Audit Ekosistem: {ecoEval.passedChecks}/{ecoEval.totalChecks} ({ecoEval.scorePct}%)
                    </span>
                    <span className="text-[11px] font-mono text-[var(--text-secondary)]">
                      {new Date(ecoEval.evaluatedAt).toLocaleTimeString('ms-MY')}
                    </span>
                  </div>
                  <div className="divide-y divide-[var(--border-subtle)]">
                    {ecoEval.checks.map((c, idx) => (
                      <div key={idx} className="py-2 space-y-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-[var(--text-primary)]">{c.subsystem}</span>
                          <span className={c.pass ? 'text-emerald-400 font-mono shrink-0' : 'text-amber-400 font-mono shrink-0'}>
                            {c.pass ? 'Lulus' : 'Terhad'} · {c.latencyMs}ms
                          </span>
                        </div>
                        <p className="text-[var(--text-secondary)]">{c.detail}</p>
                        {c.limitation && <p className="text-[11px] text-amber-300/80">Batasan: {c.limitation}</p>}
                      </div>
                    ))}
                  </div>
                  <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 space-y-2">
                    <div className="font-semibold text-violet-300">Keperluan Perkakasan & Kos (Menuju Skala ChatGPT)</div>
                    <p className="text-[11px] text-[var(--text-secondary)]">{ecoEval.hardwareBlueprint.currentTier}</p>
                    <ul className="space-y-1 text-[11px] text-[var(--text-secondary)]">
                      {ecoEval.hardwareBlueprint.chatgptScaleRequirements.map((req, i) => (
                        <li key={i}>
                          <b className="text-[var(--text-primary)]">{req.item}:</b> {req.spec} ({req.estNote})
                        </li>
                      ))}
                    </ul>
                    <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">{ecoEval.hardwareBlueprint.honestSummary}</p>
                  </div>
                </div>
              )}

              <form onSubmit={handleTrainFromWeb} className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
                <h3 className="font-display text-sm font-semibold">Belajar Topik Dari Web (Automatik)</h3>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    value={webTopic}
                    onChange={(e) => setWebTopic(e.target.value)}
                    placeholder="Contoh: Teori Relativiti, Sejarah Melaka, Blockchain..."
                    className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm focus:border-violet-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={trainingWeb || !webTopic.trim()}
                    className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-45 cursor-pointer whitespace-nowrap"
                  >
                    {trainingWeb ? 'Mempelajari...' : 'Belajar Sekarang'}
                  </button>
                </div>
              </form>

              <form onSubmit={handleTrainModel} className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
                <h3 className="font-display text-sm font-semibold">Latih Korpus Manual Model IMRAN</h3>
                <textarea
                  value={corpus}
                  onChange={(e) => setCorpus(e.target.value)}
                  rows={3}
                  placeholder="Tampal nota, artikel atau fakta sah untuk melatih model tempatan..."
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-sm focus:border-violet-500 focus:outline-none"
                />
                <button type="submit" className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white cursor-pointer">
                  Latih & Simpan Berat Model
                </button>
              </form>

              <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
                <div className="flex items-center gap-2 font-display text-sm font-semibold">
                  <Code2 className="w-4 h-4 text-violet-400" />
                  <span>Pengimbas Kualiti & Keselamatan Kod</span>
                </div>
                <textarea
                  value={codeSample}
                  onChange={(e) => setCodeSample(e.target.value)}
                  rows={4}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[#0c0b13] p-3 text-xs font-mono text-violet-100"
                />
                <button type="button" onClick={handleAnalyzeCode} className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-xs font-medium hover:border-violet-500 cursor-pointer">
                  Analisis Kod
                </button>
                {codeReport && (
                  <div className="rounded-xl bg-[var(--bg-elevated)] p-3 text-xs space-y-1">
                    <div className="font-semibold tabular-nums">Skor: {codeReport.score}/100 — {codeReport.summary}</div>
                    {codeReport.issues.map((i, idx) => (
                      <div key={idx} className="text-[var(--text-secondary)]">
                        [{i.severity.toUpperCase()}] {i.message}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {active === 'privacy' && (
            <div className="space-y-5">
              <label className="flex items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] p-4 cursor-pointer">
                <div>
                  <div className="text-sm font-medium">Pengekstrakan Memori Automatik</div>
                  <div className="text-xs text-[var(--text-secondary)]">Benarkan IMRAN mengingat nama, pilihan dan projek yang disebut dalam sembang.</div>
                </div>
                <input
                  type="checkbox"
                  checked={user.privacySettings.allowMemoryExtraction}
                  onChange={(e) =>
                    saveProfile({ privacySettings: { ...user.privacySettings, allowMemoryExtraction: e.target.checked } })
                  }
                  className="h-4 w-4 accent-violet-500"
                />
              </label>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleExportData}
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-sm hover:border-violet-500 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Eksport Semua Data (JSON)
                </button>
                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  className="inline-flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-sm text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  Padam Akaun & Data
                </button>
              </div>
            </div>
          )}

          {active === 'terms' && (
            <div className="space-y-3 text-sm text-[var(--text-secondary)] leading-relaxed">
              <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">Prinsip Kebebasan & Kos Operasi</h3>
              <p>IMRAN AI direka sebagai ekosistem kecerdasan buatan bebas yang tidak menghantar mesej pengguna kepada OpenAI, Anthropic, Gemini atau mana-mana API AI pihak ketiga.</p>
              <p>Semua perisian dan enjin teras menggunakan algoritma tempatan serta pustaka sumber terbuka. Namun secara jujur, operasi dunia sebenar tetap memerlukan perkakasan, storan, sambungan internet, domain dan pelayan (jika dihoskan secara dalam talian).</p>
              <p>Carian web automatik mematuhi `robots.txt` dan tidak mengakses rangkaian dalaman atau menyimpan maklumat tanpa kawalan pengguna.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
