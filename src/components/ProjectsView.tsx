import { FolderKanban, MessageSquarePlus, Plus, Trash2 } from 'lucide-react';
import React, { useState } from 'react';
import { apiFetch } from '../lib/api';
import type { Conversation, ProjectItem } from '../types';

interface ProjectsViewProps {
  projects: ProjectItem[];
  chats: Conversation[];
  onRefresh: () => void;
  onStartProjectChat: (projectId: string) => void;
  onNotify: (msg: string) => void;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  projects,
  chats,
  onRefresh,
  onStartProjectChat,
  onNotify,
}) => {
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [instructions, setInstructions] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await apiFetch('/api/projects', {
      method: 'POST',
      body: JSON.stringify({ name, description: desc, instructions }),
    });
    setName('');
    setDesc('');
    setInstructions('');
    onRefresh();
    onNotify('Projek baharu dicipta.');
  };

  const handleDelete = async (id: string) => {
    await apiFetch(`/api/projects/${id}`, { method: 'DELETE' });
    onRefresh();
    onNotify('Projek dipadam.');
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-semibold tracking-tight">Ruang Projek</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Asingkan perbualan, memori projek dan arahan khusus mengikut setiap projek supaya kerja lebih tersusun.
        </p>
      </div>

      <form onSubmit={handleCreate} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama projek baharu"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm focus:border-violet-500 focus:outline-none"
          />
          <input
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Penerangan ringkas"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm focus:border-violet-500 focus:outline-none"
          />
        </div>
        <textarea
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
          rows={2}
          placeholder="Arahan projek (pilihan)..."
          className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-sm focus:border-violet-500 focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-violet-600 px-4 text-sm font-medium text-white hover:bg-violet-500 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Cipta Projek
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {projects.map((p) => {
          const linkedChats = chats.filter((c) => c.projectId === p.id).length;
          return (
            <div key={p.id} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600/15 text-violet-300">
                    <FolderKanban className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-semibold">{p.name}</h3>
                    <p className="text-xs text-[var(--text-secondary)] tabular-nums">{linkedChats} perbualan</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(p.id)}
                  className="p-2 text-[var(--text-secondary)] hover:text-rose-400 cursor-pointer"
                  aria-label="Padam projek"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-[var(--text-secondary)]">{p.description || 'Tiada penerangan.'}</p>
              {p.instructions && <p className="text-xs text-[var(--text-secondary)]/80">Arahan: {p.instructions}</p>}
              <button
                type="button"
                onClick={() => onStartProjectChat(p.id)}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-medium hover:border-violet-500 cursor-pointer"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" />
                Mula Chat Dalam Projek Ini
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
