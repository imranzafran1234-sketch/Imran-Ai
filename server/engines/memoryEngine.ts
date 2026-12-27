import crypto from 'crypto';
import type { MemoryItem } from '../../src/types';
import { loadDb, saveDb } from '../db';

const STOP_WORDS = new Set([
  'dan', 'atau', 'yang', 'ini', 'itu', 'adalah', 'untuk', 'dengan', 'dari', 'pada', 'ke',
  'di', 'saya', 'aku', 'awak', 'kita', 'kami', 'dia', 'mereka', 'ada', 'tiada', 'tak', 'tidak',
  'the', 'a', 'an', 'is', 'are', 'was', 'were', 'in', 'on', 'at', 'to', 'for', 'of', 'and', 'or', 'my', 'i', 'you',
]);

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\u00C0-\u024F\s]/gi, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

function similarity(tokensA: string[], tokensB: string[]): number {
  if (tokensA.length === 0 || tokensB.length === 0) return 0;
  const setA = new Set(tokensA);
  const setB = new Set(tokensB);
  let overlap = 0;
  for (const t of setA) {
    if (setB.has(t)) overlap++;
  }
  return overlap / Math.sqrt(setA.size * setB.size);
}

export function searchMemories(userId: string, query: string, projectId?: string | null, limit = 5): MemoryItem[] {
  const db = loadDb();
  const qTokens = tokenize(query);
  const candidates = db.memories.filter(
    (m) => m.userId === userId && (!projectId || !m.projectId || m.projectId === projectId)
  );
  if (candidates.length === 0) return [];
  if (qTokens.length === 0) return candidates.slice(0, limit);

  return candidates
    .map((mem) => {
      const mTokens = mem.keywords.length > 0 ? mem.keywords : tokenize(mem.content);
      const score = similarity(qTokens, mTokens) + mem.importance * 0.05;
      return { mem, score };
    })
    .filter((item) => item.score > 0.12)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.mem);
}

export function upsertMemory(
  userId: string,
  content: string,
  category: MemoryItem['category'] = 'fact',
  projectId: string | null = null,
  importance = 2
): { memory: MemoryItem; replaced?: boolean } {
  const db = loadDb();
  const cleaned = content.trim().slice(0, 400);
  const keywords = Array.from(new Set(tokenize(cleaned))).slice(0, 14);
  const now = new Date().toISOString();

  // Contradiction / near-duplicate check
  const existing = db.memories.find((m) => {
    if (m.userId !== userId || m.category !== category) return false;
    if (category === 'identity' && /nama\s+saya|my\s+name/i.test(m.content) && /nama\s+saya|my\s+name/i.test(cleaned)) {
      return true;
    }
    return similarity(keywords, m.keywords) > 0.72;
  });

  if (existing) {
    existing.content = cleaned;
    existing.keywords = keywords;
    existing.importance = Math.max(existing.importance, importance);
    existing.updatedAt = now;
    saveDb(db);
    return { memory: existing, replaced: true };
  }

  const memory: MemoryItem = {
    id: crypto.randomUUID(),
    userId,
    content: cleaned,
    category,
    keywords,
    projectId,
    importance,
    createdAt: now,
    updatedAt: now,
  };
  db.memories.unshift(memory);
  saveDb(db);
  return { memory, replaced: false };
}

export function forgetMemoriesByQuery(userId: string, query: string): number {
  const db = loadDb();
  const qTokens = tokenize(query);
  if (qTokens.length === 0) return 0;
  const before = db.memories.length;
  db.memories = db.memories.filter((m) => {
    if (m.userId !== userId) return true;
    const score = similarity(qTokens, m.keywords.length ? m.keywords : tokenize(m.content));
    return score < 0.35;
  });
  const removed = before - db.memories.length;
  if (removed > 0) saveDb(db);
  return removed;
}

export function autoExtractMemories(
  userId: string,
  text: string,
  projectId: string | null = null
): { saved: MemoryItem[]; forgotten: number } {
  const saved: MemoryItem[] = [];
  let forgotten = 0;

  // Explicit forget request
  const forgetMatch = text.match(/(?:lupakan|padam memori|forget)\s+(?:tentang|about|pasal)?\s*(.+)/i);
  if (forgetMatch) {
    forgotten = forgetMemoriesByQuery(userId, forgetMatch[1]);
    return { saved, forgotten };
  }

  // Name detection
  const nameMatch = text.match(/(?:nama saya|panggil saya|my name is|call me)\s+([A-Za-z][A-Za-z\s'-]{1,28}?)(?:[.,!?]|$)/i);
  if (nameMatch) {
    const r = upsertMemory(userId, `Nama pengguna ialah ${nameMatch[1].trim()}.`, 'identity', null, 5);
    saved.push(r.memory);
  }

  // Preference detection
  const prefMatch = text.match(/(?:saya suka|saya gemar|i love|i prefer|i like)\s+([^.!?]{3,90})/i);
  if (prefMatch) {
    const r = upsertMemory(userId, `Pengguna suka: ${prefMatch[1].trim()}.`, 'preference', projectId, 3);
    saved.push(r.memory);
  }

  // Project detection
  const projMatch = text.match(/(?:projek saya|saya sedang bina|i am building|my project is)\s+([^.!?]{4,110})/i);
  if (projMatch) {
    const r = upsertMemory(userId, `Projek pengguna: ${projMatch[1].trim()}.`, 'project', projectId, 4);
    saved.push(r.memory);
  }

  // Explicit remember instruction
  const remMatch = text.match(/(?:ingat ini|tolong ingat|remember that|ingat bahawa)[:\s]+([^.!?]{4,160})/i);
  if (remMatch) {
    const r = upsertMemory(userId, remMatch[1].trim(), 'instruction', projectId, 5);
    saved.push(r.memory);
  }

  return { saved, forgotten };
}
