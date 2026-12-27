export type EmotionState =
  | 'friendly'
  | 'excited'
  | 'empathetic'
  | 'playful'
  | 'focused'
  | 'supportive'
  | 'analytical'
  | 'professional';

export type SidebarSection =
  | 'chat'
  | 'images'
  | 'library'
  | 'customize'
  | 'projects'
  | 'remote'
  | 'explore'
  | 'settings';

export type SettingsTab =
  | 'account'
  | 'switch-account'
  | 'customize'
  | 'voice'
  | 'security'
  | 'codex'
  | 'privacy'
  | 'terms';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  avatarColor: string;
  createdAt: string;
  lastLoginAt: string;
  customInstructions: string;
  preferredLanguage: 'ms' | 'en' | 'auto';
  theme: 'dark' | 'light';
  voiceSettings: VoiceSettings;
  privacySettings: {
    allowMemoryExtraction: boolean;
    saveAuditLogs: boolean;
    shareDiagnostics: boolean;
  };
}

export type VoiceProfileId =
  | 'berat'
  | 'garau'
  | 'sinematik'
  | 'santai'
  | 'ceria'
  | 'robotik'
  | 'lembut'
  | 'profesional'
  | 'halus';

export type VoiceToneMode = 'natural' | 'deep' | 'calm' | 'dramatic' | 'energetic' | 'robotic';

export interface VoiceSettings {
  profileId?: VoiceProfileId;
  toneMode?: VoiceToneMode;
  pauseMs?: number;
  gender: 'male' | 'female';
  voiceName: string;
  rate: number;
  pitch: number;
  volume: number;
  autoReadInLive: boolean;
  interruptSensitivity: number;
}

export interface SearchSource {
  title: string;
  url: string;
  snippet: string;
  domain: string;
  sourceType: 'wikipedia' | 'web' | 'local-index';
  fetchedAt: string;
}

export interface AttachmentItem {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  kind: 'image' | 'document' | 'code' | 'data';
  previewDataUrl?: string;
  textExcerpt?: string;
  visionAnalysis?: VisionAnalysis;
}

export interface VisionAnalysis {
  width: number;
  height: number;
  aspectRatio: string;
  orientation: 'landscape' | 'portrait' | 'square';
  format: string;
  dominantColors: string[];
  brightness: number;
  contrast: number;
  summary: string;
  engineNote: string;
}

export interface GeneratedImageItem {
  id: string;
  prompt: string;
  style: ImageStyle;
  svgDataUrl: string;
  width: number;
  height: number;
  seed: number;
  createdAt: string;
  source: 'generated' | 'uploaded' | 'edited';
  chatId?: string;
  engineNote: string;
}

export type ImageStyle =
  | 'logo'
  | 'karakter'
  | 'anime'
  | 'realistik'
  | 'poster'
  | 'ilustrasi'
  | 'produk';

export type InteractiveWidget =
  | {
      id: string;
      type: 'true_false';
      title: string;
      question: string;
      correctAnswer: boolean;
      explanation: string;
      submitted?: boolean;
      userAnswer?: boolean;
    }
  | {
      id: string;
      type: 'open_question';
      title: string;
      question: string;
      keywords: string[];
      sampleRubric: string;
      submittedAnswer?: string;
      feedback?: string;
      score?: number;
    }
  | {
      id: string;
      type: 'quiz';
      title: string;
      questions: {
        question: string;
        options: string[];
        correctIndex: number;
        explanation: string;
      }[];
    }
  | {
      id: string;
      type: 'form';
      title: string;
      description?: string;
      fields: {
        name: string;
        label: string;
        fieldType: 'input' | 'textarea' | 'radio' | 'checkbox' | 'dropdown' | 'slider' | 'date';
        options?: string[];
        min?: number;
        max?: number;
        defaultValue?: string | number | boolean;
      }[];
    }
  | {
      id: string;
      type: 'table';
      title: string;
      columns: string[];
      rows: (string | number)[][];
    }
  | {
      id: string;
      type: 'chart';
      title: string;
      chartType: 'bar' | 'line' | 'pie';
      data: { name: string; value: number; secondary?: number }[];
      unit?: string;
    }
  | {
      id: string;
      type: 'info_card';
      title: string;
      subtitle?: string;
      items: { label: string; value: string }[];
      actions?: { label: string; prompt: string }[];
    }
  | {
      id: string;
      type: 'buttons';
      title: string;
      buttons: { label: string; prompt: string; variant?: 'primary' | 'secondary' }[];
    }
  | {
      id: string;
      type: 'game';
      title: string;
      gameKind: 'riddle' | 'trivia' | 'word' | 'math' | 'story';
      payload: Record<string, unknown>;
    }
  | {
      id: string;
      type: 'map';
      title: string;
      region: 'malaysia' | 'world';
      pins: { name: string; x: number; y: number; note: string }[];
    }
  | {
      id: string;
      type: 'media';
      title: string;
      trackName: string;
      tempoBpm: number;
      notes: number[];
    }
  | {
      id: string;
      type: 'file_download';
      title: string;
      filename: string;
      format: string;
      content: string;
    }
  | {
      id: string;
      type: 'code_sandbox';
      title: string;
      language: 'html' | 'javascript';
      code: string;
    };

export interface ReasoningStep {
  title: string;
  detail: string;
  durationMs: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  editedAt?: string;
  emotion?: EmotionState;
  deepThinking?: boolean;
  reasoningSteps?: ReasoningStep[];
  sources?: SearchSource[];
  searchNote?: string;
  attachments?: AttachmentItem[];
  widgets?: InteractiveWidget[];
  generatedImages?: GeneratedImageItem[];
  feedback?: 'like' | 'dislike' | null;
  engineMeta?: {
    model: string;
    tokensEstimate: number;
    latencyMs: number;
    intent: string;
    searchTriggered: boolean;
    memoriesUsed: number;
  };
}

export interface Conversation {
  id: string;
  userId: string;
  title: string;
  projectId: string | null;
  pinned: boolean;
  archived: boolean;
  locked: boolean;
  lockHash?: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface MemoryItem {
  id: string;
  userId: string;
  content: string;
  category: 'preference' | 'project' | 'identity' | 'instruction' | 'fact';
  keywords: string[];
  projectId?: string | null;
  importance: number;
  createdAt: string;
  updatedAt: string;
}

export interface SkillSecurityReport {
  safe: boolean;
  score: number;
  filesScanned: number;
  warnings: string[];
  blockedItems: string[];
  dependencies: string[];
  scannedAt: string;
}

export interface SkillItem {
  id: string;
  userId: string;
  name: string;
  description: string;
  instructions: string;
  version: string;
  enabled: boolean;
  permissions: string[];
  files: { path: string; size: number; type: string }[];
  securityReport: SkillSecurityReport;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectItem {
  id: string;
  userId: string;
  name: string;
  description: string;
  instructions: string;
  accentColor: string;
  createdAt: string;
  updatedAt: string;
}

export interface LibraryFileItem {
  id: string;
  userId: string;
  projectId: string | null;
  name: string;
  format: string;
  mimeType: string;
  size: number;
  contentText?: string;
  dataUrl?: string;
  source: 'uploaded' | 'created' | 'generated';
  createdAt: string;
}

export interface RemoteTaskItem {
  id: string;
  userId: string;
  title: string;
  goal: string;
  status: 'queued' | 'running' | 'completed' | 'failed';
  steps: { label: string; status: 'pending' | 'done' | 'error'; output?: string }[];
  createdAt: string;
  updatedAt: string;
  infraNote: string;
}

export interface AuditLogItem {
  id: string;
  userId: string;
  action: string;
  detail: string;
  createdAt: string;
}

export interface ModelStats {
  name: string;
  architecture: string;
  vocabularySize: number;
  bigramCount: number;
  trigramCount: number;
  documentsTrained: number;
  lastTrainedAt: string;
  honestDisclosure: string;
  thirdPartyApis: string;
}
