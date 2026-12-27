import {
  ArrowUp,
  AudioLines,
  Download,
  GripHorizontal,
  Image as ImageIcon,
  Minimize2,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import React, { useRef, useState } from 'react';
import { apiFetch, streamChat } from '../lib/api';
import type { DeviceContextSnapshot } from '../lib/deviceContext';
import type { GeneratedImageItem, ImageStyle } from '../types';
import type { EdgeGlowStyle } from './EdgeGlowFrame';
import { MarkdownRenderer } from './MarkdownRenderer';

interface MiniMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  image?: GeneratedImageItem;
}

interface AssistantOverlayProps {
  open: boolean;
  minimized: boolean;
  glowStyle: EdgeGlowStyle;
  onChangeGlowStyle: (s: EdgeGlowStyle) => void;
  onOpen: () => void;
  onMinimize: () => void;
  onClose: () => void;
  onOpenLiveVoice: () => void;
  onOpenQuickSettings: () => void;
  onOpenPermissionModal: (pending?: string) => void;
  getDeviceContextIfNeeded: (query: string) => Promise<{ blocked: boolean; context: DeviceContextSnapshot | null }>;
  onNotify: (msg: string) => void;
}

export const AssistantOverlay: React.FC<AssistantOverlayProps> = ({
  open,
  minimized,
  glowStyle,
  onChangeGlowStyle,
  onOpen,
  onMinimize,
  onClose,
  onOpenLiveVoice,
  onOpenQuickSettings,
  onOpenPermissionModal,
  getDeviceContextIfNeeded,
  onNotify,
}) => {
  const [mode, setMode] = useState<'chat' | 'image'>('chat');
  const [input, setInput] = useState('');
  const [imageStyle, setImageStyle] = useState<ImageStyle>('logo');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<MiniMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Pembantu terapung IMRAN sedia membantu — **hantar mesej**, mula **Live Voice**, atau **buat gambar** terus di sini.',
    },
  ]);

  const [pos, setPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);

  const onDragStart = (e: React.PointerEvent) => {
    dragRef.current = { startX: e.clientX, startY: e.clientY, origX: pos.x, origY: pos.y };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onDragMove = (e: React.PointerEvent) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const maxOffset = Math.max(120, Math.min(window.innerWidth, window.innerHeight) * 0.45);
    setPos({
      x: Math.max(-maxOffset, Math.min(maxOffset, dragRef.current.origX + dx)),
      y: Math.max(-maxOffset, Math.min(maxOffset, dragRef.current.origY + dy)),
    });
  };

  const onDragEnd = () => {
    dragRef.current = null;
  };

  const handleSend = async () => {
    const q = input.trim();
    if (!q || busy) return;
    setInput('');

    if (mode === 'image') {
      setBusy(true);
      const userId = `u-${Date.now()}`;
      setMessages((m) => [...m, { id: userId, role: 'user', text: `Jana gambar (${imageStyle}): ${q}` }]);
      try {
        const res = await apiFetch<{ images?: GeneratedImageItem[]; image?: GeneratedImageItem }>('/api/images/generate', {
          method: 'POST',
          body: JSON.stringify({ prompt: q, style: imageStyle, count: 1 }),
        });
        const img = res.image || res.images?.[0];
        if (img) {
          setMessages((m) => [
            ...m,
            { id: `a-${Date.now()}`, role: 'assistant', text: `Siap — gambar vektor **${img.style}** telah dijana secara tempatan.`, image: img },
          ]);
        } else {
          onNotify('Tiada gambar dikembalikan oleh pelayan.');
        }
      } catch (err) {
        onNotify(err instanceof Error ? err.message : 'Gagal menjana gambar.');
      } finally {
        setBusy(false);
      }
      return;
    }

    const permCheck = await getDeviceContextIfNeeded(q);
    if (permCheck.blocked) {
      onOpenPermissionModal(q);
      setMessages((m) => [
        ...m,
        {
          id: `p-${Date.now()}`,
          role: 'assistant',
          text: 'Sila sahkan izin data peranti terlebih dahulu sebelum saya memeriksa maklumat telefon atau TV awak.',
        },
      ]);
      return;
    }

    setBusy(true);
    const uId = `u-${Date.now()}`;
    const aId = `a-${Date.now()}`;
    setMessages((m) => [...m, { id: uId, role: 'user', text: q }, { id: aId, role: 'assistant', text: '' }]);
    let accum = '';
    try {
      await streamChat(
        {
          message: q,
          deepThinking: false,
          deviceContext: permCheck.context,
        },
        {
          onDelta: (d) => {
            accum += d.text;
            setMessages((m) => m.map((item) => (item.id === aId ? { ...item, text: accum } : item)));
          },
          onDone: (d) => {
            const msgObj = d.message as { content?: string; generatedImages?: GeneratedImageItem[] };
            setMessages((m) =>
              m.map((item) =>
                item.id === aId
                  ? {
                      ...item,
                      text: msgObj?.content || accum,
                      image: msgObj?.generatedImages?.[0],
                    }
                  : item
              )
            );
          },
          onError: (err) => {
            setMessages((m) => m.map((item) => (item.id === aId ? { ...item, text: err } : item)));
          },
        }
      );
    } finally {
      setBusy(false);
    }
  };

  if (!open) return null;

  if (minimized) {
    return (
      <button
        type="button"
        onClick={onOpen}
        aria-label="Buka pembantu terapung IMRAN AI"
        title="Buka Pembantu Terapung"
        className="fixed bottom-24 right-4 z-[70] flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 via-fuchsia-600 to-cyan-500 text-white shadow-2xl shadow-violet-950/80 ring-2 ring-white/25 hover:scale-105 active:scale-95 transition-transform cursor-pointer"
      >
        <Sparkles className="w-6 h-6" />
      </button>
    );
  }

  return (
    <div
      className="fixed bottom-4 right-4 left-4 sm:left-auto z-[70] sm:w-[400px] max-w-[94vw] rounded-2xl border border-violet-400/35 bg-[#0f0e17]/95 text-[var(--text-primary)] shadow-2xl backdrop-blur-xl flex flex-col max-h-[78dvh]"
      style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)` }}
      role="region"
      aria-label="Tetingkap Terapung IMRAN AI"
    >
      {/* Drag header */}
      <div
        onPointerDown={onDragStart}
        onPointerMove={onDragMove}
        onPointerUp={onDragEnd}
        className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-3.5 py-2.5 cursor-grab active:cursor-grabbing touch-none select-none"
      >
        <div className="flex items-center gap-2 min-w-0">
          <GripHorizontal className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
          <span className="font-display text-sm font-semibold truncate">Pembantu IMRAN</span>
        </div>
        <div className="flex items-center gap-1 shrink-0" onPointerDown={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={onOpenQuickSettings}
            title="Panel Tetapan Pantas"
            aria-label="Panel Tetapan Pantas"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onMinimize}
            title="Kecilkan ke gelembung"
            aria-label="Kecilkan"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <Minimize2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            title="Tutup"
            aria-label="Tutup"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-rose-500/20 hover:text-rose-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mode actions */}
      <div className="flex items-center gap-1.5 px-3 py-2 border-b border-[var(--border-subtle)] overflow-x-auto">
        <button
          type="button"
          onClick={() => setMode('chat')}
          className={`min-h-[36px] rounded-lg px-3 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
            mode === 'chat' ? 'bg-violet-600 text-white' : 'bg-white/5 text-[var(--text-secondary)] hover:text-white'
          }`}
        >
          Mesej
        </button>
        <button
          type="button"
          onClick={() => setMode('image')}
          className={`min-h-[36px] inline-flex items-center gap-1.5 rounded-lg px-3 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
            mode === 'image' ? 'bg-violet-600 text-white' : 'bg-white/5 text-[var(--text-secondary)] hover:text-white'
          }`}
        >
          <ImageIcon className="w-3.5 h-3.5" />
          Buat Gambar
        </button>
        <button
          type="button"
          onClick={onOpenLiveVoice}
          className="min-h-[36px] inline-flex items-center gap-1.5 rounded-lg px-3 text-xs font-medium bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <AudioLines className="w-3.5 h-3.5" />
          Live Voice
        </button>
        <select
          aria-label="Warna hujung skrin"
          value={glowStyle}
          onChange={(e) => onChangeGlowStyle(e.target.value as EdgeGlowStyle)}
          className="ml-auto min-h-[36px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 text-xs text-[var(--text-primary)] cursor-pointer shrink-0"
        >
          <option value="rainbow">Pelangi</option>
          <option value="violet">Ungu</option>
          <option value="cyan">Sian</option>
          <option value="off">Tiada</option>
        </select>
      </div>

      {/* Mini stream */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5 min-h-[160px] max-h-[360px]">
        {messages.map((m) => (
          <div key={m.id} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
            <div
              className={`max-w-[92%] rounded-xl px-3 py-2 text-xs leading-relaxed ${
                m.role === 'user'
                  ? 'bg-violet-600 text-white'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
              }`}
            >
              {m.role === 'user' ? (
                m.text
              ) : m.text ? (
                <MarkdownRenderer content={m.text} />
              ) : (
                <span className="text-[var(--text-secondary)]">Berfikir...</span>
              )}
              {m.image && (
                <div className="mt-2 space-y-1.5">
                  <img
                    src={m.image.svgDataUrl}
                    alt={m.image.prompt}
                    referrerPolicy="no-referrer"
                    className="w-full rounded-lg border border-[var(--border-subtle)] aspect-[4/3] object-cover"
                  />
                  <a
                    href={m.image.svgDataUrl}
                    download={`imran_${m.image.style}_${m.image.seed}.svg`}
                    className="inline-flex items-center gap-1 text-[11px] text-violet-300 hover:underline"
                  >
                    <Download className="w-3 h-3" />
                    Muat turun gambar
                  </a>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="border-t border-[var(--border-subtle)] p-2.5 space-y-2">
        {mode === 'image' && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {(['logo', 'poster', 'anime', 'ilustrasi', 'karakter', 'produk'] as ImageStyle[]).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setImageStyle(st)}
                className={`rounded-md px-2 py-1 text-[11px] capitalize cursor-pointer whitespace-nowrap shrink-0 ${
                  imageStyle === st ? 'bg-violet-600/30 text-violet-200' : 'text-[var(--text-secondary)] hover:bg-white/5'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        )}
        <div className="flex items-center gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder={mode === 'image' ? 'Huraikan gambar yang nak dijana...' : 'Tanya atau beri arahan...'}
            className="flex-1 min-w-0 min-h-[42px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 text-xs focus:border-violet-500 focus:outline-none"
          />
          <button
            type="button"
            disabled={busy || !input.trim()}
            onClick={handleSend}
            aria-label="Hantar"
            className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white hover:bg-violet-500 disabled:opacity-40 cursor-pointer"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
