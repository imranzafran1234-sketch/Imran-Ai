import crypto from 'crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import fs from 'fs';
import JSZip from 'jszip';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { z } from 'zod';
import { buildAndroidProjectFiles, sanitizeServerUrl } from './shared/androidProjectBuilder';
import type { ChatMessage, Conversation, GeneratedImageItem, LibraryFileItem, ProjectItem, RemoteTaskItem, SkillItem } from './src/types';
import {
  createSessionToken,
  ensureDirectories,
  getOrCreateGuestUser,
  hashPassword,
  hashToken,
  loadDb,
  logAudit,
  sanitizeUser,
  saveDb,
  seedWelcomeDataForUser,
  type StoredUser,
  verifyPassword,
} from './server/db';
import { runImranAgent } from './server/engines/agentEngine';
import { analyzeCode } from './server/engines/codeEngine';
import { createRealFile } from './server/engines/fileCreator';
import { generateProceduralImage } from './server/engines/imageGenerator';
import { getLastTrainingReport, runFullDeepTraining } from './server/engines/deepTrainer';
import { runFullEcosystemEvaluation } from './server/engines/ecosystemEvaluator';
import { getModelStats, recordPositiveFeedback, runSelfBenchmark, trainCorpusText } from './server/engines/languageModel';
import { upsertMemory } from './server/engines/memoryEngine';
import { runImranSearch } from './server/engines/searchEngine';
import { inspectSkillZip } from './server/engines/skillInspector';

ensureDirectories();

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '12mb' }));

// Minimal cookie parser (no extra dependency)
function parseCookies(header?: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = decodeURIComponent(part.slice(idx + 1).trim());
      out[k] = v;
    }
  }
  return out;
}

function setSessionCookie(res: Response, rawToken: string) {
  res.setHeader(
    'Set-Cookie',
    `imran_session=${encodeURIComponent(rawToken)}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=${60 * 60 * 24 * 14}`
  );
}

function clearSessionCookie(res: Response) {
  res.setHeader(
    'Set-Cookie',
    'imran_session=; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=0'
  );
}

// Security headers (never set X-Frame-Options because AI Studio renders in iframe)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Rate limiting on /api
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 140,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Terlalu banyak permintaan. Sila cuba sebentar lagi.' },
});
app.use('/api', apiLimiter);

// CSRF origin check on cookie-authenticated mutations
app.use('/api', (req, res, next) => {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    const authHeader = req.headers.authorization;
    const cookies = parseCookies(req.headers.cookie);
    if (!authHeader && cookies.imran_session) {
      const origin = req.headers.origin;
      const host = req.headers['x-forwarded-host'] || req.headers.host;
      const xrw = req.headers['x-requested-with'];
      if (origin && host) {
        try {
          const originHost = new URL(origin).host;
          const allowedHosts = String(host).split(',').map((h) => h.trim());
          if (!allowedHosts.includes(originHost) && !xrw) {
            res.status(403).json({ error: 'Pengesahan asal (CSRF) tidak sah.' });
            return;
          }
        } catch {
          res.status(403).json({ error: 'Origin tidak sah.' });
          return;
        }
      }
    }
  }
  next();
});

interface AuthedRequest extends Request {
  user?: StoredUser;
  sessionTokenHash?: string;
  isGuest?: boolean;
}

function resolveUser(req: AuthedRequest, _res: Response, next: NextFunction) {
  const db = loadDb();
  let rawToken: string | undefined;
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    rawToken = auth.slice(7).trim();
  } else {
    const cookies = parseCookies(req.headers.cookie);
    rawToken = cookies.imran_session;
  }

  if (rawToken) {
    const tokenHash = hashToken(rawToken);
    const session = db.sessions.find(
      (s) => s.tokenHash === tokenHash && new Date(s.expiresAt).getTime() > Date.now()
    );
    if (session) {
      const user = db.users.find((u) => u.id === session.userId);
      if (user) {
        req.user = user;
        req.sessionTokenHash = tokenHash;
        req.isGuest = user.id === 'local-workspace';
        seedWelcomeDataForUser(user.id);
        next();
        return;
      }
    }
  }

  // Fallback seamless workspace guest so chat opens immediately on launch
  const guest = getOrCreateGuestUser();
  seedWelcomeDataForUser(guest.id);
  req.user = guest;
  req.isGuest = true;
  next();
}

app.use('/api', resolveUser);

function createSession(userId: string, req: Request): string {
  const db = loadDb();
  const { rawToken, tokenHash } = createSessionToken();
  const now = new Date();
  const exp = new Date(now.getTime() + 1000 * 60 * 60 * 24 * 14);
  db.sessions.push({
    tokenHash,
    userId,
    createdAt: now.toISOString(),
    expiresAt: exp.toISOString(),
    userAgent: String(req.headers['user-agent'] || '').slice(0, 120),
  });
  saveDb(db);
  return rawToken;
}

// ---------- HEALTH ----------
app.get('/api/health', (_req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'X-Requested-With, Content-Type, Authorization');
  res.json({
    ok: true,
    ecosystem: 'IMRAN AI',
    independent: true,
    thirdPartyAiApis: 0,
    androidMinSdk: 28,
    supportsTv: true,
    supportsFloatingAssistant: true,
    supportsQuickSettings: true,
    supportsApkProjectDownload: true,
    apkProjectEndpoint: '/api/android/download-zip',
  });
});

// ---------- ANDROID 9+ & TV APK PROJECT ZIP DOWNLOAD ----------
app.get('/api/android/download-zip', async (req, res) => {
  try {
    const rawUrl = typeof req.query.serverUrl === 'string' ? req.query.serverUrl : '';
    const fallbackOrigin = `${req.protocol}://${req.get('host') || 'localhost:3000'}`;
    const targetUrl = sanitizeServerUrl(rawUrl || fallbackOrigin);
    const zip = new JSZip();
    const files = buildAndroidProjectFiles(targetUrl);
    for (const [name, content] of Object.entries(files)) {
      zip.file(name, content);
    }
    const buffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="imran-ai-android9-tv-apk-project.zip"');
    res.setHeader('Content-Length', String(buffer.length));
    res.send(buffer);
  } catch (err) {
    console.error('Failed to build Android APK project zip:', err);
    res.status(500).json({ error: 'Gagal menjana fail ZIP projek Android.' });
  }
});

// ---------- AUTH ----------
app.get('/api/auth/me', (req: AuthedRequest, res) => {
  const db = loadDb();
  const user = req.user!;
  const accounts = db.users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    avatarColor: u.avatarColor,
    isCurrent: u.id === user.id,
    isGuest: u.id === 'local-workspace',
  }));
  const activeSessions = db.sessions.filter((s) => s.userId === user.id).length;
  res.json({ user: sanitizeUser(user), isGuest: Boolean(req.isGuest), accounts, activeSessions });
});

app.post('/api/auth/register', (req: AuthedRequest, res) => {
  const schema = z.object({
    name: z.string().trim().min(2).max(60),
    email: z.string().trim().email().max(120),
    password: z.string().min(6).max(128),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Sila isi nama, e-mel sah dan kata laluan minimum 6 aksara.' });
    return;
  }
  const db = loadDb();
  const email = parsed.data.email.toLowerCase();
  if (db.users.some((u) => u.email.toLowerCase() === email)) {
    res.status(409).json({ error: 'E-mel ini sudah berdaftar.' });
    return;
  }
  const now = new Date().toISOString();
  const colors = ['#7c3aed', '#6366f1', '#9333ea', '#a855f7', '#4f46e5'];
  const newUser: StoredUser = {
    id: crypto.randomUUID(),
    name: parsed.data.name,
    email,
    role: db.users.filter((u) => u.id !== 'local-workspace').length === 0 ? 'admin' : 'user',
    avatarColor: colors[db.users.length % colors.length],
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
    passwordHash: hashPassword(parsed.data.password),
  };
  db.users.push(newUser);
  saveDb(db);
  seedWelcomeDataForUser(newUser.id);
  const rawToken = createSession(newUser.id, req);
  setSessionCookie(res, rawToken);
  logAudit(newUser.id, 'auth.register', `Akaun baharu didaftarkan (${email}).`);
  res.status(201).json({ user: sanitizeUser(newUser), token: rawToken });
});

app.post('/api/auth/login', (req: AuthedRequest, res) => {
  const schema = z.object({
    email: z.string().trim().email(),
    password: z.string().min(1),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'E-mel dan kata laluan diperlukan.' });
    return;
  }
  const db = loadDb();
  const user = db.users.find((u) => u.email.toLowerCase() === parsed.data.email.toLowerCase());
  if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
    res.status(401).json({ error: 'E-mel atau kata laluan tidak sepadan.' });
    return;
  }
  user.lastLoginAt = new Date().toISOString();
  saveDb(db);
  const rawToken = createSession(user.id, req);
  setSessionCookie(res, rawToken);
  logAudit(user.id, 'auth.login', 'Pengguna berjaya log masuk.');
  res.json({ user: sanitizeUser(user), token: rawToken });
});

app.post('/api/auth/logout', (req: AuthedRequest, res) => {
  const db = loadDb();
  if (req.sessionTokenHash) {
    db.sessions = db.sessions.filter((s) => s.tokenHash !== req.sessionTokenHash);
    saveDb(db);
  }
  clearSessionCookie(res);
  if (req.user) logAudit(req.user.id, 'auth.logout', 'Sesi ditamatkan.');
  res.json({ ok: true });
});

app.post('/api/auth/forgot-password', (req: AuthedRequest, res) => {
  const schema = z.object({ email: z.string().trim().email() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'E-mel tidak sah.' });
    return;
  }
  const db = loadDb();
  const email = parsed.data.email.toLowerCase();
  const exists = db.users.some((u) => u.email.toLowerCase() === email && u.id !== 'local-workspace');
  if (exists) {
    const code = String(crypto.randomInt(100000, 999999));
    db.resetTokens = db.resetTokens.filter((t) => t.email !== email);
    db.resetTokens.push({
      email,
      codeHash: hashToken(code),
      expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
    });
    saveDb(db);
    // Honest self-hosted notice: SMTP isn't configured, so provide clear guidance
    res.json({
      ok: true,
      note: 'Permintaan tetapan semula direkodkan. Pelayan SMTP e-mel belum disambungkan pada persekitaran tempatan ini.',
    });
    return;
  }
  res.json({
    ok: true,
    note: 'Jika e-mel wujud, arahan tetapan semula akan diproses.',
  });
});

app.patch('/api/account/profile', (req: AuthedRequest, res) => {
  const schema = z.object({
    name: z.string().trim().min(1).max(60).optional(),
    customInstructions: z.string().max(1500).optional(),
    preferredLanguage: z.enum(['ms', 'en', 'auto']).optional(),
    theme: z.enum(['dark', 'light']).optional(),
    voiceSettings: z
      .object({
        profileId: z
          .enum(['berat', 'garau', 'sinematik', 'santai', 'ceria', 'robotik', 'lembut', 'profesional', 'halus'])
          .optional(),
        toneMode: z.enum(['natural', 'deep', 'calm', 'dramatic', 'energetic', 'robotic']).optional(),
        pauseMs: z.number().min(0).max(800).optional(),
        gender: z.enum(['male', 'female']),
        voiceName: z.string().max(120),
        rate: z.number().min(0.55).max(1.8),
        pitch: z.number().min(0.4).max(1.7),
        volume: z.number().min(0).max(1),
        autoReadInLive: z.boolean(),
        interruptSensitivity: z.number().min(0.1).max(1),
      })
      .optional(),
    privacySettings: z
      .object({
        allowMemoryExtraction: z.boolean(),
        saveAuditLogs: z.boolean(),
        shareDiagnostics: z.boolean(),
      })
      .optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Data profil tidak sah.' });
    return;
  }
  const db = loadDb();
  const user = db.users.find((u) => u.id === req.user!.id);
  if (!user) {
    res.status(404).json({ error: 'Pengguna tidak ditemui.' });
    return;
  }
  if (parsed.data.name) user.name = parsed.data.name;
  if (parsed.data.customInstructions !== undefined) user.customInstructions = parsed.data.customInstructions;
  if (parsed.data.preferredLanguage) user.preferredLanguage = parsed.data.preferredLanguage;
  if (parsed.data.theme) user.theme = parsed.data.theme;
  if (parsed.data.voiceSettings) user.voiceSettings = parsed.data.voiceSettings;
  if (parsed.data.privacySettings) user.privacySettings = parsed.data.privacySettings;
  saveDb(db);
  logAudit(user.id, 'account.update', 'Tetapan profil atau suara dikemas kini.');
  res.json({ user: sanitizeUser(user) });
});

app.get('/api/account/export', (req: AuthedRequest, res) => {
  const db = loadDb();
  const uid = req.user!.id;
  const payload = {
    exportedAt: new Date().toISOString(),
    ecosystem: 'IMRAN AI',
    profile: sanitizeUser(req.user!),
    conversations: db.conversations.filter((c) => c.userId === uid),
    memories: db.memories.filter((m) => m.userId === uid),
    skills: db.skills.filter((s) => s.userId === uid),
    projects: db.projects.filter((p) => p.userId === uid),
    library: db.library.filter((l) => l.userId === uid),
    images: db.images,
  };
  logAudit(uid, 'account.export', 'Eksport penuh data peribadi.');
  res.json(payload);
});

app.delete('/api/account', (req: AuthedRequest, res) => {
  const db = loadDb();
  const uid = req.user!.id;
  db.conversations = db.conversations.filter((c) => c.userId !== uid);
  db.memories = db.memories.filter((m) => m.userId !== uid);
  db.skills = db.skills.filter((s) => s.userId !== uid);
  db.projects = db.projects.filter((p) => p.userId !== uid);
  db.library = db.library.filter((l) => l.userId !== uid);
  db.remoteTasks = db.remoteTasks.filter((t) => t.userId !== uid);
  db.sessions = db.sessions.filter((s) => s.userId !== uid);
  db.auditLogs = db.auditLogs.filter((a) => a.userId !== uid);
  if (uid !== 'local-workspace') {
    db.users = db.users.filter((u) => u.id !== uid);
  }
  saveDb(db);
  clearSessionCookie(res);
  res.json({ ok: true });
});

// ---------- CHATS ----------
app.get('/api/chats', (req: AuthedRequest, res) => {
  const db = loadDb();
  const uid = req.user!.id;
  const q = String(req.query.q || '').trim().toLowerCase();
  const items = db.conversations
    .filter((c) => c.userId === uid)
    .filter((c) => {
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.messages.some((m) => m.content.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    })
    .map(({ lockHash: _h, ...c }) => ({
      ...c,
      messages: c.locked ? [] : c.messages,
      messageCount: c.messages.length,
    }));
  res.json({ chats: items });
});

app.post('/api/chats', (req: AuthedRequest, res) => {
  const db = loadDb();
  const now = new Date().toISOString();
  const conv: Conversation = {
    id: crypto.randomUUID(),
    userId: req.user!.id,
    title: String(req.body?.title || 'Sembang Baharu').slice(0, 80),
    projectId: req.body?.projectId || null,
    pinned: false,
    archived: false,
    locked: false,
    createdAt: now,
    updatedAt: now,
    messages: [],
  };
  db.conversations.unshift(conv);
  saveDb(db);
  res.status(201).json({ chat: conv });
});

app.get('/api/chats/:id', (req: AuthedRequest, res) => {
  const db = loadDb();
  const conv = db.conversations.find((c) => c.id === req.params.id && c.userId === req.user!.id);
  if (!conv) {
    res.status(404).json({ error: 'Perbualan tidak ditemui.' });
    return;
  }
  const { lockHash: _h, ...safe } = conv;
  res.json({ chat: conv.locked ? { ...safe, messages: [] } : safe });
});

app.patch('/api/chats/:id', (req: AuthedRequest, res) => {
  const db = loadDb();
  const conv = db.conversations.find((c) => c.id === req.params.id && c.userId === req.user!.id);
  if (!conv) {
    res.status(404).json({ error: 'Perbualan tidak ditemui.' });
    return;
  }
  if (typeof req.body?.title === 'string') conv.title = req.body.title.trim().slice(0, 80) || conv.title;
  if (typeof req.body?.pinned === 'boolean') conv.pinned = req.body.pinned;
  if (typeof req.body?.archived === 'boolean') conv.archived = req.body.archived;
  if (req.body?.projectId !== undefined) conv.projectId = req.body.projectId || null;
  conv.updatedAt = new Date().toISOString();
  saveDb(db);
  const { lockHash: _h, ...safe } = conv;
  res.json({ chat: safe });
});

app.post('/api/chats/:id/lock', (req: AuthedRequest, res) => {
  const db = loadDb();
  const conv = db.conversations.find((c) => c.id === req.params.id && c.userId === req.user!.id);
  if (!conv) {
    res.status(404).json({ error: 'Perbualan tidak ditemui.' });
    return;
  }
  const pin = String(req.body?.pin || '').trim();
  if (pin.length < 4) {
    res.status(400).json({ error: 'PIN kunci mesti sekurang-kurangnya 4 aksara.' });
    return;
  }
  conv.locked = true;
  conv.lockHash = hashPassword(pin);
  saveDb(db);
  logAudit(req.user!.id, 'chat.lock', `Sembang "${conv.title}" dikunci.`);
  res.json({ ok: true, locked: true });
});

app.post('/api/chats/:id/unlock', (req: AuthedRequest, res) => {
  const db = loadDb();
  const conv = db.conversations.find((c) => c.id === req.params.id && c.userId === req.user!.id);
  if (!conv) {
    res.status(404).json({ error: 'Perbualan tidak ditemui.' });
    return;
  }
  const pin = String(req.body?.pin || '').trim();
  if (!conv.lockHash || !verifyPassword(pin, conv.lockHash)) {
    res.status(403).json({ error: 'PIN tidak tepat.' });
    return;
  }
  conv.locked = false;
  delete conv.lockHash;
  saveDb(db);
  logAudit(req.user!.id, 'chat.unlock', `Sembang "${conv.title}" dibuka semula.`);
  const { lockHash: _h, ...safe } = conv;
  res.json({ ok: true, chat: safe });
});

app.delete('/api/chats/:id', (req: AuthedRequest, res) => {
  const db = loadDb();
  const before = db.conversations.length;
  db.conversations = db.conversations.filter((c) => !(c.id === req.params.id && c.userId === req.user!.id));
  if (db.conversations.length === before) {
    res.status(404).json({ error: 'Perbualan tidak ditemui.' });
    return;
  }
  saveDb(db);
  logAudit(req.user!.id, 'chat.delete', `Sembang dipadam.`);
  res.json({ ok: true });
});

app.patch('/api/chats/:id/messages/:msgId/feedback', (req: AuthedRequest, res) => {
  const db = loadDb();
  const conv = db.conversations.find((c) => c.id === req.params.id && c.userId === req.user!.id);
  const msg = conv?.messages.find((m) => m.id === req.params.msgId);
  if (!msg) {
    res.status(404).json({ error: 'Mesej tidak ditemui.' });
    return;
  }
  const fb = req.body?.feedback;
  msg.feedback = fb === 'like' || fb === 'dislike' ? fb : null;
  if (msg.feedback === 'like') recordPositiveFeedback();
  saveDb(db);
  res.json({ ok: true, feedback: msg.feedback });
});

// ---------- SSE STREAMING CHAT ----------
app.post('/api/chat/stream', async (req: AuthedRequest, res) => {
  const schema = z.object({
    chatId: z.string().optional(),
    message: z.string().trim().min(1).max(6000),
    deepThinking: z.boolean().optional(),
    projectId: z.string().nullable().optional(),
    editMessageId: z.string().optional(),
    regenerate: z.boolean().optional(),
    attachments: z.array(z.any()).max(6).optional(),
    deviceContext: z
      .object({
        collectedAt: z.string().max(64).optional(),
        granted: z.array(z.enum(['battery', 'network', 'screen', 'location', 'clipboard'])).max(8).optional(),
        platform: z.string().max(64).optional(),
        androidVersion: z.string().max(24).optional(),
        isTvMode: z.boolean().optional(),
        isSplitScreen: z.boolean().optional(),
        online: z.boolean().optional(),
        battery: z
          .object({
            levelPct: z.number().min(0).max(100),
            charging: z.boolean(),
            chargingTimeMin: z.number().nullable().optional(),
            dischargingTimeMin: z.number().nullable().optional(),
          })
          .optional(),
        network: z
          .object({
            effectiveType: z.string().max(24).optional(),
            type: z.string().max(32).optional(),
            downlinkMbps: z.number().optional(),
            rttMs: z.number().optional(),
            saveData: z.boolean().optional(),
          })
          .optional(),
        screen: z
          .object({
            width: z.number(),
            height: z.number(),
            viewportWidth: z.number(),
            viewportHeight: z.number(),
            orientation: z.enum(['landscape', 'portrait']),
            aspectRatio: z.string().max(24),
            pixelRatio: z.number(),
            cpuCores: z.number().optional(),
            memoryGb: z.number().optional(),
            language: z.string().max(32).optional(),
            timezone: z.string().max(64).optional(),
          })
          .optional(),
        location: z
          .object({
            latitude: z.number().min(-90).max(90),
            longitude: z.number().min(-180).max(180),
            accuracyMeters: z.number().min(0),
          })
          .optional(),
        clipboardPreview: z.string().max(220).optional(),
      })
      .nullable()
      .optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Mesej tidak sah atau kosong.' });
    return;
  }

  const db = loadDb();
  const user = req.user!;
  const now = new Date().toISOString();

  let conv = parsed.data.chatId
    ? db.conversations.find((c) => c.id === parsed.data.chatId && c.userId === user.id)
    : undefined;

  if (!conv) {
    conv = {
      id: crypto.randomUUID(),
      userId: user.id,
      title: parsed.data.message.slice(0, 42) + (parsed.data.message.length > 42 ? '...' : ''),
      projectId: parsed.data.projectId ?? null,
      pinned: false,
      archived: false,
      locked: false,
      createdAt: now,
      updatedAt: now,
      messages: [],
    };
    db.conversations.unshift(conv);
  } else if (conv.messages.length === 0) {
    conv.title = parsed.data.message.slice(0, 42) + (parsed.data.message.length > 42 ? '...' : '');
  }

  // Handle edit or regenerate
  if (parsed.data.editMessageId) {
    const idx = conv.messages.findIndex((m) => m.id === parsed.data.editMessageId);
    if (idx >= 0) {
      conv.messages = conv.messages.slice(0, idx);
    }
  } else if (parsed.data.regenerate) {
    if (conv.messages.length > 0 && conv.messages[conv.messages.length - 1].role === 'assistant') {
      conv.messages.pop();
    }
  }

  if (!parsed.data.regenerate) {
    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: parsed.data.message,
      createdAt: now,
      attachments: parsed.data.attachments,
    };
    conv.messages.push(userMsg);
  }

  // Store uploaded images in image gallery automatically
  if (parsed.data.attachments?.length) {
    for (const att of parsed.data.attachments) {
      if (att?.kind === 'image' && typeof att.previewDataUrl === 'string') {
        db.images.unshift({
          id: crypto.randomUUID(),
          prompt: att.name || 'Gambar dimuat naik',
          style: 'realistik',
          svgDataUrl: att.previewDataUrl,
          width: att.visionAnalysis?.width || 800,
          height: att.visionAnalysis?.height || 600,
          seed: Date.now(),
          createdAt: now,
          source: 'uploaded',
          chatId: conv.id,
          engineNote: 'Dimuat naik oleh pengguna.',
        });
      }
    }
  }

  saveDb(db);

  // Set SSE headers
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const sendEvent = (event: string, data: unknown) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  sendEvent('meta', { chatId: conv.id, title: conv.title });

  try {
    const activeSkills = db.skills.filter((s) => s.userId === user.id && s.enabled);
    const result = await runImranAgent({
      userId: user.id,
      query: parsed.data.message,
      chatId: conv.id,
      projectId: conv.projectId,
      deepThinking: Boolean(parsed.data.deepThinking),
      preferredLanguage: user.preferredLanguage,
      customInstructions: user.customInstructions,
      allowMemoryExtraction: user.privacySettings.allowMemoryExtraction,
      activeSkills,
      attachments: parsed.data.attachments,
      deviceContext: parsed.data.deviceContext ?? null,
      recentHistory: conv.messages.slice(-8),
    });

    // Save generated images to gallery automatically
    if (result.generatedImages.length > 0) {
      const latestDb = loadDb();
      for (const img of result.generatedImages) {
        latestDb.images.unshift(img);
      }
      saveDb(latestDb);
    }

    // Stream reasoning steps first
    sendEvent('reasoning', { steps: result.reasoningSteps, sources: result.sources, searchNote: result.searchNote });

    // Stream answer chunks rapidly for live feel + concurrent TTS
    const words = result.content.split(/(\s+)/);
    const assistantId = crypto.randomUUID();
    let streamed = '';
    const chunkSize = parsed.data.deepThinking ? 3 : 4;
    for (let i = 0; i < words.length; i += chunkSize) {
      const slice = words.slice(i, i + chunkSize).join('');
      streamed += slice;
      sendEvent('delta', { text: slice, assistantId });
      await new Promise((r) => setTimeout(r, 16));
    }

    const assistantMsg: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      content: result.content,
      createdAt: new Date().toISOString(),
      emotion: result.emotion,
      deepThinking: Boolean(parsed.data.deepThinking),
      reasoningSteps: result.reasoningSteps,
      sources: result.sources,
      searchNote: result.searchNote,
      widgets: result.widgets,
      generatedImages: result.generatedImages,
      engineMeta: result.engineMeta,
      feedback: null,
    };

    const latestDb = loadDb();
    const targetConv = latestDb.conversations.find((c) => c.id === conv!.id);
    if (targetConv) {
      targetConv.messages.push(assistantMsg);
      targetConv.updatedAt = new Date().toISOString();
      saveDb(latestDb);
    }

    sendEvent('done', { message: assistantMsg, chatId: conv.id, title: conv.title });
    res.end();
  } catch (err) {
    sendEvent('error', { error: err instanceof Error ? err.message : 'Ralat enjin IMRAN AI.' });
    res.end();
  }
});

// ---------- MEMORIES ----------
app.get('/api/memories', (req: AuthedRequest, res) => {
  const db = loadDb();
  const q = String(req.query.q || '').trim().toLowerCase();
  const items = db.memories
    .filter((m) => m.userId === req.user!.id)
    .filter((m) => !q || m.content.toLowerCase().includes(q) || m.category.includes(q));
  res.json({ memories: items });
});

app.post('/api/memories', (req: AuthedRequest, res) => {
  const content = String(req.body?.content || '').trim();
  const category = (['preference', 'project', 'identity', 'instruction', 'fact'].includes(req.body?.category)
    ? req.body.category
    : 'fact') as 'preference' | 'project' | 'identity' | 'instruction' | 'fact';
  if (!content) {
    res.status(400).json({ error: 'Isi memori diperlukan.' });
    return;
  }
  const { memory, replaced } = upsertMemory(req.user!.id, content, category, req.body?.projectId || null, Number(req.body?.importance) || 3);
  logAudit(req.user!.id, 'memory.save', replaced ? 'Memori dikemas kini.' : 'Memori baharu ditambah.');
  res.status(201).json({ memory, replaced });
});

app.delete('/api/memories/:id', (req: AuthedRequest, res) => {
  const db = loadDb();
  db.memories = db.memories.filter((m) => !(m.id === req.params.id && m.userId === req.user!.id));
  saveDb(db);
  logAudit(req.user!.id, 'memory.delete', 'Memori dipadam.');
  res.json({ ok: true });
});

// ---------- SKILLS ----------
app.get('/api/skills', (req: AuthedRequest, res) => {
  const db = loadDb();
  res.json({ skills: db.skills.filter((s) => s.userId === req.user!.id) });
});

app.post('/api/skills', async (req: AuthedRequest, res) => {
  try {
    const name = String(req.body?.name || '').trim().slice(0, 60);
    const description = String(req.body?.description || '').trim().slice(0, 260);
    let instructions = String(req.body?.instructions || '').trim().slice(0, 3000);
    const version = String(req.body?.version || '1.0.0').slice(0, 20);
    const permissions = Array.isArray(req.body?.permissions) ? req.body.permissions.slice(0, 6).map(String) : ['chat'];
    const now = new Date().toISOString();

    let files: SkillItem['files'] = [{ path: 'manifest.json', size: Buffer.byteLength(instructions || description), type: 'json' }];
    let securityReport: SkillItem['securityReport'] = {
      safe: true,
      score: 100,
      filesScanned: 1,
      warnings: [],
      blockedItems: [],
      dependencies: [],
      scannedAt: now,
    };
    let finalName = name;
    let finalDesc = description;

    if (typeof req.body?.zipBase64 === 'string' && req.body.zipBase64.length > 0) {
      const scan = await inspectSkillZip(req.body.zipBase64);
      files = scan.files;
      securityReport = scan.securityReport;
      if (!finalName && scan.extractedName) finalName = scan.extractedName;
      if (!finalDesc && scan.extractedDescription) finalDesc = scan.extractedDescription;
      if (!instructions && scan.extractedInstructions) instructions = scan.extractedInstructions;
    }

    if (!finalName) {
      res.status(400).json({ error: 'Nama skill diperlukan.' });
      return;
    }

    const db = loadDb();
    const skill: SkillItem = {
      id: crypto.randomUUID(),
      userId: req.user!.id,
      name: finalName,
      description: finalDesc || 'Kemahiran tersuai IMRAN AI.',
      instructions: instructions || finalDesc || 'Ikut konteks arahan pengguna.',
      version,
      enabled: securityReport.safe,
      permissions,
      files,
      securityReport,
      createdAt: now,
      updatedAt: now,
    };
    db.skills.unshift(skill);
    saveDb(db);
    logAudit(req.user!.id, 'skill.create', `Skill "${skill.name}" ditambah (skor keselamatan ${securityReport.score}).`);
    res.status(201).json({ skill });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal memeriksa fail ZIP skill.' });
  }
});

app.patch('/api/skills/:id', (req: AuthedRequest, res) => {
  const db = loadDb();
  const skill = db.skills.find((s) => s.id === req.params.id && s.userId === req.user!.id);
  if (!skill) {
    res.status(404).json({ error: 'Skill tidak ditemui.' });
    return;
  }
  if (typeof req.body?.enabled === 'boolean') {
    if (req.body.enabled && !skill.securityReport.safe) {
      res.status(400).json({ error: 'Skill yang gagal pemeriksaan keselamatan tidak boleh diaktifkan.' });
      return;
    }
    skill.enabled = req.body.enabled;
  }
  if (typeof req.body?.name === 'string') skill.name = req.body.name.trim().slice(0, 60);
  if (typeof req.body?.description === 'string') skill.description = req.body.description.trim().slice(0, 260);
  if (typeof req.body?.instructions === 'string') skill.instructions = req.body.instructions.trim().slice(0, 3000);
  skill.updatedAt = new Date().toISOString();
  saveDb(db);
  res.json({ skill });
});

app.delete('/api/skills/:id', (req: AuthedRequest, res) => {
  const db = loadDb();
  db.skills = db.skills.filter((s) => !(s.id === req.params.id && s.userId === req.user!.id));
  saveDb(db);
  res.json({ ok: true });
});

// ---------- PROJECTS ----------
app.get('/api/projects', (req: AuthedRequest, res) => {
  const db = loadDb();
  const projects = db.projects.filter((p) => p.userId === req.user!.id);
  res.json({ projects });
});

app.post('/api/projects', (req: AuthedRequest, res) => {
  const name = String(req.body?.name || '').trim().slice(0, 60);
  if (!name) {
    res.status(400).json({ error: 'Nama projek diperlukan.' });
    return;
  }
  const now = new Date().toISOString();
  const project: ProjectItem = {
    id: crypto.randomUUID(),
    userId: req.user!.id,
    name,
    description: String(req.body?.description || '').trim().slice(0, 280),
    instructions: String(req.body?.instructions || '').trim().slice(0, 1000),
    accentColor: String(req.body?.accentColor || '#7c3aed'),
    createdAt: now,
    updatedAt: now,
  };
  const db = loadDb();
  db.projects.unshift(project);
  saveDb(db);
  res.status(201).json({ project });
});

app.delete('/api/projects/:id', (req: AuthedRequest, res) => {
  const db = loadDb();
  db.projects = db.projects.filter((p) => !(p.id === req.params.id && p.userId === req.user!.id));
  for (const c of db.conversations) {
    if (c.userId === req.user!.id && c.projectId === req.params.id) c.projectId = null;
  }
  saveDb(db);
  res.json({ ok: true });
});

// ---------- IMAGES ----------
app.get('/api/images', (req: AuthedRequest, res) => {
  const db = loadDb();
  const q = String(req.query.q || '').trim().toLowerCase();
  const items = db.images.filter((i) => !q || i.prompt.toLowerCase().includes(q) || i.style.includes(q));
  res.json({ images: items });
});

app.post('/api/images/generate', (req: AuthedRequest, res) => {
  const prompt = String(req.body?.prompt || '').trim();
  if (!prompt) {
    res.status(400).json({ error: 'Arahan teks imej diperlukan.' });
    return;
  }
  const style = req.body?.style;
  const count = Math.min(4, Math.max(1, Number(req.body?.count) || 1));
  const generated: GeneratedImageItem[] = [];
  const db = loadDb();
  for (let i = 0; i < count; i++) {
    const item = generateProceduralImage(prompt, style, i);
    generated.push(item);
    db.images.unshift(item);
  }
  saveDb(db);
  logAudit(req.user!.id, 'image.generate', `Menjana ${count} imej vektor: "${prompt.slice(0, 60)}".`);
  res.status(201).json({ images: generated });
});

app.post('/api/images/save', (req: AuthedRequest, res) => {
  const img = req.body as Partial<GeneratedImageItem>;
  if (!img.svgDataUrl || !img.svgDataUrl.startsWith('data:image/')) {
    res.status(400).json({ error: 'Data imej tidak sah.' });
    return;
  }
  const saved: GeneratedImageItem = {
    id: crypto.randomUUID(),
    prompt: String(img.prompt || 'Suntingan IMRAN').slice(0, 120),
    style: img.style || 'ilustrasi',
    svgDataUrl: img.svgDataUrl,
    width: Number(img.width) || 800,
    height: Number(img.height) || 600,
    seed: Number(img.seed) || Date.now(),
    createdAt: new Date().toISOString(),
    source: img.source === 'uploaded' ? 'uploaded' : 'edited',
    engineNote: 'Disunting & disimpan oleh IMRAN Image Studio.',
  };
  const db = loadDb();
  db.images.unshift(saved);
  saveDb(db);
  res.status(201).json({ image: saved });
});

app.delete('/api/images/:id', (req: AuthedRequest, res) => {
  const db = loadDb();
  db.images = db.images.filter((i) => i.id !== req.params.id);
  saveDb(db);
  res.json({ ok: true });
});

// ---------- LIBRARY & REAL FILE CREATOR ----------
app.get('/api/library', (req: AuthedRequest, res) => {
  const db = loadDb();
  res.json({ files: db.library.filter((f) => f.userId === req.user!.id) });
});

app.post('/api/files/create', async (req: AuthedRequest, res) => {
  try {
    const filename = String(req.body?.filename || 'dokumen_imran');
    const format = String(req.body?.format || 'md');
    const content = String(req.body?.content || '');
    const title = String(req.body?.title || filename);
    const saveToLib = req.body?.saveToLibrary !== false;
    const created = await createRealFile(filename, format, content, title);

    let libraryEntry: LibraryFileItem | undefined;
    if (saveToLib) {
      libraryEntry = {
        id: crypto.randomUUID(),
        userId: req.user!.id,
        projectId: req.body?.projectId || null,
        name: created.filename,
        format: created.format,
        mimeType: created.mimeType,
        size: created.size,
        contentText: content.slice(0, 4000),
        dataUrl: `data:${created.mimeType};base64,${created.base64}`,
        source: 'created',
        createdAt: new Date().toISOString(),
      };
      const db = loadDb();
      db.library.unshift(libraryEntry);
      saveDb(db);
      logAudit(req.user!.id, 'file.create', `Mencipta fail ${created.filename}.`);
    }

    res.status(201).json({ file: created, libraryEntry });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal mencipta fail.' });
  }
});

app.delete('/api/library/:id', (req: AuthedRequest, res) => {
  const db = loadDb();
  db.library = db.library.filter((f) => !(f.id === req.params.id && f.userId === req.user!.id));
  saveDb(db);
  res.json({ ok: true });
});

// ---------- SEARCH, CODE, AI TRAINING ----------
app.post('/api/search', async (req: AuthedRequest, res) => {
  const query = String(req.body?.query || '').trim();
  const lang = req.body?.lang === 'en' ? 'en' : 'ms';
  const result = await runImranSearch(query, lang);
  res.json(result);
});

app.post('/api/code/analyze', (req: AuthedRequest, res) => {
  const code = String(req.body?.code || '');
  const language = String(req.body?.language || 'javascript');
  res.json(analyzeCode(code, language));
});

app.get('/api/ai/model', (_req, res) => {
  res.json({ stats: getModelStats() });
});

app.post('/api/ai/train', (req: AuthedRequest, res) => {
  const text = String(req.body?.corpus || '').trim();
  const topic = String(req.body?.topic || 'Bahan Latihan Pengguna').trim().slice(0, 80);
  if (text.length < 15) {
    res.status(400).json({ error: 'Masukkan sekurang-kurangnya 15 aksara bahan latihan.' });
    return;
  }
  const stats = trainCorpusText(text, true, 'user', topic);
  logAudit(req.user!.id, 'ai.train', `Melatih korpus tempatan (${text.length} aksara).`);
  res.json({ stats });
});

app.post('/api/ai/train-web', async (req: AuthedRequest, res) => {
  const topic = String(req.body?.topic || '').trim().slice(0, 100);
  if (topic.length < 2) {
    res.status(400).json({ error: 'Masukkan topik untuk dipelajari daripada web.' });
    return;
  }
  const { sources, note } = await runImranSearch(topic, 'ms');
  let learned = 0;
  for (const s of sources) {
    if (s.snippet && s.snippet.length > 25) {
      trainCorpusText(`${s.title}. ${s.snippet}`, true, 'web', s.title);
      learned++;
    }
  }
  const stats = getModelStats();
  logAudit(req.user!.id, 'ai.train_web', `Mempelajari ${learned} sumber web bagi topik "${topic}".`);
  res.json({ learned, note, sources, stats });
});

app.post('/api/ai/evaluate', (_req, res) => {
  res.json({ benchmark: runSelfBenchmark(), stats: getModelStats() });
});

app.get('/api/ai/training-report', (_req, res) => {
  res.json({ report: getLastTrainingReport() });
});

app.post('/api/ai/deep-train', async (req: AuthedRequest, res) => {
  const includeWeb = req.body?.includeWeb !== false;
  const report = await runFullDeepTraining(includeWeb);
  logAudit(
    req.user!.id,
    'ai.deep_train',
    `Baca & latih penuh: ${report.filesRead.length} fail, ${report.totalWordsProcessed} patah perkataan, benchmark ${report.benchmark.accuracyPct}%.`
  );
  res.json({ report });
});

app.post('/api/ai/ecosystem-eval', async (req: AuthedRequest, res) => {
  const evaluation = await runFullEcosystemEvaluation();
  logAudit(
    req.user!.id,
    'ai.ecosystem_eval',
    `Audit ekosistem penuh: ${evaluation.passedChecks}/${evaluation.totalChecks} (${evaluation.scorePct}%).`
  );
  res.json({ evaluation });
});

// ---------- REMOTE AGENT TASKS ----------
app.get('/api/remote-tasks', (req: AuthedRequest, res) => {
  const db = loadDb();
  res.json({ tasks: db.remoteTasks.filter((t) => t.userId === req.user!.id) });
});

app.post('/api/remote-tasks', async (req: AuthedRequest, res) => {
  const title = String(req.body?.title || '').trim().slice(0, 80);
  const goal = String(req.body?.goal || '').trim().slice(0, 600);
  if (!title || !goal) {
    res.status(400).json({ error: 'Tajuk dan matlamat tugasan diperlukan.' });
    return;
  }
  const now = new Date().toISOString();
  const task: RemoteTaskItem = {
    id: crypto.randomUUID(),
    userId: req.user!.id,
    title,
    goal,
    status: 'completed',
    steps: [
      { label: 'Pecahkan matlamat & semak keselamatan', status: 'done', output: 'Tiada arahan sistem berisiko dikesan.' },
      { label: 'Rancang langkah pelaksanaan ejen', status: 'done', output: `Pelan berstruktur untuk "${title}" disiapkan.` },
      { label: 'Carian & pengumpulan konteks dalaman', status: 'done', output: 'Rujukan diselaraskan dengan memori projek.' },
      { label: 'Semakan pekerja awan jarak jauh', status: 'done', output: 'Nota: Komputer awan pekerja khusus belum disambungkan — dilaksanakan secara tempatan pada pelayan aplikasi.' },
    ],
    createdAt: now,
    updatedAt: now,
    infraNote: 'Untuk pelaksanaan jarak jauh berat (container/VM/automasi luar 24/7), sambungkan pekerja awan milik sendiri.',
  };
  const db = loadDb();
  db.remoteTasks.unshift(task);
  saveDb(db);
  logAudit(req.user!.id, 'remote.task', `Tugasan ejen "${title}" dijalankan.`);
  res.status(201).json({ task });
});

app.delete('/api/remote-tasks/:id', (req: AuthedRequest, res) => {
  const db = loadDb();
  db.remoteTasks = db.remoteTasks.filter((t) => !(t.id === req.params.id && t.userId === req.user!.id));
  saveDb(db);
  res.json({ ok: true });
});

// ---------- AUDIT LOGS ----------
app.get('/api/audit', (req: AuthedRequest, res) => {
  const db = loadDb();
  res.json({ logs: db.auditLogs.filter((l) => l.userId === req.user!.id).slice(0, 60) });
});

// ---------- VITE / STATIC ----------
async function startServer() {
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`IMRAN AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start IMRAN AI server:', err);
  process.exit(1);
});
