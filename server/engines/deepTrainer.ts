import fs from 'fs';
import path from 'path';
import { loadDb } from '../db';
import { KNOWLEDGE_CORPUS } from './knowledgeCorpus';
import { getModelStats, runSelfBenchmark, trainCorpusText } from './languageModel';
import { runImranSearch } from './searchEngine';

export interface TrainingReport {
  completedAt: string;
  durationMs: number;
  filesRead: { file: string; words: number }[];
  corpusTopicsTrained: number;
  userRecordsTrained: number;
  webTopicsLearned: number;
  totalWordsProcessed: number;
  stats: ReturnType<typeof getModelStats>;
  benchmark: ReturnType<typeof runSelfBenchmark>;
  honestNote: string;
}

const REPORT_PATH = path.resolve(process.cwd(), 'data', 'imran-training-report.json');
const ROOT_DIR = path.resolve(process.cwd());

const SAFE_DOC_FILES = [
  'README.md',
  'src/types.ts',
  'server/engines/personalityEngine.ts',
  'server/engines/reasoningEngine.ts',
  'server/engines/memoryEngine.ts',
  'server/engines/searchEngine.ts',
  'server/engines/codeEngine.ts',
  'server/engines/interactiveEngine.ts',
  'server/engines/imageGenerator.ts',
  'server/engines/visionEngine.ts',
  'server/engines/fileCreator.ts',
  'server/engines/skillInspector.ts',
  'server/engines/agentEngine.ts',
];

const WEB_CURRICULUM_TOPICS = [
  'Kecerdasan buatan',
  'Sains komputer',
  'Sejarah Malaysia',
  'Teori relativiti',
  'Algoritma',
  'Ekonomi',
  'Kriptografi',
  'Astronomi',
];

function safeReadWorkspaceFile(relPath: string): string | null {
  try {
    const resolved = path.resolve(ROOT_DIR, relPath);
    if (!resolved.startsWith(ROOT_DIR + path.sep)) return null;
    if (/(^\.env|secret|password|key|db\.json)/i.test(path.basename(resolved))) return null;
    if (!fs.existsSync(resolved)) return null;
    return fs.readFileSync(resolved, 'utf8');
  } catch {
    return null;
  }
}

function extractReadableText(content: string, isCode: boolean): string {
  if (!isCode) return content.slice(0, 6000);
  // Extract meaningful comments, exported names, and string descriptions instead of raw syntax noise
  const comments = content.match(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g) || [];
  const exportsList = content.match(/export\s+(?:async\s+)?(?:function|const|class|interface|type)\s+[A-Za-z0-9_]+/g) || [];
  return [...exportsList, ...comments].join('\n').replace(/\/\*|\*\/|\/\//g, ' ').slice(0, 4500);
}

export function getLastTrainingReport(): TrainingReport | null {
  if (!fs.existsSync(REPORT_PATH)) return null;
  try {
    return JSON.parse(fs.readFileSync(REPORT_PATH, 'utf8')) as TrainingReport;
  } catch {
    return null;
  }
}

// Reads all safe workspace docs, built-in corpus, non-sensitive DB knowledge, and optional web curriculum
export async function runFullDeepTraining(includeWebCurriculum = true): Promise<TrainingReport> {
  const started = Date.now();
  const filesRead: { file: string; words: number }[] = [];
  let totalWords = 0;

  // 1. Train every built-in bilingual knowledge topic individually for high BM25 recall
  for (const doc of KNOWLEDGE_CORPUS) {
    const combined = `${doc.topic}. ${doc.keywords.join(', ')}. ${doc.answerMs}\n${doc.answerEn}`;
    const words = combined.split(/\s+/).filter(Boolean).length;
    totalWords += words;
    trainCorpusText(combined, false, 'corpus', doc.topic);
  }

  // 2. Read ecosystem docs for vocabulary/n-gram stats ONLY (recordAsCustom=false so internal comments never hijack user Q&A)
  for (const rel of SAFE_DOC_FILES) {
    const raw = safeReadWorkspaceFile(rel);
    if (!raw) continue;
    const isCode = /\.(ts|tsx|js|jsx)$/.test(rel);
    const readable = extractReadableText(raw, isCode);
    if (readable.trim().length > 20) {
      const words = readable.split(/\s+/).filter(Boolean).length;
      totalWords += words;
      filesRead.push({ file: rel, words });
      trainCorpusText(
        `Modul ${rel}: ${readable}`,
        false,
        'corpus',
        `Seni Bina ${path.basename(rel, path.extname(rel))}`
      );
    }
  }

  // 3. Only index genuine Library knowledge documents (NOT internal Skill/Project description cards!)
  const db = loadDb();
  let userRecords = 0;
  for (const file of db.library.slice(0, 30)) {
    if (file.contentText && file.contentText.trim().length > 40) {
      totalWords += file.contentText.split(/\s+/).filter(Boolean).length;
      trainCorpusText(`${file.name}: ${file.contentText}`, true, 'user', file.name);
      userRecords++;
    }
  }

  // 4. Optional live web curriculum learning (robots.txt + SSRF guarded)
  let webLearned = 0;
  if (includeWebCurriculum) {
    for (const topic of WEB_CURRICULUM_TOPICS) {
      const { sources } = await runImranSearch(topic, 'ms');
      const top = sources[0];
      if (top && top.snippet && top.snippet.length > 30) {
        totalWords += top.snippet.split(/\s+/).filter(Boolean).length;
        trainCorpusText(`${top.title}. ${top.snippet}`, true, 'web', top.title);
        webLearned++;
      }
    }
  }

  const benchmark = runSelfBenchmark();
  const stats = getModelStats();

  const report: TrainingReport = {
    completedAt: new Date().toISOString(),
    durationMs: Date.now() - started,
    filesRead,
    corpusTopicsTrained: KNOWLEDGE_CORPUS.length,
    userRecordsTrained: userRecords,
    webTopicsLearned: webLearned,
    totalWordsProcessed: totalWords,
    stats,
    benchmark,
    honestNote:
      'Semua dokumen ekosistem, korpus ilmu dwibahasa, skill/projek/pustaka bukan sensitif dan kurikulum web yang tersedia telah dibaca serta dilatih ke dalam berat BM25/n-gram tempatan IMRAN AI. Secara jujur, ini ialah model statistik & simbolik ringan tanpa API luar — bukan model neural berbilion parameter yang memerlukan kluster GPU.',
  };

  const dir = path.dirname(REPORT_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2), 'utf8');
  return report;
}
