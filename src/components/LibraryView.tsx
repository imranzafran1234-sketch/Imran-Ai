import { Download, FilePlus2, FileText, Trash2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { apiFetch, triggerBase64Download } from '../lib/api';
import type { LibraryFileItem } from '../types';

const FORMATS = ['pdf', 'docx', 'xlsx', 'pptx', 'csv', 'md', 'txt', 'html', 'css', 'js', 'json', 'zip'];

export const LibraryView: React.FC<{ onNotify: (msg: string) => void }> = ({ onNotify }) => {
  const [files, setFiles] = useState<LibraryFileItem[]>([]);
  const [filename, setFilename] = useState('laporan_imran');
  const [format, setFormat] = useState('pdf');
  const [title, setTitle] = useState('Ringkasan Projek IMRAN AI');
  const [content, setContent] = useState('1. Objektif utama ekosistem bebas\n2. Seni bina modul AI sendiri\n3. Langkah keselamatan dan privasi data');
  const [creating, setCreating] = useState(false);

  const loadFiles = async () => {
    const res = await apiFetch<{ files: LibraryFileItem[] }>('/api/library');
    setFiles(res.files);
  };

  useEffect(() => {
    loadFiles();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await apiFetch<{ file: { filename: string; mimeType: string; base64: string }; libraryEntry?: LibraryFileItem }>(
        '/api/files/create',
        {
          method: 'POST',
          body: JSON.stringify({ filename, format, content, title, saveToLibrary: true }),
        }
      );
      triggerBase64Download(res.file.filename, res.file.mimeType, res.file.base64);
      if (res.libraryEntry) setFiles((prev) => [res.libraryEntry!, ...prev]);
      onNotify(`Fail sebenar ${res.file.filename} dicipta dan dimuat turun.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal mencipta fail.');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string) => {
    await apiFetch(`/api/library/${id}`, { method: 'DELETE' });
    setFiles((prev) => prev.filter((f) => f.id !== id));
    onNotify('Fail dipadam daripada pustaka.');
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-semibold tracking-tight">Pustaka & Pencipta Fail</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Cipta fail sebenar dalam pelbagai format dokumen, helaian data, slaid, kod dan arkib ZIP terus daripada pelayan tempatan.
        </p>
      </div>

      <form onSubmit={handleCreate} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1">
            <label className="text-xs text-[var(--text-secondary)]">Nama Fail</label>
            <input
              value={filename}
              onChange={(e) => setFilename(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-[var(--text-secondary)]">Tajuk Dokumen</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-[var(--text-secondary)]">Format</label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm uppercase focus:border-violet-500 focus:outline-none"
            >
              {FORMATS.map((f) => (
                <option key={f} value={f}>
                  .{f.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
        </div>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={5}
          placeholder="Isi kandungan fail..."
          className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-sm font-mono focus:border-violet-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={creating}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-violet-600 px-5 py-2 text-sm font-medium text-white hover:bg-violet-500 disabled:opacity-45 cursor-pointer"
        >
          <FilePlus2 className="w-4 h-4" />
          {creating ? 'Mencipta Fail...' : `Cipta & Muat Turun .${format.toUpperCase()}`}
        </button>
      </form>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold">Fail Tersimpan</h2>
          <span className="text-xs text-[var(--text-secondary)] tabular-nums">{files.length} fail</span>
        </div>
        {files.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] py-12 text-center text-sm text-[var(--text-secondary)]">
            Belum ada fail tersimpan. Cipta fail pertama anda di atas.
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            {files.map((f) => (
              <div key={f.id} className="flex items-center gap-3 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600/15 text-violet-300 shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{f.name}</p>
                  <p className="text-xs text-[var(--text-secondary)] tabular-nums">
                    {f.format.toUpperCase()} · {Math.max(1, Math.round(f.size / 1024))} KB · {new Date(f.createdAt).toLocaleDateString('ms-MY')}
                  </p>
                </div>
                {f.dataUrl && (
                  <a
                    href={f.dataUrl}
                    download={f.name}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 text-xs hover:border-violet-500"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Muat Turun
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(f.id)}
                  className="rounded-lg p-2 text-[var(--text-secondary)] hover:text-rose-400 cursor-pointer"
                  aria-label="Padam fail"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
