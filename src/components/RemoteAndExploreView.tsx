import { ArrowUpRight, CheckCircle2, Cloud, Play, Trash2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';
import type { RemoteTaskItem } from '../types';

export const RemoteView: React.FC<{ onNotify: (msg: string) => void }> = ({ onNotify }) => {
  const [tasks, setTasks] = useState<RemoteTaskItem[]>([]);
  const [title, setTitle] = useState('');
  const [goal, setGoal] = useState('');
  const [running, setRunning] = useState(false);

  const loadTasks = async () => {
    const res = await apiFetch<{ tasks: RemoteTaskItem[] }>('/api/remote-tasks');
    setTasks(res.tasks);
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleRun = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !goal.trim()) return;
    setRunning(true);
    try {
      const res = await apiFetch<{ task: RemoteTaskItem }>('/api/remote-tasks', {
        method: 'POST',
        body: JSON.stringify({ title, goal }),
      });
      setTasks((prev) => [res.task, ...prev]);
      setTitle('');
      setGoal('');
      onNotify('Tugasan ejen dirancang dan dijalankan secara tempatan.');
    } finally {
      setRunning(false);
    }
  };

  const handleDelete = async (id: string) => {
    await apiFetch(`/api/remote-tasks/${id}`, { method: 'DELETE' });
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-semibold tracking-tight">Tugasan Jarak Jauh & Ejen</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Rancang tugasan automasi melalui IMRAN Agent Engine. Pelaksanaan container/VM luar memerlukan pelayan awan milik sendiri yang disambungkan secara berasingan.
        </p>
      </div>

      <form onSubmit={handleRun} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Tajuk tugasan (cth: Sediakan pelan ujian keselamatan)"
          className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm focus:border-violet-500 focus:outline-none"
        />
        <textarea
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          rows={2}
          placeholder="Terangkan matlamat ejen..."
          className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-sm focus:border-violet-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={running || !title.trim() || !goal.trim()}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-violet-600 px-4 text-sm font-medium text-white hover:bg-violet-500 disabled:opacity-45 cursor-pointer"
        >
          <Play className="w-4 h-4" />
          {running ? 'Menjalankan...' : 'Jalankan Tugasan Ejen'}
        </button>
      </form>

      <div className="space-y-3">
        {tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-subtle)] py-14 text-center space-y-2">
            <Cloud className="w-8 h-8 text-[var(--text-secondary)]" />
            <p className="text-sm text-[var(--text-secondary)]">Tiada tugasan ejen lagi.</p>
          </div>
        ) : (
          tasks.map((t) => (
            <div key={t.id} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-semibold">{t.title}</h3>
                  <p className="text-xs text-[var(--text-secondary)]">{t.goal}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(t.id)}
                  className="p-2 text-[var(--text-secondary)] hover:text-rose-400 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2">
                {t.steps.map((s, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs">
                    <CheckCircle2 className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-medium text-[var(--text-primary)]">{s.label}</div>
                      <div className="text-[var(--text-secondary)]">{s.output}</div>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-[var(--text-secondary)] border-t border-[var(--border-subtle)] pt-2">{t.infraNote}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const EXPLORE_CARDS = [
  {
    title: 'Penaakulan & Matematik',
    desc: 'Uji enjin penaakulan langkah demi langkah dengan pengiraan selamat tanpa eval().',
    image: '/src/assets/images/explore_reasoning_art_1798204950363.jpg',
    prompt: 'Selesaikan persamaan x^2 - 5x + 6 = 0 dengan langkah lengkap',
  },
  {
    title: 'Studio Vektor Kreatif',
    desc: 'Jana logo, poster, karakter, atau ilustrasi vektor tempatan terus dalam sembang.',
    image: '/src/assets/images/explore_creative_art_1798204950449.jpg',
    prompt: 'Lukis logo minimalis bertema ungu untuk projek teknologi IMRAN',
  },
  {
    title: 'Kod & Sandbox Selamat',
    desc: 'Bina kalkulator web, permainan mini HTML5 atau analisis isu keselamatan kod.',
    image: '/src/assets/images/explore_code_art_1798204949936.jpg',
    prompt: 'Bina kalkulator web moden yang selamat tanpa eval',
  },
];

const QUICK_TEMPLATES = [
  { title: 'Kuiz Interaktif', prompt: 'Buat satu kuiz sains interaktif untuk saya' },
  { title: 'Soalan Betul / Salah', prompt: 'Bagi saya satu soalan betul atau salah' },
  { title: 'Soalan Terbuka', prompt: 'Tanya saya satu soalan terbuka untuk uji kefahaman' },
  { title: 'Teka-teki', prompt: 'Jom main teka-teki santai' },
  { title: 'Pengembaraan Teks', prompt: 'Mulakan permainan pengembaraan teks' },
  { title: 'Susun Perkataan', prompt: 'Jom main permainan perkataan' },
  { title: 'Carta Visual', prompt: 'Paparkan carta perbandingan keupayaan IMRAN AI' },
  { title: 'Peta Malaysia', prompt: 'Tunjukkan peta interaktif Malaysia' },
  { title: 'Cipta Fail PDF', prompt: 'Cipta fail PDF ringkasan projek IMRAN AI' },
];

export const ExploreView: React.FC<{ onLaunchPrompt: (prompt: string) => void }> = ({ onLaunchPrompt }) => {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 p-4 sm:p-6 lg:p-8">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-semibold tracking-tight">Teroka Ekosistem IMRAN AI</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Templat interaktif, permainan dalam chat, alat pencipta fail dan enjin bebas yang boleh terus dicuba sekarang.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {EXPLORE_CARDS.map((card) => (
          <button
            key={card.title}
            type="button"
            onClick={() => onLaunchPrompt(card.prompt)}
            className="group text-left rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden hover:border-violet-500/60 transition-colors cursor-pointer flex flex-col"
          >
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#0c0a14]">
              <img
                src={card.image}
                alt={card.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div className="p-4 space-y-1.5 flex-1">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-semibold">{card.title}</h2>
                <ArrowUpRight className="w-4 h-4 text-violet-400 shrink-0" />
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{card.desc}</p>
            </div>
          </button>
        ))}
      </div>

      <div className="space-y-3">
        <h2 className="font-display text-lg font-semibold">Templat Pantas Dalam Sembang</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {QUICK_TEMPLATES.map((tpl) => (
            <button
              key={tpl.title}
              type="button"
              onClick={() => onLaunchPrompt(tpl.prompt)}
              className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-left text-sm hover:border-violet-500/60 transition-colors cursor-pointer"
            >
              <span className="font-medium text-[var(--text-primary)]">{tpl.title}</span>
              <ArrowUpRight className="w-4 h-4 text-[var(--text-secondary)]" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
