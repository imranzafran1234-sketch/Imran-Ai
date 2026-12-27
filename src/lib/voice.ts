import type { VoiceProfileId, VoiceSettings, VoiceToneMode } from '../types';

export interface VoiceCharacterProfile {
  id: VoiceProfileId;
  name: string;
  badge: string;
  description: string;
  gender: 'male' | 'female';
  toneMode: VoiceToneMode;
  pitch: number;
  rate: number;
  pauseMs: number;
  pitchJitter: number;
  sampleLine: string;
}

export const IMRAN_VOICE_PROFILES: VoiceCharacterProfile[] = [
  {
    id: 'berat',
    name: 'Berat',
    badge: 'Bass Dalam',
    description: 'Nada sangat rendah, penuh dan berwibawa.',
    gender: 'male',
    toneMode: 'deep',
    pitch: 0.50,
    rate: 0.88,
    pauseMs: 260,
    pitchJitter: 0.02,
    sampleLine: 'Hai. Ini ialah suara berat dan dalam IMRAN AI. Tenang, mantap, dan bersedia membantu anda.',
  },
  {
    id: 'garau',
    name: 'Garau',
    badge: 'Bariton',
    description: 'Hangat dan matang seperti penyampai radio.',
    gender: 'male',
    toneMode: 'deep',
    pitch: 0.68,
    rate: 0.94,
    pauseMs: 200,
    pitchJitter: 0.04,
    sampleLine: 'Salam sejahtera. Saya IMRAN dengan gaya bariton yang matang dan jelas.',
  },
  {
    id: 'sinematik',
    name: 'Sinematik',
    badge: 'Pencerita',
    description: 'Dalam, perlahan dan dramatik dengan jeda luas.',
    gender: 'male',
    toneMode: 'dramatic',
    pitch: 0.46,
    rate: 0.76,
    pauseMs: 420,
    pitchJitter: 0.03,
    sampleLine: 'Dalam dunia ilmu yang luas... setiap soalan membuka pintu baharu. Mari kita terokai bersama.',
  },
  {
    id: 'santai',
    name: 'Santai',
    badge: 'Semula Jadi',
    description: 'Mesra, ringan dan gaya perbualan harian.',
    gender: 'male',
    toneMode: 'natural',
    pitch: 0.96,
    rate: 1.02,
    pauseMs: 130,
    pitchJitter: 0.05,
    sampleLine: 'Hai! Apa khabar hari ini? Saya IMRAN, sedia borak santai dan bantu apa saja.',
  },
  {
    id: 'ceria',
    name: 'Ceria',
    badge: 'Bertenaga',
    description: 'Pantas, cerah dan penuh semangat.',
    gender: 'male',
    toneMode: 'energetic',
    pitch: 1.24,
    rate: 1.16,
    pauseMs: 80,
    pitchJitter: 0.07,
    sampleLine: 'Yey! Jom kita siapkan tugasan hari ini dengan pantas dan penuh idea hebat!',
  },
  {
    id: 'robotik',
    name: 'Robotik',
    badge: 'Futuristik',
    description: 'Nada datar, mekanikal dan ritma tersusun.',
    gender: 'male',
    toneMode: 'robotic',
    pitch: 0.62,
    rate: 1.06,
    pauseMs: 120,
    pitchJitter: 0,
    sampleLine: 'Sistem suara robotik aktif. Semua modul tempatan bersedia menerima arahan anda.',
  },
  {
    id: 'lembut',
    name: 'Lembut',
    badge: 'Menenangkan',
    description: 'Halus, perlahan dan penuh ketenangan.',
    gender: 'female',
    toneMode: 'calm',
    pitch: 1.06,
    rate: 0.88,
    pauseMs: 260,
    pitchJitter: 0.03,
    sampleLine: 'Hai... ambil masa anda dengan tenang. Saya di sini sedia mendengar dan membantu.',
  },
  {
    id: 'profesional',
    name: 'Profesional',
    badge: 'Studio',
    description: 'Kemas, jelas dan sesuai untuk pembentangan.',
    gender: 'female',
    toneMode: 'natural',
    pitch: 0.95,
    rate: 1.0,
    pauseMs: 170,
    pitchJitter: 0.02,
    sampleLine: 'Selamat datang. Ini ialah suara studio profesional untuk penerangan yang tepat dan tersusun.',
  },
  {
    id: 'halus',
    name: 'Halus',
    badge: 'Tinggi & Muda',
    description: 'Ringan, lincah dan ceria.',
    gender: 'female',
    toneMode: 'energetic',
    pitch: 1.42,
    rate: 1.08,
    pauseMs: 100,
    pitchJitter: 0.06,
    sampleLine: 'Hai semua! Seronok dapat bersembang dengan anda hari ini. Nak mula dari mana?',
  },
];

export function getVoiceProfile(settings: VoiceSettings): VoiceCharacterProfile {
  if (settings.profileId) {
    const found = IMRAN_VOICE_PROFILES.find((p) => p.id === settings.profileId);
    if (found) return found;
  }
  return settings.gender === 'female' ? IMRAN_VOICE_PROFILES[7] : IMRAN_VOICE_PROFILES[1];
}

export function applyVoiceProfile(settings: VoiceSettings, profileId: VoiceProfileId): VoiceSettings {
  const profile = IMRAN_VOICE_PROFILES.find((p) => p.id === profileId) || IMRAN_VOICE_PROFILES[1];
  return {
    ...settings,
    profileId: profile.id,
    toneMode: profile.toneMode,
    pauseMs: profile.pauseMs,
    gender: profile.gender,
    pitch: profile.pitch,
    rate: profile.rate,
  };
}

export function cleanTextForSpeech(raw: string): string {
  return raw
    .replace(/```[\s\S]*?```/g, ' kod disediakan ')
    .replace(/\$\$[\s\S]*?\$\$/g, ' formula matematik ')
    .replace(/[#*_`~>|]/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[\u{1F300}-\u{1FAFF}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getAvailableVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  return window.speechSynthesis.getVoices();
}

function pickVoice(settings: VoiceSettings): SpeechSynthesisVoice | null {
  const voices = getAvailableVoices();
  if (voices.length === 0) return null;
  if (settings.voiceName) {
    const exact = voices.find((v) => v.name === settings.voiceName);
    if (exact) return exact;
  }
  const preferredLang = voices.filter((v) => /^(ms|id|en)/i.test(v.lang));
  const pool = preferredLang.length > 0 ? preferredLang : voices;
  const femaleMatch = /female|siti|yasmin|samantha|zira|victoria|aria|maya|karen|tessa|melissa|amira|google.*female/i;
  const maleMatch = /male|david|mark|daniel|alex|george|osman|rishi|aaron|fred|arthur|google.*male|google uk english male/i;
  const deepMatch = /osman|daniel|george|arthur|david|fred|male/i;

  const profile = getVoiceProfile(settings);
  if (profile.toneMode === 'deep' || profile.toneMode === 'dramatic') {
    const deepPick = pool.find((v) => deepMatch.test(v.name) && !femaleMatch.test(v.name));
    if (deepPick) return deepPick;
  }
  if (settings.gender === 'female') {
    return pool.find((v) => femaleMatch.test(v.name)) || pool[0];
  }
  return pool.find((v) => maleMatch.test(v.name) && !femaleMatch.test(v.name)) || pool.find((v) => maleMatch.test(v.name)) || pool[0];
}

function clampPitch(value: number): number {
  return Math.max(0.42, Math.min(1.65, Number(value.toFixed(2))));
}

function splitForProsody(text: string, toneMode: VoiceToneMode): string[] {
  if (toneMode === 'robotic') {
    const words = text.split(/\s+/).filter(Boolean);
    const chunks: string[] = [];
    for (let i = 0; i < words.length; i += 4) {
      chunks.push(words.slice(i, i + 4).join(' '));
    }
    return chunks.length ? chunks : [text];
  }
  if (toneMode === 'dramatic' || toneMode === 'calm' || toneMode === 'deep') {
    const parts = text
      .split(/(?<=[.!?,;:])\s+|\.{3,}\s*/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    return parts.length ? parts : [text];
  }
  const parts = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  return parts.length ? parts : [text];
}

function playCharacterCue(profile: VoiceCharacterProfile, volume: number) {
  if (typeof window === 'undefined' || volume <= 0.02) return;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return;
  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const peak = Math.min(0.14, volume * 0.14);

    if (profile.toneMode === 'deep' || profile.toneMode === 'dramatic') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(profile.id === 'sinematik' ? 82 : 104, now);
      osc.frequency.exponentialRampToValueAtTime(profile.id === 'sinematik' ? 54 : 68, now + 0.24);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.3);
    } else if (profile.toneMode === 'robotic') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.setValueAtTime(340, now + 0.05);
      osc.frequency.setValueAtTime(680, now + 0.10);
      gain.gain.setValueAtTime(peak * 0.45, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (profile.toneMode === 'calm') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(392, now);
      osc.frequency.exponentialRampToValueAtTime(523.25, now + 0.2);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(peak * 0.7, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.32);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(profile.toneMode === 'energetic' ? 587.33 : 440, now);
      osc.frequency.exponentialRampToValueAtTime(profile.toneMode === 'energetic' ? 880 : 523.25, now + 0.12);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(peak * 0.55, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);
    }
    window.setTimeout(() => ctx.close().catch(() => {}), 450);
  } catch {
    // Ignore autoplay restriction errors silently
  }
}

let activePauseTimer: number | null = null;

export function speakText(
  text: string,
  settings: VoiceSettings,
  onEnd?: () => void,
  options?: { withCue?: boolean }
) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return;
  }
  stopSpeaking();
  const clean = cleanTextForSpeech(text);
  if (!clean) {
    onEnd?.();
    return;
  }
  const profile = getVoiceProfile(settings);
  const toneMode = settings.toneMode || profile.toneMode;
  const pauseMs = settings.pauseMs ?? profile.pauseMs;
  const segments = splitForProsody(clean, toneMode);
  const voice = pickVoice(settings);

  if (options?.withCue) {
    playCharacterCue(profile, settings.volume);
  }

  let idx = 0;
  const speakNext = () => {
    if (idx >= segments.length) {
      onEnd?.();
      return;
    }
    const seg = segments[idx++];
    const utter = new SpeechSynthesisUtterance(seg);
    if (voice) utter.voice = voice;
    const jitter =
      toneMode === 'robotic'
        ? 0
        : (idx % 2 === 0 ? 1 : -1) * profile.pitchJitter;
    utter.rate = Math.max(0.55, Math.min(1.75, settings.rate));
    utter.pitch = clampPitch(settings.pitch + jitter);
    utter.volume = Math.max(0, Math.min(1, settings.volume));
    utter.onend = () => {
      if (idx < segments.length && pauseMs > 0) {
        activePauseTimer = window.setTimeout(speakNext, pauseMs);
      } else {
        speakNext();
      }
    };
    utter.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utter);
  };

  if (options?.withCue) {
    activePauseTimer = window.setTimeout(speakNext, 140);
  } else {
    speakNext();
  }
}

export function previewVoiceProfile(profileId: VoiceProfileId, baseSettings: VoiceSettings, onEnd?: () => void) {
  const profile = IMRAN_VOICE_PROFILES.find((p) => p.id === profileId) || IMRAN_VOICE_PROFILES[1];
  const next = applyVoiceProfile(baseSettings, profile.id);
  speakText(profile.sampleLine, next, onEnd, { withCue: true });
}

export function stopSpeaking() {
  if (activePauseTimer !== null) {
    window.clearTimeout(activePauseTimer);
    activePauseTimer = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export interface VoiceSyncState {
  activeSegment: string;
  spokenIndex: number;
  totalSegments: number;
  firstAudioMs: number | null;
  isSpeaking: boolean;
}

// Concurrent streaming sentence queue so voice starts speaking immediately while text streams,
// emitting exact active segment index for synchronized text + audio display.
export class StreamingVoiceQueue {
  private buffer = '';
  private speaking = false;
  private queue: string[] = [];
  private active = true;
  private chunkCounter = 0;
  private spokenCount = 0;
  private startedAt = Date.now();
  private firstAudioMs: number | null = null;
  private pauseTimer: number | null = null;

  constructor(
    private readonly getSettings: () => VoiceSettings,
    private readonly onSync?: (state: VoiceSyncState) => void
  ) {}

  private emit(activeSegment: string, isSpeaking: boolean) {
    this.onSync?.({
      activeSegment,
      spokenIndex: this.spokenCount,
      totalSegments: this.spokenCount + this.queue.length + (isSpeaking ? 1 : 0),
      firstAudioMs: this.firstAudioMs,
      isSpeaking,
    });
  }

  pushChunk(chunk: string) {
    if (!this.active) return;
    this.buffer += chunk;
    const match = this.buffer.match(/([.!?:\n]+)/);
    if (match && match.index !== undefined && match.index >= 18) {
      const endIdx = match.index + match[0].length;
      const sentence = cleanTextForSpeech(this.buffer.slice(0, endIdx));
      this.buffer = this.buffer.slice(endIdx);
      if (sentence.length > 2) {
        const settings = this.getSettings();
        const toneMode = settings.toneMode || getVoiceProfile(settings).toneMode;
        this.queue.push(...splitForProsody(sentence, toneMode));
        this.drain();
      }
    }
  }

  flush() {
    if (!this.active) return;
    const rest = cleanTextForSpeech(this.buffer);
    this.buffer = '';
    if (rest.length > 0) {
      const settings = this.getSettings();
      const toneMode = settings.toneMode || getVoiceProfile(settings).toneMode;
      this.queue.push(...splitForProsody(rest, toneMode));
      this.drain();
    }
  }

  private drain() {
    if (!this.active || this.speaking || this.queue.length === 0) {
      if (!this.speaking && this.queue.length === 0) this.emit('', false);
      return;
    }
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const next = this.queue.shift()!;
    this.speaking = true;
    if (this.firstAudioMs === null) {
      this.firstAudioMs = Date.now() - this.startedAt;
    }
    this.emit(next, true);
    const settings = this.getSettings();
    const profile = getVoiceProfile(settings);
    const toneMode = settings.toneMode || profile.toneMode;
    const pauseMs = settings.pauseMs ?? profile.pauseMs;
    const utter = new SpeechSynthesisUtterance(next);
    const voice = pickVoice(settings);
    if (voice) utter.voice = voice;
    this.chunkCounter++;
    const jitter = toneMode === 'robotic' ? 0 : (this.chunkCounter % 2 === 0 ? 1 : -1) * profile.pitchJitter;
    utter.rate = Math.max(0.55, Math.min(1.75, settings.rate));
    utter.pitch = clampPitch(settings.pitch + jitter);
    utter.volume = Math.max(0, Math.min(1, settings.volume));
    utter.onend = () => {
      this.spokenCount++;
      this.speaking = false;
      if (this.active && this.queue.length > 0 && pauseMs > 0) {
        this.pauseTimer = window.setTimeout(() => this.drain(), pauseMs);
      } else {
        this.drain();
      }
    };
    utter.onerror = () => {
      this.spokenCount++;
      this.speaking = false;
      this.drain();
    };
    window.speechSynthesis.speak(utter);
  }

  stop() {
    this.active = false;
    this.queue = [];
    this.buffer = '';
    this.speaking = false;
    if (this.pauseTimer !== null) {
      window.clearTimeout(this.pauseTimer);
      this.pauseTimer = null;
    }
    this.emit('', false);
    stopSpeaking();
  }
}

export interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((ev: { results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
}

export function createSpeechRecognition(): SpeechRecognitionLike | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
  if (!Ctor) return null;
  return new Ctor();
}
