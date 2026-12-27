import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type {
  AuditLogItem,
  Conversation,
  GeneratedImageItem,
  LibraryFileItem,
  MemoryItem,
  ProjectItem,
  RemoteTaskItem,
  SkillItem,
  UserProfile,
} from '../src/types';

export interface StoredUser extends UserProfile {
  passwordHash: string;
}

export interface StoredSession {
  tokenHash: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
  userAgent: string;
}

export interface ImranDatabase {
  version: number;
  users: StoredUser[];
  sessions: StoredSession[];
  conversations: Conversation[];
  memories: MemoryItem[];
  skills: SkillItem[];
  projects: ProjectItem[];
  library: LibraryFileItem[];
  images: GeneratedImageItem[];
  remoteTasks: RemoteTaskItem[];
  auditLogs: AuditLogItem[];
  searchIndex: {
    url: string;
    title: string;
    snippet: string;
    domain: string;
    tokens: string[];
    fetchedAt: string;
  }[];
  resetTokens: {
    email: string;
    codeHash: string;
    expiresAt: string;
  }[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.resolve(DATA_DIR, 'imran-db.json');
const UPLOAD_DIR = path.resolve(DATA_DIR, 'uploads');

// Ephemeral fallback key only when env var is unset (never hardcoded secret)
const FALLBACK_KEY = crypto.randomBytes(32);

function getEncryptionKey(): Buffer {
  const envKey = process.env.IMRAN_ENCRYPTION_KEY;
  if (envKey && envKey.length >= 16) {
    return crypto.createHash('sha256').update(envKey).digest();
  }
  return FALLBACK_KEY;
}

export function ensureDirectories() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
}

export function safeUploadPath(filename: string): string {
  ensureDirectories();
  const sanitized = path.basename(filename).replace(/[^a-zA-Z0-9._-]/g, '_');
  const resolved = path.resolve(UPLOAD_DIR, sanitized);
  if (!resolved.startsWith(UPLOAD_DIR + path.sep)) {
    throw new Error('Laluan fail tidak sah.');
  }
  return resolved;
}

function emptyDb(): ImranDatabase {
  return {
    version: 1,
    users: [],
    sessions: [],
    conversations: [],
    memories: [],
    skills: [],
    projects: [],
    library: [],
    images: [],
    remoteTasks: [],
    auditLogs: [],
    searchIndex: [],
    resetTokens: [],
  };
}

let cachedDb: ImranDatabase | null = null;

export function loadDb(): ImranDatabase {
  if (cachedDb) return cachedDb;
  ensureDirectories();
  if (!fs.existsSync(DB_PATH)) {
    cachedDb = emptyDb();
    saveDb(cachedDb);
    return cachedDb;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<ImranDatabase>;
    cachedDb = { ...emptyDb(), ...parsed };
    return cachedDb;
  } catch {
    cachedDb = emptyDb();
    saveDb(cachedDb);
    return cachedDb;
  }
}

export function saveDb(db: ImranDatabase) {
  ensureDirectories();
  cachedDb = db;
  const tmpPath = `${DB_PATH}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function createSessionToken(): { rawToken: string; tokenHash: string } {
  const rawToken = crypto.randomBytes(32).toString('base64url');
  return { rawToken, tokenHash: hashToken(rawToken) };
}

export function encryptText(plain: string): string {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted.toString('hex')}`;
}

export function decryptText(payload: string): string {
  const parts = payload.split(':');
  if (parts.length !== 3) return '';
  const [ivHex, tagHex, dataHex] = parts;
  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    getEncryptionKey(),
    Buffer.from(ivHex, 'hex')
  );
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
  return Buffer.concat([
    decipher.update(Buffer.from(dataHex, 'hex')),
    decipher.final(),
  ]).toString('utf8');
}

export function sanitizeUser(user: StoredUser): UserProfile {
  const { passwordHash: _removed, ...safe } = user;
  return safe;
}

export function logAudit(userId: string, action: string, detail: string) {
  const db = loadDb();
  const entry: AuditLogItem = {
    id: crypto.randomUUID(),
    userId,
    action,
    detail: detail.slice(0, 280),
    createdAt: new Date().toISOString(),
  };
  db.auditLogs.unshift(entry);
  if (db.auditLogs.length > 500) {
    db.auditLogs = db.auditLogs.slice(0, 500);
  }
  saveDb(db);
}

export function getOrCreateGuestUser(): StoredUser {
  const db = loadDb();
  const existing = db.users.find((u) => u.id === 'local-workspace');
  if (existing) return existing;

  const now = new Date().toISOString();
  const guest: StoredUser = {
    id: 'local-workspace',
    email: 'pengguna@imran.local',
    name: 'Tetamu Tempatan',
    role: 'user',
    avatarColor: '#7c3aed',
    createdAt: now,
    lastLoginAt: now,
    customInstructions: '',
    preferredLanguage: 'auto',
    theme: 'dark',
    voiceSettings: {
      profileId: 'garau',
      toneMode: 'deep',
      pauseMs: 200,
      gender: 'male',
      voiceName: '',
      rate: 0.94,
      pitch: 0.68,
      volume: 0.9,
      autoReadInLive: true,
      interruptSensitivity: 0.6,
    },
    privacySettings: {
      allowMemoryExtraction: true,
      saveAuditLogs: true,
      shareDiagnostics: false,
    },
    passwordHash: hashPassword(crypto.randomBytes(32).toString('hex')),
  };
  db.users.push(guest);
  saveDb(db);
  return guest;
}

export function seedWelcomeDataForUser(userId: string) {
  const db = loadDb();
  const hasSkills = db.skills.some((s) => s.userId === userId);
  if (!hasSkills) {
    const now = new Date().toISOString();
    db.skills.push(
      {
        id: crypto.randomUUID(),
        userId,
        name: 'Guru Sains & Matematik',
        description: 'Menerangkan konsep sains, fizik dan matematik dengan analogi mudah dan latihan interaktif.',
        instructions: 'Pecahkan langkah pengiraan satu persatu dan sediakan soalan kuiz ringkas bila sesuai.',
        version: '1.0.0',
        enabled: true,
        permissions: ['chat', 'interactive'],
        files: [{ path: 'manifest.json', size: 312, type: 'application/json' }],
        securityReport: {
          safe: true,
          score: 100,
          filesScanned: 1,
          warnings: [],
          blockedItems: [],
          dependencies: [],
          scannedAt: now,
        },
        createdAt: now,
        updatedAt: now,
      },
      {
        id: crypto.randomUUID(),
        userId,
        name: 'Arkitek Kod & Web',
        description: 'Membantu membina laman web, API tempatan dan menganalisis ralat keselamatan kod.',
        instructions: 'Sentiasa utamakan kod modular, selamat, dan elakkan pattern berbahaya seperti eval atau innerHTML mentah.',
        version: '1.0.0',
        enabled: true,
        permissions: ['chat', 'code', 'files'],
        files: [{ path: 'manifest.json', size: 288, type: 'application/json' }],
        securityReport: {
          safe: true,
          score: 100,
          filesScanned: 1,
          warnings: [],
          blockedItems: [],
          dependencies: [],
          scannedAt: now,
        },
        createdAt: now,
        updatedAt: now,
      }
    );
  }

  const hasProjects = db.projects.some((p) => p.userId === userId);
  if (!hasProjects) {
    const now = new Date().toISOString();
    db.projects.push({
      id: crypto.randomUUID(),
      userId,
      name: 'Ekosistem IMRAN AI',
      description: 'Ruang kerja utama untuk merancang, menguji dan melatih modul AI bebas.',
      instructions: 'Fokus kepada penyelesaian sumber terbuka, pantas, selamat dan praktikal.',
      accentColor: '#7c3aed',
      createdAt: now,
      updatedAt: now,
    });
  }

  saveDb(db);
}
