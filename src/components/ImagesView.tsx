import { Download, Image as ImageIcon, Search, SlidersHorizontal, Trash2, Upload, Wand2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';
import type { GeneratedImageItem, ImageStyle } from '../types';

const STYLES: { id: ImageStyle; label: string }[] = [
  { id: 'logo', label: 'Logo' },
  { id: 'karakter', label: 'Karakter' },
  { id: 'anime', label: 'Anime' },
  { id: 'realistik', label: 'Realistik' },
  { id: 'poster', label: 'Poster' },
  { id: 'ilustrasi', label: 'Ilustrasi' },
  { id: 'produk', label: 'Produk' },
];

export const ImagesView: React.FC<{ onNotify: (msg: string) => void }> = ({ onNotify }) => {
  const [images, setImages] = useState<GeneratedImageItem[]>([]);
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState<ImageStyle>('logo');
  const [count, setCount] = useState(2);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<GeneratedImageItem | null>(null);
  const [hue, setHue] = useState(0);
  const [bright, setBright] = useState(100);
  const [contrast, setContrast] = useState(100);

  const loadImages = async (q = '') => {
    try {
      const res = await apiFetch<{ images: GeneratedImageItem[] }>(`/api/images?q=${encodeURIComponent(q)}`);
      setImages(res.images);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal memuat gambar.');
    }
  };

  useEffect(() => {
    loadImages(search);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const res = await apiFetch<{ images: GeneratedImageItem[] }>('/api/images/generate', {
        method: 'POST',
        body: JSON.stringify({ prompt, style, count }),
      });
      setImages((prev) => [...res.images, ...prev]);
      setPrompt('');
      onNotify(`${res.images.length} karya imej berjaya dijana.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal menjana imej.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || '');
      try {
        const res = await apiFetch<{ image: GeneratedImageItem }>('/api/images/save', {
          method: 'POST',
          body: JSON.stringify({ prompt: file.name, svgDataUrl: dataUrl, source: 'uploaded' }),
        });
        setImages((prev) => [res.image, ...prev]);
        onNotify('Gambar dimuat naik ke galeri.');
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Gagal memuat naik gambar.');
      }
    };
    reader.readAsDataURL(file);
  };

  const saveEditedCopy = () => {
    if (!editing) return;
    const img = new Image();
    img.onload = async () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || 800;
      canvas.height = img.naturalHeight || 600;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.filter = `hue-rotate(${hue}deg) brightness(${bright}%) contrast(${contrast}%)`;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const outUrl = canvas.toDataURL('image/png');
      try {
        const res = await apiFetch<{ image: GeneratedImageItem }>('/api/images/save', {
          method: 'POST',
          body: JSON.stringify({
            prompt: `${editing.prompt} (Suntingan)`,
            style: editing.style,
            svgDataUrl: outUrl,
            width: canvas.width,
            height: canvas.height,
            source: 'edited',
          }),
        });
        setImages((prev) => [res.image, ...prev]);
        setEditing(null);
        setHue(0);
        setBright(100);
        setContrast(100);
        onNotify('Suntingan gambar disimpan.');
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Gagal menyimpan suntingan.');
      }
    };
    img.src = editing.svgDataUrl;
  };

  const handleDelete = async (id: string) => {
    await apiFetch(`/api/images/${id}`, { method: 'DELETE' });
    setImages((prev) => prev.filter((i) => i.id !== id));
    onNotify('Imej dipadam.');
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-semibold tracking-tight">Studio Imej IMRAN</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Penjana grafik vektor & prosedural tempatan tanpa API penjana imej pihak ketiga. Model difusi fotorealistik tempatan memerlukan GPU khusus dan belum diaktifkan.
        </p>
      </div>

      <form onSubmit={handleGenerate} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Contoh: Logo futuristik warna ungu untuk studio muzik..."
            className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm focus:border-violet-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-500 disabled:opacity-45 cursor-pointer whitespace-nowrap"
          >
            <Wand2 className="w-4 h-4" />
            {loading ? 'Menjana...' : 'Jana Imej'}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {STYLES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStyle(s.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  style === s.id
                    ? 'bg-violet-600 text-white'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)]">
            <label className="flex items-center gap-2">
              <span>Variasi</span>
              <select
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 text-xs text-[var(--text-primary)]"
              >
                {[1, 2, 3, 4].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <label className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 cursor-pointer hover:border-violet-500 text-[var(--text-primary)]">
              <Upload className="w-3.5 h-3.5" />
              <span>Muat Naik</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleUpload(f);
                  e.target.value = '';
                }}
              />
            </label>
          </div>
        </div>
      </form>

      <div className="flex items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari gambar dalam galeri..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 pl-9 pr-3 text-sm focus:border-violet-500 focus:outline-none"
          />
        </div>
        <span className="text-xs text-[var(--text-secondary)] tabular-nums whitespace-nowrap">{images.length} imej</span>
      </div>

      {images.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-subtle)] py-16 text-center space-y-2">
          <ImageIcon className="w-8 h-8 text-[var(--text-secondary)]" />
          <p className="text-sm font-medium text-[var(--text-primary)]">Belum ada gambar dalam galeri</p>
          <p className="text-xs text-[var(--text-secondary)]">Taip arahan di atas untuk menjana karya vektor tempatan atau muat naik gambar sendiri.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {images.map((img) => (
            <div key={img.id} className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden flex flex-col">
              <div className="aspect-[4/3] bg-[#0c0a14] overflow-hidden">
                <img src={img.svgDataUrl} alt={img.prompt} className="h-full w-full object-cover" />
              </div>
              <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)] line-clamp-1">{img.prompt}</p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {img.style} · {img.source}
                  </p>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setEditing(img)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs hover:border-violet-500 cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3 h-3" />
                    Sunting
                  </button>
                  <a
                    href={img.svgDataUrl}
                    download={`imran_${img.style}_${img.seed}.${img.svgDataUrl.startsWith('data:image/svg') ? 'svg' : 'png'}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs hover:border-violet-500"
                  >
                    <Download className="w-3 h-3" />
                    Simpan
                  </a>
                  <button
                    type="button"
                    onClick={() => handleDelete(img.id)}
                    className="ml-auto rounded-lg p-1.5 text-[var(--text-secondary)] hover:text-rose-400 cursor-pointer"
                    aria-label="Padam imej"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 space-y-4">
            <h3 className="font-display text-base font-semibold">Sunting Gambar</h3>
            <div className="aspect-[4/3] overflow-hidden rounded-xl bg-black">
              <img
                src={editing.svgDataUrl}
                alt={editing.prompt}
                style={{ filter: `hue-rotate(${hue}deg) brightness(${bright}%) contrast(${contrast}%)` }}
                className="h-full w-full object-contain"
              />
            </div>
            <div className="space-y-2.5 text-xs">
              <label className="flex items-center gap-3">
                <span className="w-24 text-[var(--text-secondary)]">Warna (Hue)</span>
                <input type="range" min={-180} max={180} value={hue} onChange={(e) => setHue(Number(e.target.value))} className="flex-1 accent-violet-500" />
                <span className="w-10 text-right font-mono tabular-nums">{hue}°</span>
              </label>
              <label className="flex items-center gap-3">
                <span className="w-24 text-[var(--text-secondary)]">Kecerahan</span>
                <input type="range" min={50} max={160} value={bright} onChange={(e) => setBright(Number(e.target.value))} className="flex-1 accent-violet-500" />
                <span className="w-10 text-right font-mono tabular-nums">{bright}%</span>
              </label>
              <label className="flex items-center gap-3">
                <span className="w-24 text-[var(--text-secondary)]">Kontras</span>
                <input type="range" min={50} max={180} value={contrast} onChange={(e) => setContrast(Number(e.target.value))} className="flex-1 accent-violet-500" />
                <span className="w-10 text-right font-mono tabular-nums">{contrast}%</span>
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(null)} className="rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-sm cursor-pointer">
                Batal
              </button>
              <button type="button" onClick={saveEditedCopy} className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white cursor-pointer">
                Simpan Salinan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
