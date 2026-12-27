import { Brain, Plus, ShieldAlert, ShieldCheck, Trash2, Upload } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';
import type { MemoryItem, SkillItem } from '../types';

export const CustomizeView: React.FC<{ onNotify: (msg: string) => void }> = ({ onNotify }) => {
  const [tab, setTab] = useState<'memory' | 'skills'>('memory');
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [memQuery, setMemQuery] = useState('');
  const [newMem, setNewMem] = useState('');
  const [memCategory, setMemCategory] = useState<MemoryItem['category']>('preference');

  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [skillName, setSkillName] = useState('');
  const [skillDesc, setSkillDesc] = useState('');
  const [skillInstr, setSkillInstr] = useState('');
  const [zipLoading, setZipLoading] = useState(false);

  const loadMemories = async (q = '') => {
    const res = await apiFetch<{ memories: MemoryItem[] }>(`/api/memories?q=${encodeURIComponent(q)}`);
    setMemories(res.memories);
  };

  const loadSkills = async () => {
    const res = await apiFetch<{ skills: SkillItem[] }>('/api/skills');
    setSkills(res.skills);
  };

  useEffect(() => {
    loadMemories(memQuery);
  }, [memQuery]);

  useEffect(() => {
    loadSkills();
  }, []);

  const addMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMem.trim()) return;
    await apiFetch('/api/memories', {
      method: 'POST',
      body: JSON.stringify({ content: newMem, category: memCategory, importance: 4 }),
    });
    setNewMem('');
    loadMemories(memQuery);
    onNotify('Memori disimpan ke IMRAN Memory Engine.');
  };

  const deleteMemory = async (id: string) => {
    await apiFetch(`/api/memories/${id}`, { method: 'DELETE' });
    setMemories((prev) => prev.filter((m) => m.id !== id));
    onNotify('Memori dipadam.');
  };

  const addSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillName.trim()) return;
    const res = await apiFetch<{ skill: SkillItem }>('/api/skills', {
      method: 'POST',
      body: JSON.stringify({ name: skillName, description: skillDesc, instructions: skillInstr }),
    });
    setSkills((prev) => [res.skill, ...prev]);
    setSkillName('');
    setSkillDesc('');
    setSkillInstr('');
    onNotify(`Skill "${res.skill.name}" berjaya ditambah.`);
  };

  const handleZipSkill = (file: File) => {
    setZipLoading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const result = String(reader.result || '');
        const base64 = result.includes(',') ? result.split(',')[1] : result;
        const res = await apiFetch<{ skill: SkillItem }>('/api/skills', {
          method: 'POST',
          body: JSON.stringify({ name: skillName || file.name.replace(/\.zip$/i, ''), description: skillDesc, zipBase64: base64 }),
        });
        setSkills((prev) => [res.skill, ...prev]);
        onNotify(
          res.skill.securityReport.safe
            ? `ZIP diperiksa selamat (${res.skill.securityReport.score}/100) & ditambah.`
            : `ZIP diperiksa dengan amaran keselamatan — dihalang daripada aktif secara automatik.`
        );
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Gagal memeriksa fail ZIP.');
      } finally {
        setZipLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const toggleSkill = async (s: SkillItem) => {
    try {
      const res = await apiFetch<{ skill: SkillItem }>(`/api/skills/${s.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ enabled: !s.enabled }),
      });
      setSkills((prev) => prev.map((x) => (x.id === s.id ? res.skill : x)));
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Tidak dapat menukar status skill.');
    }
  };

  const deleteSkill = async (id: string) => {
    await apiFetch(`/api/skills/${id}`, { method: 'DELETE' });
    setSkills((prev) => prev.filter((s) => s.id !== id));
    onNotify('Skill dipadam.');
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-semibold tracking-tight">Sesuaikan: Memori & Kemahiran</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Urus memori jangka panjang serta tambah skill tersuai atau fail ZIP yang diimbas keselamatan terlebih dahulu.
          </p>
        </div>
        <div className="flex items-center gap-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-1">
          <button
            type="button"
            onClick={() => setTab('memory')}
            className={`rounded-lg px-4 py-2 text-xs font-medium cursor-pointer ${
              tab === 'memory' ? 'bg-violet-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            Memori ({memories.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('skills')}
            className={`rounded-lg px-4 py-2 text-xs font-medium cursor-pointer ${
              tab === 'skills' ? 'bg-violet-600 text-white' : 'text-[var(--text-secondary)]'
            }`}
          >
            Kemahiran / Skills ({skills.length})
          </button>
        </div>
      </div>

      {tab === 'memory' ? (
        <div className="space-y-5">
          <form onSubmit={addMemory} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                value={newMem}
                onChange={(e) => setNewMem(e.target.value)}
                placeholder="Contoh: Saya sedang membina aplikasi mudah alih menggunakan React dan Node.js."
                className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm focus:border-violet-500 focus:outline-none"
              />
              <select
                value={memCategory}
                onChange={(e) => setMemCategory(e.target.value as MemoryItem['category'])}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm"
              >
                <option value="preference">Pilihan</option>
                <option value="project">Projek</option>
                <option value="identity">Identiti</option>
                <option value="instruction">Arahan</option>
                <option value="fact">Fakta</option>
              </select>
              <button
                type="submit"
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 text-sm font-medium text-white hover:bg-violet-500 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                Simpan
              </button>
            </div>
          </form>

          <input
            value={memQuery}
            onChange={(e) => setMemQuery(e.target.value)}
            placeholder="Cari memori tersimpan..."
            className="w-full max-w-sm rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm focus:border-violet-500 focus:outline-none"
          />

          <div className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            {memories.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center space-y-2">
                <Brain className="w-7 h-7 text-[var(--text-secondary)]" />
                <p className="text-sm text-[var(--text-secondary)]">Tiada memori disimpan lagi. IMRAN juga belajar apabila awak kata "ingat ini..." dalam chat.</p>
              </div>
            ) : (
              memories.map((m) => (
                <div key={m.id} className="flex items-start gap-3 p-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-[var(--text-primary)]">{m.content}</p>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      {m.category} · {new Date(m.updatedAt).toLocaleDateString('ms-MY')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteMemory(m.id)}
                    className="rounded-lg p-2 text-[var(--text-secondary)] hover:text-rose-400 cursor-pointer"
                    aria-label="Padam memori"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <form onSubmit={addSkill} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                value={skillName}
                onChange={(e) => setSkillName(e.target.value)}
                placeholder="Nama skill (cth: Pakar Ringkasan Buku)"
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm focus:border-violet-500 focus:outline-none"
              />
              <input
                value={skillDesc}
                onChange={(e) => setSkillDesc(e.target.value)}
                placeholder="Penerangan ringkas"
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm focus:border-violet-500 focus:outline-none"
              />
            </div>
            <textarea
              value={skillInstr}
              onChange={(e) => setSkillInstr(e.target.value)}
              rows={2}
              placeholder="Arahan dalaman untuk skill ini..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-sm focus:border-violet-500 focus:outline-none"
            />
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-violet-600 px-4 text-sm font-medium text-white hover:bg-violet-500 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Tambah Skill
              </button>
              <label className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[var(--border-subtle)] px-4 text-sm cursor-pointer hover:border-violet-500">
                <Upload className="w-4 h-4" />
                <span>{zipLoading ? 'Mengimbas ZIP...' : 'Muat Naik Fail ZIP (Imbasan Selamat)'}</span>
                <input
                  type="file"
                  accept=".zip,application/zip"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleZipSkill(f);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {skills.map((s) => (
              <div key={s.id} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">{s.name}</h3>
                    <p className="text-xs text-[var(--text-secondary)]">
                      v{s.version} · {s.files.length} fail · Skor keselamatan {s.securityReport.score}/100
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleSkill(s)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                      s.enabled ? 'bg-violet-600 text-white' : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {s.enabled ? 'Aktif' : 'Nyahaktif'}
                  </button>
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{s.description}</p>
                <div className="flex items-center justify-between text-xs pt-1 border-t border-[var(--border-subtle)]">
                  <span className={`inline-flex items-center gap-1.5 ${s.securityReport.safe ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {s.securityReport.safe ? <ShieldCheck className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
                    {s.securityReport.safe ? 'Lulus imbasan selamat' : `${s.securityReport.blockedItems.length} isu disekat`}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteSkill(s.id)}
                    className="text-[var(--text-secondary)] hover:text-rose-400 cursor-pointer"
                  >
                    Padam
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
