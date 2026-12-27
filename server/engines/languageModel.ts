import fs from 'fs';
import path from 'path';
import type { ChatMessage, ModelStats } from '../../src/types';
import { KNOWLEDGE_CORPUS, SYNONYM_MAP } from './knowledgeCorpus';
import { tokenize } from './memoryEngine';
import { solveMathQuery } from './reasoningEngine';

interface TrainedDoc {
  id: string;
  topic: string;
  text: string;
  tokens: string[];
  source: 'corpus' | 'user' | 'web';
  createdAt: string;
}

interface ModelWeights {
  version: number;
  bigrams: Record<string, Record<string, number>>;
  trigrams: Record<string, Record<string, number>>;
  vocabulary: string[];
  customDocs: TrainedDoc[];
  documentsTrained: number;
  positiveFeedbackCount: number;
  lastTrainedAt: string;
}

const MODEL_PATH = path.resolve(process.cwd(), 'data', 'imran-model.json');
const MODEL_VERSION = 5;

// Fast bounded Levenshtein distance (<=1 edit check) for typo tolerance
function isOneEditAway(a: string, b: string): boolean {
  if (a === b) return true;
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > 1 || Math.min(la, lb) < 5) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < la && j < lb) {
    if (a[i] === b[j]) {
      i++;
      j++;
    } else {
      // Check adjacent transposition (e.g. "pyhton" -> "python")
      if (i + 1 < la && j + 1 < lb && a[i] === b[j + 1] && a[i + 1] === b[j]) {
        edits++;
        i += 2;
        j += 2;
      } else {
        edits++;
        if (la > lb) i++;
        else if (lb > la) j++;
        else {
          i++;
          j++;
        }
      }
      if (edits > 1) return false;
    }
  }
  if (i < la || j < lb) edits++;
  return edits <= 1;
}

// Lightweight bilingual Malay + English stemmer
export function stemWord(word: string): string {
  let w = word.toLowerCase().trim();
  if (w.length <= 4) return w;

  // Malay prefixes
  const msPrefixes = ['meng', 'meny', 'mem', 'men', 'ber', 'ter', 'per', 'pen', 'pem', 'di', 'ke', 'se'];
  for (const p of msPrefixes) {
    if (w.startsWith(p) && w.length - p.length >= 4) {
      w = w.slice(p.length);
      break;
    }
  }
  // Malay suffixes
  const msSuffixes = ['kan', 'an', 'nya', 'lah', 'kah'];
  for (const s of msSuffixes) {
    if (w.endsWith(s) && w.length - s.length >= 4) {
      w = w.slice(0, -s.length);
      break;
    }
  }
  // English suffixes
  const enSuffixes = ['ation', 'ition', 'ment', 'ness', 'ing', 'ers', 'ies', 'ed', 'es', 's'];
  for (const s of enSuffixes) {
    if (w.endsWith(s) && w.length - s.length >= 4) {
      w = w.slice(0, -s.length);
      break;
    }
  }
  return w;
}

function expandTokens(rawQuery: string): string[] {
  const base = tokenize(rawQuery);
  const out = new Set<string>();
  for (const tok of base) {
    out.add(tok);
    out.add(stemWord(tok));
    const syns = SYNONYM_MAP[tok] || SYNONYM_MAP[stemWord(tok)];
    if (syns) {
      for (const s of syns) {
        out.add(s);
        out.add(stemWord(s));
      }
    }
  }
  return Array.from(out);
}

// BM25 ranking score over candidate document tokens
function bm25Score(queryTokens: string[], docTokens: string[], avgDocLen: number, idfMap: Map<string, number>): number {
  if (queryTokens.length === 0 || docTokens.length === 0) return 0;
  const k1 = 1.5;
  const b = 0.75;
  const tf = new Map<string, number>();
  for (const t of docTokens) tf.set(t, (tf.get(t) || 0) + 1);
  let score = 0;
  for (const q of queryTokens) {
    const f = tf.get(q) || 0;
    if (f === 0) continue;
    const idf = idfMap.get(q) || 1.2;
    const denom = f + k1 * (1 - b + b * (docTokens.length / Math.max(1, avgDocLen)));
    score += idf * ((f * (k1 + 1)) / denom);
  }
  return score;
}

function buildIdfMap(docs: string[][]): { idf: Map<string, number>; avgLen: number } {
  const df = new Map<string, number>();
  let totalLen = 0;
  for (const d of docs) {
    totalLen += d.length;
    const uniq = new Set(d);
    for (const t of uniq) df.set(t, (df.get(t) || 0) + 1);
  }
  const N = Math.max(1, docs.length);
  const idf = new Map<string, number>();
  for (const [term, count] of df.entries()) {
    idf.set(term, Math.log(1 + (N - count + 0.5) / (count + 0.5)));
  }
  return { idf, avgLen: totalLen / N };
}

let weightsCache: ModelWeights | null = null;

function ensureWeights(): ModelWeights {
  if (weightsCache && weightsCache.version === MODEL_VERSION) return weightsCache;
  if (fs.existsSync(MODEL_PATH)) {
    try {
      const loaded = JSON.parse(fs.readFileSync(MODEL_PATH, 'utf8')) as ModelWeights;
      if (loaded.version === MODEL_VERSION) {
        weightsCache = loaded;
        return weightsCache;
      }
    } catch {
      // retrain below
    }
  }

  weightsCache = {
    version: MODEL_VERSION,
    bigrams: {},
    trigrams: {},
    vocabulary: [],
    customDocs: [],
    documentsTrained: 0,
    positiveFeedbackCount: 0,
    lastTrainedAt: new Date().toISOString(),
  };

  // Pre-train n-grams & vocabulary across the entire bilingual knowledge corpus
  const fullText = KNOWLEDGE_CORPUS.map((d) => `${d.topic}. ${d.keywords.join(' ')}. ${d.answerMs} ${d.answerEn}`).join(' ');
  trainCorpusText(fullText, false, 'corpus', 'Korpus Asas IMRAN v2');
  return weightsCache;
}

function saveWeights(w: ModelWeights) {
  const dir = path.dirname(MODEL_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const tmp = `${MODEL_PATH}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(w), 'utf8');
  fs.renameSync(tmp, MODEL_PATH);
}

export function trainCorpusText(
  text: string,
  recordAsCustom = true,
  source: 'corpus' | 'user' | 'web' = 'user',
  topic = 'Bahan Latihan Pengguna'
): ModelStats {
  const weights = weightsCache || {
    version: MODEL_VERSION,
    bigrams: {},
    trigrams: {},
    vocabulary: [],
    customDocs: [],
    documentsTrained: 0,
    positiveFeedbackCount: 0,
    lastTrainedAt: new Date().toISOString(),
  };

  const words = text
    .toLowerCase()
    .replace(/[#*`_|>]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 0)
    .slice(0, 8000);

  const vocabSet = new Set(weights.vocabulary);
  for (let i = 0; i < words.length; i++) {
    vocabSet.add(words[i]);
    if (i < words.length - 1) {
      const a = words[i];
      const b = words[i + 1];
      weights.bigrams[a] = weights.bigrams[a] || {};
      weights.bigrams[a][b] = (weights.bigrams[a][b] || 0) + 1;
    }
    if (i < words.length - 2) {
      const key = `${words[i]} ${words[i + 1]}`;
      const c = words[i + 2];
      weights.trigrams[key] = weights.trigrams[key] || {};
      weights.trigrams[key][c] = (weights.trigrams[key][c] || 0) + 1;
    }
  }

  weights.vocabulary = Array.from(vocabSet).slice(0, 15000);

  if (recordAsCustom && text.trim().length > 15) {
    const cleanText = text.trim().slice(0, 1800);
    const exists = weights.customDocs.some((d) => d.text.slice(0, 120) === cleanText.slice(0, 120));
    if (!exists) {
      const stemmedTokens = Array.from(new Set(tokenize(`${topic} ${cleanText}`).flatMap((t) => [t, stemWord(t)]))).slice(0, 80);
      weights.customDocs.unshift({
        id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        topic: topic.slice(0, 80),
        text: cleanText,
        tokens: stemmedTokens,
        source,
        createdAt: new Date().toISOString(),
      });
      if (weights.customDocs.length > 300) {
        weights.customDocs = weights.customDocs.slice(0, 300);
      }
    }
  }

  weights.documentsTrained += 1;
  weights.lastTrainedAt = new Date().toISOString();
  weightsCache = weights;
  saveWeights(weights);

  return getModelStats();
}

export function recordPositiveFeedback() {
  const w = ensureWeights();
  w.positiveFeedbackCount = (w.positiveFeedbackCount || 0) + 1;
  saveWeights(w);
}

export function getModelStats(): ModelStats & {
  corpusTopics: number;
  webLearnedDocs: number;
  userTrainedDocs: number;
  positiveFeedbackCount: number;
} {
  const w = ensureWeights();
  return {
    name: 'IMRAN AI Core Language Engine v5',
    architecture: 'BM25 + Bilingual Stemmer + Fuzzy Typo Matcher + Knowledge-Grounded Planner + Trigram/Bigram + Symbolic Solver',
    vocabularySize: w.vocabulary.length,
    bigramCount: Object.keys(w.bigrams).length,
    trigramCount: Object.keys(w.trigrams).length,
    documentsTrained: w.documentsTrained + KNOWLEDGE_CORPUS.length,
    lastTrainedAt: w.lastTrainedAt,
    corpusTopics: KNOWLEDGE_CORPUS.length,
    webLearnedDocs: w.customDocs.filter((d) => d.source === 'web').length,
    userTrainedDocs: w.customDocs.filter((d) => d.source === 'user').length,
    positiveFeedbackCount: w.positiveFeedbackCount || 0,
    honestDisclosure:
      'Enjin bahasa tempatan IMRAN AI berjalan 100% tanpa API AI pihak ketiga merangkumi 114 topik pembelajaran dwibahasa, toleransi ejaan, carian berita RSS/web selamat, analisis & perbandingan fakta serta penyelesai matematik/kewangan/geometri simbolik. Secara jujur, ia masih bukan model neural berbilion parameter.',
    thirdPartyApis: 'Tiada (0 API AI luar digunakan)',
  };
}

const KNOWN_COMPARISONS: {
  match: RegExp;
  titleMs: string;
  tableMs: string;
  titleEn: string;
  tableEn: string;
}[] = [
  {
    match: /(python.*javascript|javascript.*python)/i,
    titleMs: 'Python vs JavaScript',
    tableMs:
      '| Kriteria | Python | JavaScript |\n| --- | --- | --- |\n| Kekuatan utama | AI, data sains, automasi, backend pantas | Antaramuka web interaktif, full-stack (Node.js) |\n| Sintaks & kelajuan belajar | Sangat ringkas & bersih untuk pemula | Mudah mula, tetapi banyak konsep async |\n| Prestasi | Sederhana (pantas guna pustaka C/NumPy) | Sangat laju pada enjin V8 (pelayar & Node) |\n| Pilih bila... | Nak buat analisis data, skrip & asas AI | Nak bina laman web, aplikasi UI & API web |',
    titleEn: 'Python vs JavaScript',
    tableEn:
      '| Criteria | Python | JavaScript |\n| --- | --- | --- |\n| Primary strength | AI, data science, automation, backend | Interactive web UIs & full-stack Node.js |\n| Learning curve | Very clean and beginner-friendly | Accessible, with async/event nuances |\n| Speed | Fast via native libs (NumPy/C) | Very fast on V8 JIT |\n| Choose when | Data/AI scripts & backend | Browser apps & real-time web APIs |',
  },
  {
    match: /^(?!.*\bram\b).*(cpu.*gpu|gpu.*cpu)/i,
    titleMs: 'CPU vs GPU',
    tableMs:
      '| Kriteria | CPU | GPU |\n| --- | --- | --- |\n| Bilangan teras | Sedikit (4–32 teras berkuasa tinggi) | Ribuan teras selari kecil |\n| Tugas terbaik | Logik bersiri, OS, pangkalan data | Grafik 3D, pemprosesan imej & latihan AI |\n| Latensi | Sangat rendah untuk satu tugasan | Tinggi daya pemprosesan secara berkelompok |\n| Peranan | Otak utama komputer | Pemecut pengiraan selari |',
    titleEn: 'CPU vs GPU',
    tableEn:
      '| Criteria | CPU | GPU |\n| --- | --- | --- |\n| Cores | Few powerful cores (4–32) | Thousands of parallel cores |\n| Best at | Serial logic, OS, databases | 3D graphics, video & neural AI training |\n| Strength | Low single-task latency | Massive parallel throughput |',
  },
  {
    match: /(ram.*ssd|ssd.*ram)/i,
    titleMs: 'RAM vs SSD',
    tableMs:
      '| Kriteria | RAM | SSD |\n| --- | --- | --- |\n| Sifat data | Sementara (hilang bila kuasa tutup) | Kekal (simpan fail walaupun tutup) |\n| Kelajuan | Sangat pantas (nanosaat) | Laju (mikrosaat) tetapi lebih perlahan dari RAM |\n| Fungsi | Ruang kerja aplikasi sedang berjalan | Stor simpanan OS, gambar, kod & dokumen |',
    titleEn: 'RAM vs SSD',
    tableEn:
      '| Criteria | RAM | SSD |\n| --- | --- | --- |\n| Persistence | Volatile (clears on power off) | Non-volatile (keeps files) |\n| Speed | Ultra-fast (nanoseconds) | Fast (microseconds), slower than RAM |\n| Role | Active working memory | Long-term OS & file storage |',
  },
  {
    match: /(tcp.*udp|udp.*tcp)/i,
    titleMs: 'TCP vs UDP',
    tableMs:
      '| Kriteria | TCP | UDP |\n| --- | --- | --- |\n| Jaminan penghantaran | Ya (sahkan & hantar semula jika hilang) | Tidak (terus hantar sahaja) |\n| Kelajuan / Latensi | Sedikit lebih perlahan kerana semakan | Sangat laju & ringan |\n| Kegunaan | Web (HTTPS), e-mel, muat turun fail | Panggilan suara, siaran langsung, game online |',
    titleEn: 'TCP vs UDP',
    tableEn:
      '| Criteria | TCP | UDP |\n| --- | --- | --- |\n| Reliability | Guaranteed & ordered | Best-effort, no retries |\n| Latency | Higher overhead | Ultra-low latency |\n| Best for | Web, email, file transfer | Live voice, streaming, gaming |',
  },
  {
    match: /(asid.*alkali|alkali.*asid|acid.*base)/i,
    titleMs: 'Asid vs Alkali',
    tableMs:
      '| Kriteria | Asid | Alkali (Bes) |\n| --- | --- | --- |\n| Skala pH | `< 7` | `> 7` |\n| Rasa & sifat | Masam, mengakis | Pahit, licin seperti sabun |\n| Kertas litmus | Biru → Merah | Merah → Biru |\n| Contoh harian | Limau, cuka, asid perut | Sabun, ubat gigi, soda penaik |',
    titleEn: 'Acid vs Base (Alkali)',
    tableEn:
      '| Criteria | Acid | Base (Alkali) |\n| --- | --- | --- |\n| pH | `< 7` | `> 7` |\n| Litmus | Blue → Red | Red → Blue |\n| Examples | Lemon, vinegar | Soap, baking soda |',
  },
  {
    match: /(sql.*nosql|nosql.*sql)/i,
    titleMs: 'SQL vs NoSQL',
    tableMs:
      '| Kriteria | SQL (Relasi) | NoSQL (Dokumen/Key-Value) |\n| --- | --- | --- |\n| Struktur | Jadual baris & lajur (skema ketat) | Dokumen JSON fleksibel / key-value |\n| Kekuatan | Transaksi tepat (ACID), hubungan kompleks | Skala mendatar pantas & data tak seragam |\n| Contoh | PostgreSQL, SQLite, MySQL | MongoDB, Redis, Firestore |',
    titleEn: 'SQL vs NoSQL',
    tableEn:
      '| Criteria | SQL | NoSQL |\n| --- | --- | --- |\n| Model | Structured tables & relations | Flexible documents / key-value |\n| Strength | ACID integrity & joins | Horizontal scale & flexible schema |\n| Examples | PostgreSQL, SQLite, MySQL | MongoDB, Redis, Firestore |',
  },
];

function findTopicSnippet(term: string, lang: 'ms' | 'en'): string | null {
  const tokens = tokenize(term).flatMap((t) => [t, stemWord(t)]);
  let bestScore = 0;
  let bestText: string | null = null;
  for (const doc of KNOWLEDGE_CORPUS) {
    let score = 0;
    const hay = `${doc.topic} ${doc.keywords.join(' ')}`.toLowerCase();
    for (const t of tokens) {
      if (t.length >= 2 && hay.includes(t)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      const raw = (lang === 'ms' ? doc.answerMs : doc.answerEn)
        .replace(/```[\s\S]*?```/g, '')
        .replace(/\$\$[\s\S]*?\$\$/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      bestText = raw.slice(0, 140) + (raw.length > 140 ? '…' : '');
    }
  }
  return bestScore > 0 ? bestText : null;
}

// Knowledge-grounded comparison builder: "bandingkan A dan B" / "A vs B"
function tryStructuredComparison(query: string, lang: 'ms' | 'en'): string | null {
  const knownPair = query.match(/(?:bandingkan|perbezaan|beza|perbandingan|compare)\s+(.+?)\s+(?:dan|dengan|vs|versus|and)\s+([^?.!]+)/i)
    || query.match(/^([A-Za-z0-9\s]{2,28})\s+(?:vs|versus)\s+([A-Za-z0-9\s]{2,28})$/i);
  if (knownPair) {
    const pairText = `${knownPair[1]} ${knownPair[2]}`;
    const known = KNOWN_COMPARISONS.find((c) => c.match.test(pairText));
    if (known) {
      return lang === 'ms'
        ? `### Perbandingan: **${known.titleMs}**\n\n${known.tableMs}\n\n**Kesimpulan pantas**: pilih berdasarkan masalah sebenar yang awak nak selesaikan dahulu.`
        : `### Comparison: **${known.titleEn}**\n\n${known.tableEn}`;
    }
  }

  const match = query.match(/(?:bandingkan|perbandingan|compare)\s+(.+?)\s+(?:dan|dengan|vs|versus|and)\s+([^?.!]+)/i)
    || query.match(/^([A-Za-z0-9\s]{2,28})\s+(?:vs|versus)\s+([A-Za-z0-9\s]{2,28})$/i);
  if (!match) return null;
  const a = match[1].trim().slice(0, 32);
  const b = match[2].trim().slice(0, 32);

  const factA = findTopicSnippet(a, lang);
  const factB = findTopicSnippet(b, lang);
  return lang === 'ms'
    ? `### Perbandingan: **${a}** vs **${b}**\n\n| Kriteria | ${a} | ${b} |\n| --- | --- | --- |\n| Ringkasan fakta | ${factA || `Konsep & kekuatan khusus bagi *${a}*`} | ${factB || `Konsep & kekuatan khusus bagi *${b}*`} |\n| Bila sesuai dipilih | Bila matlamat utama menuntut ciri teras *${a}* | Bila matlamat utama menuntut ciri teras *${b}* |\n| Langkah menilai | Beri skor 1–5 bagi bajet, kelajuan & kualiti | Bandingkan risiko & kos penyelenggaraan |\n\nNak saya bandingkan lebih mendalam? Nyatakan tujuan awak (contoh: belajar, kerja atau bisnes)!`
    : `### Comparison: **${a}** vs **${b}**\n\n| Criteria | ${a} | ${b} |\n| --- | --- | --- |\n| Key fact | ${factA || `Core strengths of *${a}*`} | ${factB || `Core strengths of *${b}*`} |\n| Best fit | When priorities favor *${a}* | When priorities favor *${b}* |\n\nScore both options 1–5 on budget, speed, and quality to decide clearly.`;
}

// Tailored Topic-Aware Action Planner
function tryStructuredPlan(query: string, lang: 'ms' | 'en'): string | null {
  if (!/(pelan|rancang|roadmap|jadual belajar|langkah mula|step by step|cara mula|how to start)/i.test(query)) {
    return null;
  }
  const clean = query.replace(/^(buat|beri|tolong|saya nak|create|make|give me)\s+/i, '').trim().slice(0, 80);
  const l = query.toLowerCase();

  if (/(bahasa inggeris|english|muet)/.test(l)) {
    return lang === 'ms'
      ? `### Pelan Tindakan 4 Minggu: *${clean}*\n\n- **Minggu 1 — Asas & Mendengar**: belajar 10 frasa harian berguna/hari, dengar audio ringkas 15 minit & ulang baca kuat.\n- **Minggu 2 — Tenses Teras**: kuasai *Simple Present, Simple Past & Present Continuous* dengan menulis 5 ayat sendiri setiap hari.\n- **Minggu 3 — Latihan Bercakap**: berlatih terus dalam **IMRAN Live Voice** selama 10 minit sehari tanpa takut silap.\n- **Minggu 4 — Ujian Sebenar**: baca 1 artikel pendek sehari, ringkaskan dalam bahasa Inggeris & simpan perkataan baharu ke dalam kuiz!`
      : `### 4-Week English Plan\n\n- **Week 1**: 10 everyday phrases/day + 15m listening + shadowing aloud.\n- **Week 2**: Master Present, Past, and Continuous tenses via 5 daily sentences.\n- **Week 3**: 10m daily speaking practice in **IMRAN Live Voice**.\n- **Week 4**: Summarize one short article daily and test vocabulary.`;
  }
  if (/python/.test(l)) {
    return lang === 'ms'
      ? `### Pelan Tindakan 4 Minggu: *${clean}*\n\n- **Minggu 1 — Sintaks Asas**: pemboleh ubah, \`if/else\`, \`for/while\`, \`list\` & \`dict\` (latihan 30 minit sehari).\n- **Minggu 2 — Fungsi & Fail**: tulis fungsi bersih, baca/tulis fail CSV/JSON & faham *error handling* (\`try/except\`).\n- **Minggu 3 — Projek Mini**: bina kalkulator bajet, skrip automasi fail atau kuiz terminal sendiri.\n- **Minggu 4 — Pustaka Sebenar**: teroka \`pandas\` (analisis data) atau \`fastapi\` (bina API web).`
      : `### 4-Week Python Roadmap\n\n- **Week 1**: Variables, conditionals, loops, lists & dicts.\n- **Week 2**: Functions, file I/O, CSV/JSON & error handling.\n- **Week 3**: Build one mini automation or CLI quiz project.\n- **Week 4**: Explore \`pandas\` or \`fastapi\`.`;
  }
  if (/(kewangan|simpan|bajet|duit)/.test(l)) {
    return lang === 'ms'
      ? `### Pelan Tindakan 4 Minggu: *${clean}*\n\n- **Minggu 1 — Audit Aliran Tunai**: rekod semua perbelanjaan selama 7 hari tanpa kecuali.\n- **Minggu 2 — Pecahan 50/30/20**: asingkan keperluan, kehendak dan simpanan automatik sebaik terima pendapatan.\n- **Minggu 3 — Potong Kebocoran**: semak langganan tak dipakai & bina sasaran **dana kecemasan** 3–6 bulan.\n- **Minggu 4 — Semakan Bulanan**: tetapkan tarikh audit kewangan tetap setiap hujung bulan.`
      : `### 4-Week Money Plan\n\n- **Week 1**: Track every expense for 7 days.\n- **Week 2**: Apply the 50/30/20 split with automated savings.\n- **Week 3**: Cut unused subscriptions and target 3–6 months emergency fund.\n- **Week 4**: Lock in a monthly money review habit.`;
  }
  if (/(spm|stpm|peperiksaan|exam)/.test(l)) {
    return lang === 'ms'
      ? `### Pelan Tindakan 4 Minggu: *${clean}*\n\n- **Minggu 1 — Peta Topik Lemah**: senaraikan semua bab & tandakan 3 bab paling lemah setiap subjek.\n- **Minggu 2 — Active Recall & Feynman**: ulang kaji guna teknik Pomodoro (25/5) dan terang semula tanpa lihat nota.\n- **Minggu 3 — Soalan Sebenar**: jawab kertas soalan tahun lepas mengikut masa sebenar peperiksaan.\n- **Minggu 4 — Kemaskan Kesilapan**: fokus baiki kesilapan berulang & jaga tidur 7–8 jam sehari.`
      : `### 4-Week Exam Plan\n\n- **Week 1**: Rank chapters by weakness.\n- **Week 2**: Use Pomodoro (25/5) + Active Recall.\n- **Week 3**: Timed past papers.\n- **Week 4**: Review recurring mistakes and protect 7–8h sleep.`;
  }

  const matched = findTopicSnippet(clean, lang);
  const contextLine = matched ? `\n\n> Konteks rujukan: ${matched}` : '';
  return lang === 'ms'
    ? `### Pelan Tindakan 4 Minggu: *${clean}*${contextLine}\n\n- **Minggu 1 — Asas & Persediaan**: tetapkan matlamat boleh ukur, sediakan alat percuma/sumber terbuka dan kumpul rujukan utama.\n- **Minggu 2 — Versi Pertama (MVP)**: bina atau amalkan bahagian paling teras dahulu tanpa menunggu sempurna.\n- **Minggu 3 — Ujian & Penambahbaikan**: uji hasil sebenar, kenal pasti 2 kelemahan paling besar dan baiki.\n- **Minggu 4 — Pengemasan & Konsistensi**: dokumentasikan apa yang berjaya dan tetapkan rutin mingguan.\n\nNak saya tukarkan pelan ini menjadi **fail PDF** atau **jadual interaktif**?`
    : `### 4-Week Action Plan: *${clean}*${contextLine}\n\n- **Week 1 — Foundations**: define a measurable goal, set up tools, gather trusted references.\n- **Week 2 — Minimal First Version**: execute the core slice quickly without over-engineering.\n- **Week 3 — Test & Refine**: evaluate real results and fix the top two bottlenecks.\n- **Week 4 — Polish & Routine**: document learnings and lock in a repeatable cadence.\n\nWant me to export this as a **PDF** or **interactive checklist**?`;
}

// Structured Formal Draft Helper
function tryWritingDraft(query: string, lang: 'ms' | 'en'): string | null {
  if (/^(cara|bagaimana|how|tips|formula)\b/i.test(query.trim())) return null;
  if (!/(draf|tulis|buatkan)\s+(surat|emel|email|esei|karangan|caption|ucapan)/i.test(query)) return null;
  const isFormal = /surat|emel|email|rasmi|permohonan|formal/i.test(query);
  if (isFormal) {
    return lang === 'ms'
      ? `### Draf Surat / E-mel Rasmi\n\n**Tajuk**: Permohonan / Makluman — *[Isi Perkara Utama]*\n\nTuan/Puan,\n\nDengan segala hormatnya saya merujuk perkara di atas.\n\n2. Saya ingin memaklumkan / memohon *[nyatakan tujuan utama dengan jelas dalam 1–2 ayat]* bagi tujuan *[sebab ringkas]*.\n\n3. Sehubungan itu, saya amat menghargai pertimbangan dan maklum balas pihak tuan/puan pada *[tarikh sasaran]*.\n\nSekian, terima kasih atas perhatian dan kerjasama pihak tuan/puan.\n\nYang benar,\n**[Nama Anda]**\n*[No. Telefon / E-mel]*`
      : `### Formal Email Draft\n\n**Subject**: Request Regarding *[Topic]*\n\nDear *[Name]*,\n\nI hope this message finds you well. I am writing to *[state core request clearly]*.\n\nIf convenient, I would appreciate your feedback by *[target date]* so we can proceed smoothly.\n\nThank you for your time and support.\n\nBest regards,\n**[Your Name]**`;
  }
  return null;
}

export function generateFromKnowledge(
  query: string,
  lang: 'ms' | 'en',
  deepThinking: boolean,
  recentHistory: ChatMessage[] = []
): { matchedTopic: string | null; text: string; confidence: number } {
  const w = ensureWeights();

  // Multi-turn follow-up resolution
  const isFollowUp = /^(terangkan lagi|sambung|contoh|lebih ringkas|ringkaskan|explain more|example|simpler|elaborate|continue|lagi|kenapa\??|why\??)$/i.test(query.trim());
  let effectiveQuery = query;
  if (isFollowUp && recentHistory.length > 0) {
    const prevUser = [...recentHistory].reverse().find((m) => m.role === 'user' && m.content !== query);
    if (prevUser) {
      effectiveQuery = `${prevUser.content} ${query}`;
    }
  }

  // Specialized structured helpers first
  const comp = tryStructuredComparison(effectiveQuery, lang);
  if (comp) return { matchedTopic: lang === 'ms' ? 'Analisis Perbandingan' : 'Structured Comparison', text: comp, confidence: 0.9 };

  const draft = tryWritingDraft(effectiveQuery, lang);
  if (draft) return { matchedTopic: lang === 'ms' ? 'Draf Penulisan Rasmi' : 'Writing Draft', text: draft, confidence: 0.88 };

  const plan = tryStructuredPlan(effectiveQuery, lang);
  if (plan) return { matchedTopic: lang === 'ms' ? 'Pelan Tindakan' : 'Action Plan', text: plan, confidence: 0.88 };

  const qTokens = expandTokens(effectiveQuery);
  const lower = effectiveQuery.toLowerCase();

  // Build unified BM25 index over BOTH curated knowledge corpus AND learned custom/web docs
  const allDocTokens = [
    ...KNOWLEDGE_CORPUS.map((d) =>
      Array.from(new Set(tokenize(`${d.topic} ${d.keywords.join(' ')} ${d.answerMs} ${d.answerEn}`).flatMap((t) => [t, stemWord(t)])))
    ),
    ...w.customDocs.map((d) => d.tokens),
  ];
  const { idf, avgLen } = buildIdfMap(allDocTokens);

  let bestScore = 0;
  let bestTopic: string | null = null;
  let bestAnswer: string | null = null;
  let bestStrongMatch = false;

  // Score curated bilingual corpus (exact keyword with word boundaries for short terms + fuzzy typo tolerance + primary subject match)
  const rawQueryWords = tokenize(effectiveQuery);
  const fillerStems = new Set([
    'terangkan', 'terang', 'secara', 'mudah', 'senang', 'jelaskan', 'jelas',
    'ceritakan', 'cerita', 'beritahu', 'tolong', 'saya', 'awak', 'boleh',
    'cuba', 'cari', 'carikan', 'semak', 'bagi', 'beri', 'berikan', 'pelajaran',
    'terkini', 'terbaru', 'semasa', 'berita', 'latest', 'news', 'today', 'hari', 'ini',
    'explain', 'simply', 'easily', 'simple', 'easy', 'tell', 'please', 'find', 'search', 'give', 'show',
  ]);
  const bm25QueryTokens = qTokens.filter((t) => !fillerStems.has(t));
  const queryWordSet = new Set(rawQueryWords);

  for (let i = 0; i < KNOWLEDGE_CORPUS.length; i++) {
    const doc = KNOWLEDGE_CORPUS[i];
    let score = bm25Score(bm25QueryTokens, allDocTokens[i], avgLen, idf);
    let strongMatch = false;
    for (const kw of doc.keywords) {
      const kwLower = kw.toLowerCase();
      if (kwLower.includes(' ')) {
        if (lower.includes(kwLower)) {
          score += 5.4;
          strongMatch = true;
        }
      } else if (kwLower.length <= 4) {
        if (queryWordSet.has(kwLower)) {
          score += 2.2;
          strongMatch = true;
        }
      } else if (lower.includes(kwLower)) {
        score += 2.1;
        strongMatch = true;
      } else if (rawQueryWords.some((qw) => isOneEditAway(qw, kwLower))) {
        score += 1.65;
        strongMatch = true;
      }
    }
    // Boost when the query directly names the topic's primary subject word before ":"
    const subjectHead = doc.topic.split(':')[0].trim().toLowerCase();
    if (subjectHead && !subjectHead.includes(' ') && queryWordSet.has(subjectHead)) {
      score += doc.id.startsWith('master-') ? 3.0 : 1.8;
      strongMatch = true;
    }
    if (score > bestScore) {
      bestScore = score;
      bestTopic = doc.topic;
      bestAnswer = lang === 'ms' ? doc.answerMs : doc.answerEn;
      bestStrongMatch = strongMatch;
    }
  }

  // Score curated factual/library/web docs (strictly skip internal Skill/Project/Architecture meta-docs)
  const offset = KNOWLEDGE_CORPUS.length;
  for (let j = 0; j < w.customDocs.length; j++) {
    const cDoc = w.customDocs[j];
    if (/^(Skill:|Projek:|Seni Bina )/i.test(cDoc.topic) || /^Kemahiran\s+/i.test(cDoc.text)) continue;
    const score = bm25Score(bm25QueryTokens, allDocTokens[offset + j], avgLen, idf) * 0.85;
    if (score > bestScore) {
      bestScore = score;
      bestTopic = cDoc.topic;
      bestAnswer = cDoc.text;
      bestStrongMatch = score >= 3.2;
    }
  }

  if (bestAnswer && ((bestStrongMatch && bestScore >= 2.1) || bestScore >= 3.4)) {
    let out = bestAnswer;
    if (isFollowUp && /ringkas|simpler/i.test(query)) {
      out = out.split('\n\n').slice(0, 2).join('\n\n');
    } else if (deepThinking) {
      out +=
        lang === 'ms'
          ? `\n\n### Analisis Mendalam (${bestTopic})\n1. **Semak konteks sebenar**: bezakan teori umum dengan kekangan situasi awak.\n2. **Pertimbangkan trade-off**: kelajuan, kualiti, kos dan risiko.\n3. **Langkah ujian pantas**: buat eksperimen kecil yang boleh diukur hari ini.`
          : `\n\n### Deep Analysis (${bestTopic})\n1. **Ground in context**: match general principles to your real constraints.\n2. **Weigh trade-offs**: speed, quality, cost, and risk.\n3. **Quick proof**: validate with a small measurable test today.`;
    }
    return {
      matchedTopic: bestTopic,
      text: out,
      confidence: Math.min(0.98, Number((bestScore / (bestScore + 4)).toFixed(2))),
    };
  }

  // Honest structured analytical fallback
  return {
    matchedTopic: null,
    confidence: 0.25,
    text:
      lang === 'ms'
        ? `Saya meneliti soalan **"${query.slice(0, 100)}"** dengan teliti.\n\nSetakat ini korpus tempatan IMRAN belum mengandungi artikel khusus tentang perkara itu, jadi saya tidak akan mereka fakta palsu. Apa yang boleh kita buat terus:\n- Rujuk **sumber carian web automatik** (dan latih terus ke dalam model melalui **Tetapan → Codex**)\n- Taip **\`bandingkan A dan B\`** untuk jadual perbandingan segera\n- Taip **\`pelan belajar [topik]\`** untuk jadual 4 minggu\n- Masukkan persamaan matematik, statistik (\`purata 10, 20, 30\`), diskaun atau BMI untuk kiraan tepat!`
        : `I carefully analyzed **"${query.slice(0, 100)}"**.\n\nMy local corpus doesn’t have a dedicated entry on this exact topic yet, so I won’t fabricate facts. Right now you can:\n- Use **live web search** (or teach me topics via **Settings → Codex**)\n- Type **\`compare A and B\`** for an instant table\n- Type **\`plan for [topic]\`** for a 4-week roadmap\n- Ask any equation, stats (\`mean 10, 20, 30\`), discount, or BMI calculation!`,
  };
}

// Built-in honest 51-question self-evaluation benchmark (knowledge + master subjects + extended domains + typos + math/finance/geometry + planning + writing)
export function runSelfBenchmark(): {
  total: number;
  passed: number;
  accuracyPct: number;
  results: { prompt: string; expectedTopic: string; gotTopic: string | null; pass: boolean }[];
} {
  const knowledgeCases = [
    { prompt: 'Apa itu kecerdasan buatan AI?', expected: 'Kecerdasan Buatan (AI)' },
    { prompt: 'Macam mana nak belajar Python?', expected: 'Bahasa Pengaturcaraan Python' },
    { prompt: 'Terangkan Hukum Newton dan graviti', expected: 'Fizik: Hukum Newton & Graviti' },
    { prompt: 'Apakah proses fotosintesis dan DNA?', expected: 'Biologi: Sel, Fotosintesis & DNA' },
    { prompt: 'Susunan planet dalam sistem suria', expected: 'Astronomi & Sistem Suria' },
    { prompt: 'Bila Malaysia merdeka?', expected: 'Malaysia: Sejarah, Negeri & Geografi' },
    { prompt: 'Cara elak phishing dan XSS?', expected: 'Keselamatan Siber & Perlindungan Akaun' },
    { prompt: 'Macam mana nak urus bajet 50/30/20?', expected: 'Pengurusan Kewangan, Simpanan & Perniagaan' },
    { prompt: 'Teknik belajar berkesan untuk SPM', expected: 'Teknik Belajar Berkesan & Peperiksaan' },
    { prompt: 'Cara tulis surat rasmi yang kemas', expected: 'Menulis Surat Rasmi, E-mel & Karangan' },
    { prompt: 'Apakah arahan asas Git dan commit?', expected: 'Asas Git & Kawalan Versi' },
    { prompt: 'Fungsi SQL primary key dan database', expected: 'Pangkalan Data & Asas SQL' },
    { prompt: 'Perbezaan CPU GPU dan RAM', expected: 'Perkakasan Komputer & Rangkaian' },
    { prompt: 'Hukum Ohm dan kuasa elektrik', expected: 'Fizik: Cahaya, Bunyi & Elektrik' },
    { prompt: 'Skala pH asid dan alkali dalam kimia', expected: 'Kimia: Atom, Jadual Berkala & pH' },
    { prompt: 'Apakah fungsi median dan kebarangkalian?', expected: 'Statistik & Kebarangkalian' },
    { prompt: 'Sejarah Kesultanan Melayu Melaka dan tamadun', expected: 'Sejarah Dunia & Tamadun' },
    { prompt: 'Berapa jam tidur untuk kesihatan harian?', expected: 'Kesihatan Asas, Tidur & Kesejahteraan' },
    { prompt: 'Maksud kod status HTTP 404 dan 500 pada REST API', expected: 'REST API & Kod Status HTTP' },
    { prompt: 'Apa itu Big-O dan binary search algoritma?', expected: 'Struktur Data, Algoritma & Big-O' },
    { prompt: 'Apakah fungsi Docker container dan cloud?', expected: 'Docker, Container & Cloud Computing' },
    { prompt: 'Beza hashing SHA-256 dan blockchain kriptografi', expected: 'Kriptografi, Hashing & Blockchain' },
    { prompt: 'Cara debugging dan unit test untuk baiki bug', expected: 'Pengujian Perisian & Debugging Berkesan' },
    { prompt: 'Apakah punca gempa bumi dan plat tektonik?', expected: 'Geologi Bumi, Gempa & Lautan' },
    { prompt: 'Apakah prinsip Rukun Negara dan parlimen Malaysia?', expected: 'Rukun Negara & Sistem Kerajaan Malaysia' },
    { prompt: 'Formula asas terbitan dan kamiran kalkulus', expected: 'Kalkulus Asas: Had, Terbitan & Kamiran' },
    { prompt: 'Tips lulus temuduga kerja dengan kaedah STAR', expected: 'Resume, CV & Persediaan Temuduga Kerja' },
    { prompt: 'Langkah pertolongan cemas luka dan melecur', expected: 'Pertolongan Cemas Asas & Keselamatan' },
    // Broad master subject queries (must NEVER leak Skill cards!)
    { prompt: 'Ajar saya sains dari asas', expected: 'Sains: Panduan Lengkap & Kaedah Saintifik' },
    { prompt: 'Ajar saya matematik', expected: 'Matematik: Panduan Lengkap Asas hingga Lanjutan' },
    { prompt: 'Terangkan biologi secara mudah', expected: 'Biologi: Panduan Lengkap Hidupan & Ekosistem' },
    { prompt: 'Belajar fizik secara menyeluruh', expected: 'Fizik: Panduan Lengkap Daya, Tenaga & Gelombang' },
    { prompt: 'Apa itu ilmu kimia?', expected: 'Kimia: Panduan Lengkap Jirim & Tindak Balas' },
    { prompt: 'Macam mana nak kuasai bahasa?', expected: 'Bahasa & Komunikasi: Melayu, Inggeris & Penulisan' },
    // Extended multi-domain curriculum tests (AI, humanities, arts, engineering, multimodal)
    { prompt: 'Ajar saya rangkaian neural tiruan', expected: 'Rangkaian Neural Tiruan (Neural Networks)' },
    { prompt: 'Apa itu model bahasa besar LLM?', expected: 'Model Bahasa Besar (LLM & Transformer)' },
    { prompt: 'Terangkan pembelajaran mesin', expected: 'Pembelajaran Mesin (Machine Learning)' },
    { prompt: 'Beri pelajaran undang-undang asas', expected: 'Undang-undang Asas & Hak Pengguna' },
    { prompt: 'Ajar saya psikologi dan bias kognitif', expected: 'Psikologi: Minda, Emosi & Tingkah Laku' },
    { prompt: 'Cara belajar fotografi dan segi tiga pendedahan', expected: 'Fotografi: Segi Tiga Pendedahan & Komposisi' },
    { prompt: 'Ajar asas robotik dan sensor', expected: 'Robotik: Sensor, Penggerak & Kawalan' },
    { prompt: 'Bagaimana AI memahami video?', expected: 'Pemahaman Video & Analisis Rangka Masa' },
    { prompt: 'Terangkan keselamatan AI dan prompt injection', expected: 'Keselamatan AI (AI Safety & Alignment)' },
    { prompt: 'Ajar teori muzik dan kord asas', expected: 'Muzik: Teori, Nota, Kord & Irama' },
    // Fuzzy typo resilience tests
    { prompt: 'Terangkan proses fotosisntesis tumbuhan', expected: 'Biologi: Sel, Fotosintesis & DNA' },
    { prompt: 'Macam mana guna pyhton untuk automasi', expected: 'Bahasa Pengaturcaraan Python' },
    // Structured reasoning tests
    { prompt: 'Bandingkan Python dan JavaScript', expected: 'Analisis Perbandingan' },
    { prompt: 'Buat pelan belajar bahasa Inggeris', expected: 'Pelan Tindakan' },
  ];

  const results = knowledgeCases.map((c) => {
    const out = generateFromKnowledge(c.prompt, 'ms', false);
    const pass = out.matchedTopic === c.expected;
    return { prompt: c.prompt, expectedTopic: c.expected, gotTopic: out.matchedTopic, pass };
  });

  // Symbolic solver verification cases (math / finance / geometry / base conversion)
  const mathCases = [
    { prompt: 'faedah kompaun RM10000 5% 10 tahun', expected: 'finance', contains: '16,288.95' },
    { prompt: 'luas bulatan r=7', expected: 'geometry', contains: '153.94' },
    { prompt: 'tukar 255 ke binari', expected: 'base_convert', contains: '11111111' },
  ];

  for (const m of mathCases) {
    const sol = solveMathQuery(m.prompt, 'ms');
    const pass = Boolean(sol && sol.kind === m.expected && sol.summary.includes(m.contains));
    results.push({
      prompt: m.prompt,
      expectedTopic: `Symbolic: ${m.expected}`,
      gotTopic: sol ? `Symbolic: ${sol.kind}` : null,
      pass,
    });
  }

  const passed = results.filter((r) => r.pass).length;
  return {
    total: results.length,
    passed,
    accuracyPct: Math.round((passed / results.length) * 100),
    results,
  };
}
