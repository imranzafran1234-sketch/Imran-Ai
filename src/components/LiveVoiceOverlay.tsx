import { Mic, MicOff, Square, Volume2, X } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import {
  applyVoiceProfile,
  createSpeechRecognition,
  getVoiceProfile,
  IMRAN_VOICE_PROFILES,
  previewVoiceProfile,
  type SpeechRecognitionLike,
  type VoiceSyncState,
  stopSpeaking,
} from '../lib/voice';
import type { VoiceSettings } from '../types';

interface LiveVoiceOverlayProps {
  open: boolean;
  onClose: () => void;
  voiceSettings: VoiceSettings;
  onUpdateVoice: (next: VoiceSettings) => void;
  onSendLiveMessage: (text: string, onComplete: () => void) => void;
  isAiSpeaking: boolean;
  liveTranscript: string;
  syncState?: VoiceSyncState | null;
}

export const LiveVoiceOverlay: React.FC<LiveVoiceOverlayProps> = ({
  open,
  onClose,
  voiceSettings,
  onUpdateVoice,
  onSendLiveMessage,
  isAiSpeaking,
  liveTranscript,
  syncState,
}) => {
  const [listening, setListening] = useState(false);
  const [userHeard, setUserHeard] = useState('');
  const [status, setStatus] = useState('Bersedia mendengar');
  const [supported, setSupported] = useState(true);
  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const silenceRef = useRef<number | null>(null);
  const pendingRef = useRef('');

  useEffect(() => {
    if (!open) {
      recRef.current?.abort();
      recRef.current = null;
      stopSpeaking();
      setListening(false);
      return;
    }

    const rec = createSpeechRecognition();
    if (!rec) {
      setSupported(false);
      setStatus('Pelayar ini tidak menyokong pengecaman suara secara langsung.');
      return;
    }

    setSupported(true);
    rec.lang = 'ms-MY';
    rec.continuous = true;
    rec.interimResults = true;

    rec.onresult = (event) => {
      let interim = '';
      let finalText = '';
      for (let i = 0; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) finalText += res[0].transcript + ' ';
        else interim += res[0].transcript;
      }
      const combined = (finalText + interim).trim();
      if (!combined) return;
      // Interrupt AI speech naturally when user speaks
      stopSpeaking();
      setUserHeard(combined);
      pendingRef.current = combined;
      setStatus('Mendengar...');

      if (silenceRef.current) window.clearTimeout(silenceRef.current);
      silenceRef.current = window.setTimeout(() => {
        const toSend = pendingRef.current.trim();
        if (toSend.length >= 2) {
          pendingRef.current = '';
          setStatus('IMRAN sedang berfikir & bercakap serentak...');
          onSendLiveMessage(toSend, () => {
            setStatus('Mendengar semula...');
          });
        }
      }, 1400);
    };

    rec.onerror = () => {
      setStatus('Semak kebenaran mikrofon pelayar untuk perbualan berterusan.');
      setListening(false);
    };

    rec.onend = () => {
      if (open && listening) {
        try {
          rec.start();
        } catch {
          // ignore
        }
      }
    };

    recRef.current = rec;
    try {
      rec.start();
      setListening(true);
      setStatus('Mendengar secara berterusan...');
    } catch {
      setStatus('Tekan butang mikrofon untuk mula mendengar.');
    }

    return () => {
      if (silenceRef.current) window.clearTimeout(silenceRef.current);
      rec.abort();
      recRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  const toggleMic = () => {
    const rec = recRef.current;
    if (!rec) return;
    if (listening) {
      rec.stop();
      setListening(false);
      setStatus('Mikrofon dijeda');
    } else {
      try {
        rec.start();
        setListening(true);
        setStatus('Mendengar secara berterusan...');
      } catch {
        setStatus('Tidak dapat mengakses mikrofon.');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-[#09090d]/95 backdrop-blur-xl p-6">
      <div className="flex w-full max-w-2xl items-center justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">IMRAN Live Voice</h2>
          <p className="text-xs text-zinc-400">{status}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            stopSpeaking();
            onClose();
          }}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-zinc-300 hover:bg-white/10 hover:text-white cursor-pointer"
          aria-label="Tutup Live Voice"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Central voice orb / bars */}
      <div className="flex flex-col items-center gap-8 text-center max-w-xl w-full">
        <div className="relative flex h-44 w-44 items-center justify-center rounded-full border border-violet-400/25 bg-gradient-to-br from-violet-900/40 via-[#151126] to-black">
          <div className="flex items-center gap-1.5 h-16">
            {[0, 1, 2, 3, 4].map((idx) => (
              <span
                key={idx}
                style={{ animationDelay: `${idx * 0.14}s` }}
                className={`w-2 rounded-full bg-violet-400 transition-all ${
                  listening || isAiSpeaking ? 'h-14 imran-wave-bar' : 'h-3 opacity-50'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="space-y-3 min-h-[96px] w-full">
          {userHeard && (
            <p className="text-sm text-zinc-400">
              Anda: <span className="text-zinc-200">{userHeard}</span>
            </p>
          )}
          {syncState?.activeSegment ? (
            <div className="rounded-2xl border border-violet-500/40 bg-violet-950/35 px-4 py-3 space-y-2">
              <p className="text-base font-medium text-violet-100 leading-relaxed">
                {syncState.activeSegment}
              </p>
              <div className="flex items-center justify-between text-[11px] font-mono text-violet-300 tabular-nums">
                <span>
                  Sedang disebut: {Math.min(syncState.spokenIndex + 1, Math.max(1, syncState.totalSegments))}/{Math.max(1, syncState.totalSegments)}
                </span>
                {syncState.firstAudioMs !== null && (
                  <span>Mula suara: {syncState.firstAudioMs}ms</span>
                )}
              </div>
              <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-violet-400 transition-all duration-300"
                  style={{
                    width: `${Math.min(100, Math.round(((syncState.spokenIndex + 1) / Math.max(1, syncState.totalSegments)) * 100))}%`,
                  }}
                />
              </div>
            </div>
          ) : liveTranscript ? (
            <p className="text-base text-violet-200 leading-relaxed line-clamp-4">{liveTranscript}</p>
          ) : null}
          {!supported && (
            <p className="text-xs text-amber-300">
              Gunakan Chrome/Edge/Safari moden untuk mikrofon berterusan. Anda masih boleh guna teks & audio serentak.
            </p>
          )}
        </div>
      </div>

      {/* Bottom controls */}
      <div className="flex w-full max-w-xl flex-col gap-4">
        <div className="flex flex-col items-center gap-3 text-xs text-zinc-300">
          <div className="flex max-w-full items-center gap-1.5 overflow-x-auto pb-1">
            {IMRAN_VOICE_PROFILES.map((p) => {
              const active = getVoiceProfile(voiceSettings).id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    const next = applyVoiceProfile(voiceSettings, p.id);
                    onUpdateVoice(next);
                    previewVoiceProfile(p.id, voiceSettings);
                  }}
                  className={`shrink-0 rounded-lg px-3 py-1.5 font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-violet-600 text-white'
                      : 'bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {p.name}
                </button>
              );
            })}
          </div>
          <label className="flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-violet-400" />
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={voiceSettings.volume}
              onChange={(e) => onUpdateVoice({ ...voiceSettings, volume: Number(e.target.value) })}
              className="w-28 accent-violet-500"
            />
          </label>
        </div>

        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={toggleMic}
            className={`flex h-14 w-14 items-center justify-center rounded-full transition-colors cursor-pointer ${
              listening ? 'bg-violet-600 text-white' : 'bg-white/10 text-zinc-300'
            }`}
            aria-label={listening ? 'Jeda mikrofon' : 'Aktifkan mikrofon'}
          >
            {listening ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
          </button>
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              onClose();
            }}
            className="inline-flex h-14 items-center gap-2 rounded-full bg-rose-600/90 px-6 text-sm font-medium text-white hover:bg-rose-500 cursor-pointer"
          >
            <Square className="w-4 h-4 fill-current" />
            Tamat
          </button>
        </div>
      </div>
    </div>
  );
};
