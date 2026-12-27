import { analyzeCode, generateCodeTemplate } from './codeEngine';
import { generateProceduralImage } from './imageGenerator';
import { generateFromKnowledge, runSelfBenchmark } from './languageModel';
import { solveMathQuery } from './reasoningEngine';
import { runImranSearch } from './searchEngine';
import { buildVisionSummary } from './visionEngine';

export interface SubsystemCheck {
  subsystem: string;
  pass: boolean;
  latencyMs: number;
  detail: string;
  limitation?: string;
}

export interface EcosystemEvalReport {
  evaluatedAt: string;
  totalChecks: number;
  passedChecks: number;
  scorePct: number;
  checks: SubsystemCheck[];
  hardwareBlueprint: {
    currentTier: string;
    chatgptScaleRequirements: { item: string; spec: string; estNote: string }[];
    honestSummary: string;
  };
}

// Tiny valid 1x1 PNG buffer for real binary vision header test
const SAMPLE_PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

export async function runFullEcosystemEvaluation(): Promise<EcosystemEvalReport> {
  const checks: SubsystemCheck[] = [];

  // 1. Knowledge & Bilingual BM25 + Typo + Reasoning Benchmark (35 tests)
  const t0 = Date.now();
  const bench = runSelfBenchmark();
  checks.push({
    subsystem: 'Bahasa, Korpus 114 Topik & Typo (IMRAN AI v5)',
    pass: bench.accuracyPct >= 95,
    latencyMs: Date.now() - t0,
    detail: `${bench.passed}/${bench.total} ujian lulus (${bench.accuracyPct}%).`,
    limitation: 'Model statistik/BM25 ringan pada CPU — bukan transformer neural berbilion parameter.',
  });

  // 2. Context & Multi-turn follow-up resolution
  const t1 = Date.now();
  const follow = generateFromKnowledge('terangkan lagi', 'ms', false, [
    { id: 'u1', role: 'user', content: 'Apa itu Hukum Newton?', createdAt: new Date().toISOString() },
  ]);
  checks.push({
    subsystem: 'Konteks Perbualan & Follow-up',
    pass: follow.matchedTopic === 'Fizik: Hukum Newton & Graviti',
    latencyMs: Date.now() - t1,
    detail: follow.matchedTopic ? `Menyelesaikan follow-up ke "${follow.matchedTopic}".` : 'Gagal mengekalkan konteks.',
  });

  // 3. Symbolic Math / Finance / Geometry / Base conversion
  const t2 = Date.now();
  const m1 = solveMathQuery('2x + 6 = 14', 'ms');
  const m2 = solveMathQuery('faedah kompaun RM10000 5% 10 tahun', 'ms');
  const m3 = solveMathQuery('tukar 255 ke binari', 'ms');
  const mathPass = Boolean(m1?.summary.includes('4') && m2?.summary.includes('16,288.95') && m3?.summary.includes('11111111'));
  checks.push({
    subsystem: 'Penaakulan Matematik, Kewangan & Binari',
    pass: mathPass,
    latencyMs: Date.now() - t2,
    detail: mathPass ? 'Semua ujian algebra, kompaun & asas nombor tepat (sifar eval).' : 'Sebahagian ujian gagal.',
  });

  // 4. Multi-feature App Builder (World Radio + Sleep Timer + Dark Purple)
  const t3 = Date.now();
  const radio = generateCodeTemplate('Buatkan saya satu aplikasi radio dengan reka bentuk hitam dan ungu, ada fungsi tidur automatik', 'ms');
  const radioPass = radio.code.includes('Tidur Automatik') && radio.code.includes('#7c3aed') && radio.code.includes('STATIONS');
  checks.push({
    subsystem: 'Pembina Aplikasi Kompleks (Radio Dunia & Tema)',
    pass: radioPass,
    latencyMs: Date.now() - t3,
    detail: radioPass ? `Menjana "${radio.title}" lengkap dengan pemasa tidur & stesen dunia.` : 'Templat radio tidak lengkap.',
  });

  // 5. Static Code Security Analyzer
  const t4 = Date.now();
  const sec = analyzeCode('const x = eval("1+1");', 'javascript');
  checks.push({
    subsystem: 'Pengimbas Keselamatan Kod',
    pass: sec.issues.some((i) => i.severity === 'error' && i.message.includes('eval')),
    latencyMs: Date.now() - t4,
    detail: `Mengesan risiko eval() dengan skor ${sec.score}/100.`,
  });

  // 6. Local Procedural Image Generator
  const t5 = Date.now();
  const img = generateProceduralImage('naga ungu futuristik', 'karakter', 0, 'eval-chat');
  const imgPass = img.svgDataUrl.startsWith('data:image/svg+xml') && img.svgDataUrl.length > 200;
  checks.push({
    subsystem: 'Penjana Gambar Tempatan (Vektor Prosedural)',
    pass: imgPass,
    latencyMs: Date.now() - t5,
    detail: imgPass ? `SVG sah dijana (${img.width}x${img.height}).` : 'Output gambar gagal.',
    limitation: 'Grafik vektor prosedural tempatan — model difusi fotorealistik memerlukan GPU 8–24GB VRAM.',
  });

  // 7. Computer Vision Header Analyzer
  const t6 = Date.now();
  const vis = buildVisionSummary(SAMPLE_PNG_DATA_URL, undefined, 'ms');
  const visPass = vis.width === 1 && vis.height === 1 && vis.format === 'PNG';
  checks.push({
    subsystem: 'Penglihatan Komputer Tempatan (Metadata/PNG)',
    pass: visPass,
    latencyMs: Date.now() - t6,
    detail: visPass ? `Dimensi PNG disahkan (${vis.width}x${vis.height}).` : 'Gagal menghurai pengepala PNG.',
    limitation: 'Pengecaman objek/OCR fotorealistik memerlukan model visi neural tempatan (cth: ONNX/YOLO/Tesseract).',
  });

  // 8. Live Web Search Connectivity Check (honest real-time probe)
  const t7 = Date.now();
  const web = await runImranSearch('Malaysia', 'ms');
  const webPass = web.sources.length > 0;
  checks.push({
    subsystem: 'Carian Web Langsung (robots.txt + SSRF guard)',
    pass: webPass,
    latencyMs: Date.now() - t7,
    detail: webPass
      ? `${web.sources.length} sumber sebenar diperoleh (${web.sources[0].domain}).`
      : 'Rangkaian keluar pelayan tidak menerima respons dalam persekitaran semasa.',
    limitation: webPass ? undefined : 'Bergantung pada akses internet keluar pelayan (tiada fakta palsu direka).',
  });

  const passedChecks = checks.filter((c) => c.pass).length;
  return {
    evaluatedAt: new Date().toISOString(),
    totalChecks: checks.length,
    passedChecks,
    scorePct: Math.round((passedChecks / checks.length) * 100),
    checks,
    hardwareBlueprint: {
      currentTier: 'Pelayan CPU ringan · 0 API AI luar · BM25/n-gram/simbolik/vektor prosedural tempatan',
      chatgptScaleRequirements: [
        { item: 'GPU (Latihan / Fine-Tune Transformer)', spec: 'Model 7B–8B: 1×–2× GPU 24–80GB VRAM · Skala GPT: ratusan/ribuan GPU H100/B200', estNote: 'Kos pelayan awan atau pembelian perkakasan tinggi' },
        { item: 'RAM & Storan', spec: '64–256GB RAM & 1–10TB NVMe SSD untuk dataset bersih + checkpoint', estNote: 'Storan & sandaran berkala' },
        { item: 'Dataset Sah & Tokenisasi', spec: 'Teks awam berlesen terbuka (cth. Wikipedia, buku domain awam, kod berlesen MIT/Apache) + BPE Tokenizer', estNote: 'Wajib tapis duplikasi & data peribadi' },
        { item: 'Imej Difusi & Visi Neural', spec: 'GPU 8–24GB VRAM untuk model teks-ke-imej difusi tempatan & OCR/objek', estNote: 'Alternatif CPU ialah vektor prosedural seperti sekarang' },
        { item: 'Suara Neural Tempatan', spec: 'Enjin TTS tempatan sumber terbuka (cth. Piper/Kokoro) dihos pada pelayan sendiri', estNote: 'Pelayar menggunakan Web Speech API tempatan tanpa API luar' },
      ],
      honestSummary:
        'Semua enjin IMRAN AI di atas berjalan 100% bebas tanpa API AI pihak ketiga dan lulus ujian sebenar yang boleh disahkan. Model CPU kecil tidak boleh menyamai model neural berbilion parameter seperti ChatGPT tanpa perkakasan GPU, dataset berbilion token dan kitaran latihan penuh.',
    },
  };
}
