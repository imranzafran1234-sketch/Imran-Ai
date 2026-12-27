import type {
  AttachmentItem,
  ChatMessage,
  GeneratedImageItem,
  InteractiveWidget,
  ReasoningStep,
  SearchSource,
  SkillItem,
} from '../../src/types';
import { generateCodeTemplate } from './codeEngine';
import { detectImageStyle, generateProceduralImage } from './imageGenerator';
import { buildInteractiveWidget } from './interactiveEngine';
import { generateFromKnowledge, trainCorpusText } from './languageModel';
import { autoExtractMemories, searchMemories } from './memoryEngine';
import { buildPersonality } from './personalityEngine';
import { buildReasoningTrace, solveMathQuery } from './reasoningEngine';
import { isRealtimeNewsQuery, runImranSearch, shouldTriggerWebSearch } from './searchEngine';
import { buildVisionSummary } from './visionEngine';

export interface AgentDeviceContext {
  collectedAt?: string;
  granted?: string[];
  platform?: string;
  androidVersion?: string;
  isTvMode?: boolean;
  isSplitScreen?: boolean;
  online?: boolean;
  battery?: {
    levelPct: number;
    charging: boolean;
    chargingTimeMin?: number | null;
    dischargingTimeMin?: number | null;
  };
  network?: {
    effectiveType?: string;
    type?: string;
    downlinkMbps?: number;
    rttMs?: number;
    saveData?: boolean;
  };
  screen?: {
    width: number;
    height: number;
    viewportWidth: number;
    viewportHeight: number;
    orientation: 'landscape' | 'portrait';
    aspectRatio: string;
    pixelRatio: number;
    cpuCores?: number;
    memoryGb?: number;
    language?: string;
    timezone?: string;
  };
  location?: {
    latitude: number;
    longitude: number;
    accuracyMeters: number;
  };
  clipboardPreview?: string;
}

export interface AgentRunInput {
  userId: string;
  query: string;
  chatId: string;
  projectId: string | null;
  deepThinking: boolean;
  preferredLanguage: 'ms' | 'en' | 'auto';
  customInstructions: string;
  allowMemoryExtraction: boolean;
  activeSkills: SkillItem[];
  attachments?: AttachmentItem[];
  deviceContext?: AgentDeviceContext | null;
  recentHistory: ChatMessage[];
}

export interface AgentRunOutput {
  content: string;
  emotion: ChatMessage['emotion'];
  reasoningSteps: ReasoningStep[];
  sources: SearchSource[];
  searchNote: string;
  widgets: InteractiveWidget[];
  generatedImages: GeneratedImageItem[];
  engineMeta: NonNullable<ChatMessage['engineMeta']>;
  savedMemoriesCount: number;
  forgottenMemoriesCount: number;
}

function classifyIntent(q: string, hasImage: boolean): string {
  const l = q.toLowerCase();
  if (hasImage) return 'vision_analysis';
  if (/(lukis|jana|buat|cipta|draw|generate|create)\s+(gambar|imej|logo|poster|karakter|anime|ilustrasi|konsep|image)/.test(l)) {
    return 'image_generation';
  }
  if (/(cipta fail|buat fail|eksport|export|jana pdf|jana docx|jana xlsx|jana pptx|jana csv|muat turun fail|create file)/.test(l)) {
    return 'file_creation';
  }
  if (/(tulis kod|bina website|bina laman|bina aplikasi|buatkan.*aplikasi|aplikasi radio|radio.*tidur|bina kalkulator|pomodoro|pemasa|to-?do|pengurus tugasan|build game|code|html|javascript|permainan web|tukar warna kepada)/.test(l)) {
    return 'code_generation';
  }
  if (/(sambung kerja|teruskan kerja|continue work|kenapa jawapan tadi salah|why was that wrong|betulkan jawapan)/.test(l)) {
    return 'context_followup';
  }
  if (/(betul.{0,6}salah|true.{0,6}false|soalan terbuka|teka-teki|teka teki|\bkuiz\b|\bquiz\b|\btrivia\b|\bpermainan\b|\bcarta\b|\bchart\b|\bgraf\b|\bjadual\b|\btable\b|\bborang\b|\bform\b|\bpeta\b|\bmap\b|(main|bina|jana|buat|cipta|play|create|generate)\s+.*(muzik|audio|synth|melodi))/i.test(l) && !/^(ajar|belajar|terangkan|apa itu|beri pelajaran|pelajaran)\s+.*(muzik|audio|fotografi|peta)/i.test(l)) {
    return 'interactive_ui';
  }
  if (/(lupakan|ingat ini|tolong ingat|nama saya|my name is|forget)/.test(l)) {
    return 'memory_update';
  }
  if (/(\d+\s*[+\-*/×÷^]\s*\d+|%\s*(daripada|of)|\d+\s*(km|kg|c|f|m|g|gb|mb|kb|jam|min)\s*(ke|to)|x\^2|\d*x\s*[+-]?\s*\d*\s*=|purata|median|sisihan piawai|diskaun|\bbmi\b|perdana|prime|\d+!|faedah\s+kompaun|ansuran|margin\s+kos|luas\s+bulatan|luas\s+segi|isipadu\s+sfera|\blaju\b.*\d|tukar\s+[0-9a-f]+\s+ke\s+(binari|perpuluhan|heksadesimal|hex|oktal)|\b(fpb|gcd|gsk|lcm)\b|faktor\s+\d+|\b[cp]\(\s*\d+)/i.test(l)) {
    return 'math_reasoning';
  }
  if (/(bateri|battery|cas telefon|charging|rangkaian|wifi|data mudah alih|saiz skrin|resolusi skrin|orientasi|data telefon|data peranti|status telefon|status peranti|info telefon|spek telefon|spesifikasi telefon|memori ram telefon|cpu telefon|lokasi saya|di mana saya|gps saya|papan keratan|clipboard|tengok skrin|baca telefon|akses telefon)/i.test(l)) {
    return 'device_status';
  }
  if (shouldTriggerWebSearch(q)) {
    return 'web_search_qa';
  }
  return 'conversation';
}

function summarizeDocumentText(name: string, text: string, query: string, lang: 'ms' | 'en'): string {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const stop = new Set(['yang', 'dan', 'untuk', 'pada', 'dengan', 'ini', 'itu', 'the', 'and', 'for', 'with', 'that', 'this', 'from']);
  const freq = new Map<string, number>();
  for (const w of words) {
    const clean = w.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (clean.length >= 4 && !stop.has(clean)) {
      freq.set(clean, (freq.get(clean) || 0) + 1);
    }
  }
  const topTerms = [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k]) => k);
  const qTerms = query.toLowerCase().split(/\s+/).filter((t) => t.length >= 3 && !stop.has(t));
  const matchedLines = qTerms.length > 0
    ? lines.filter((line) => qTerms.some((qt) => line.toLowerCase().includes(qt))).slice(0, 3)
    : lines.slice(0, 3);

  if (lang === 'ms') {
    return `**Analisis Fail: ${name}**\n- Statistik: **${words.length}** patah perkataan · **${lines.length}** baris kandungan\n- Kata kunci utama: ${topTerms.length ? topTerms.map((t) => `\`${t}\``).join(', ') : '*tiada*'}\n${matchedLines.length ? `- Bahagian paling relevan:\n${matchedLines.map((l) => `  > ${l.trim().slice(0, 180)}`).join('\n')}` : ''}`;
  }
  return `**File Analysis: ${name}**\n- Stats: **${words.length}** words · **${lines.length}** non-empty lines\n- Top terms: ${topTerms.length ? topTerms.map((t) => `\`${t}\``).join(', ') : '*none*'}\n${matchedLines.length ? `- Most relevant lines:\n${matchedLines.map((l) => `  > ${l.trim().slice(0, 180)}`).join('\n')}` : ''}`;
}

export async function runImranAgent(input: AgentRunInput): Promise<AgentRunOutput> {
  const startedAt = Date.now();
  const personality = buildPersonality(input.query, input.preferredLanguage);
  const lang = personality.language;
  const hasImageAttachment = Boolean(input.attachments?.some((a) => a.kind === 'image'));
  const intent = classifyIntent(input.query, hasImageAttachment);

  // 1. Memory extraction & retrieval
  let savedMemoriesCount = 0;
  let forgottenMemoriesCount = 0;
  if (input.allowMemoryExtraction) {
    const memAction = autoExtractMemories(input.userId, input.query, input.projectId);
    savedMemoriesCount = memAction.saved.length;
    forgottenMemoriesCount = memAction.forgotten;
  }
  const relevantMemories = searchMemories(input.userId, input.query, input.projectId, 4);

  // 2. Always-on web search decision (cannot be turned off)
  const searchTriggered = intent === 'web_search_qa' || shouldTriggerWebSearch(input.query) || input.deepThinking;
  let sources: SearchSource[] = [];
  let searchNote = '';
  if (searchTriggered) {
    const sRes = await runImranSearch(input.query, lang);
    sources = sRes.sources;
    searchNote = sRes.note;
    // Continuous self-learning: train verified web snippets into local BM25 model
    for (const s of sources.slice(0, 2)) {
      if (s.snippet && s.snippet.length > 40) {
        trainCorpusText(`${s.title}. ${s.snippet}`, true, 'web', s.title);
      }
    }
  }

  // 3. Orchestrate specialized IMRAN engines
  const widgets: InteractiveWidget[] = [];
  const generatedImages: GeneratedImageItem[] = [];
  const parts: string[] = [personality.opener];

  let mathSolved = false;
  if (intent === 'device_status') {
    const dc = input.deviceContext;
    if (!dc || !dc.granted || dc.granted.length === 0) {
      parts.push(
        lang === 'ms'
          ? `### Izin Diperlukan Sebelum Mengakses Data Peranti\n\nDemi privasi awak, saya **tidak membaca** sebarang data telefon/TV tanpa kebenaran eksplisit.\n\nSila tekan **Panel Tetapan Pantas → Izin Data Peranti** (atau luluskan tetingkap izin yang dipaparkan) dan pilih maklumat yang awak izinkan:\n- **Status Bateri** (tahap % & mengecas)\n- **Rangkaian & Sambungan** (jenis talian & kelajuan anggaran)\n- **Skrin, Orientasi & Mod TV/Split-Screen**\n- **Lokasi Anggaran (GPS)**\n- **Papan Keratan** (atas tindakan pengguna sahaja)\n\n*Nota telus: Untuk data peribadi peringkat sistem seperti SMS, Kenalan atau Log Panggilan, Android memerlukan kebenaran melalui aplikasi companion APK rasmi.*`
          : `### Permission Required Before Accessing Device Data\n\nFor your privacy, I **never read** phone or TV data without your explicit consent.\n\nOpen **Quick Settings Panel → Device Data Permissions** (or approve the permission prompt) to select what you allow:\n- **Battery status**\n- **Network & connection**\n- **Screen, orientation & TV/split-screen layout**\n- **Approximate GPS location**\n- **Clipboard preview** (explicit gesture only)`
      );
    } else {
      const lines: string[] = [];
      if (dc.platform) {
        lines.push(`- **Platform**: ${dc.platform}${dc.androidVersion ? ` ${dc.androidVersion}` : ''}${dc.isTvMode ? ' (Mod TV / Skrin Lebar)' : ''}${dc.isSplitScreen ? ' · Split-Screen Aktif' : ''}`);
      }
      if (dc.battery) {
        const ch = dc.battery.charging ? 'Sedang mengecas' : 'Guna bateri';
        const extra = dc.battery.charging && dc.battery.chargingTimeMin ? ` (~${dc.battery.chargingTimeMin} min hingga penuh)` : !dc.battery.charging && dc.battery.dischargingTimeMin ? ` (~${dc.battery.dischargingTimeMin} min baki)` : '';
        lines.push(`- **Bateri**: **${dc.battery.levelPct}%** (${ch})${extra}`);
      } else if (dc.granted.includes('battery')) {
        lines.push(`- **Bateri**: Dibenarkan, tetapi pelayar ini tidak mendedahkan API bateri.`);
      }
      if (dc.granted.includes('network')) {
        const netBits = [dc.online === false ? 'Luar Talian' : 'Dalam Talian'];
        if (dc.network?.effectiveType) netBits.push(dc.network.effectiveType.toUpperCase());
        if (dc.network?.type) netBits.push(dc.network.type);
        if (dc.network?.downlinkMbps) netBits.push(`~${dc.network.downlinkMbps} Mbps`);
        if (dc.network?.rttMs) netBits.push(`RTT ${dc.network.rttMs} ms`);
        lines.push(`- **Rangkaian**: ${netBits.join(' · ')}`);
      }
      if (dc.screen) {
        lines.push(`- **Skrin & Paparan**: ${dc.screen.width}×${dc.screen.height} (Tetingkap aktif ${dc.screen.viewportWidth}×${dc.screen.viewportHeight} · ${dc.screen.orientation === 'landscape' ? 'Melintang' : 'Menegak'} · Nisbah ${dc.screen.aspectRatio})`);
        if (dc.screen.cpuCores || dc.screen.memoryGb) {
          lines.push(`- **Perkakasan Ringkas**: ${dc.screen.cpuCores ? `${dc.screen.cpuCores} teras CPU` : ''}${dc.screen.cpuCores && dc.screen.memoryGb ? ' · ' : ''}${dc.screen.memoryGb ? `~${dc.screen.memoryGb} GB RAM` : ''}`);
        }
        if (dc.screen.timezone) lines.push(`- **Zon Masa / Bahasa**: ${dc.screen.timezone}${dc.screen.language ? ` · ${dc.screen.language}` : ''}`);
      }
      if (dc.location) {
        lines.push(`- **Lokasi Anggaran**: \`${dc.location.latitude}, ${dc.location.longitude}\` (±${dc.location.accuracyMeters} m)`);
      } else if (dc.granted.includes('location')) {
        lines.push(`- **Lokasi Anggaran**: Izin aplikasi diberikan, tetapi GPS sistem belum tersedia/ditolak.`);
      }
      if (dc.clipboardPreview) {
        lines.push(`- **Papan Keratan**: "${dc.clipboardPreview.slice(0, 120)}"`);
      }
      parts.push(
        lang === 'ms'
          ? `### Status Data Peranti Awak (Dengan Izin Pengguna)\n\n${lines.join('\n')}\n\n*Awak boleh tarik balik atau ubah izin bila-bila masa melalui **Panel Tetapan Pantas → Izin Data Peranti**.*`
          : `### Your Device Status (User-Permitted)\n\n${lines.join('\n')}\n\n*You can revoke or update permissions anytime in **Quick Settings → Device Data Permissions**.*`
      );
    }
  } else if (intent === 'vision_analysis' && input.attachments) {
    const img = input.attachments.find((a) => a.kind === 'image');
    const analysis =
      img?.visionAnalysis ||
      buildVisionSummary(img?.previewDataUrl, undefined, lang);
    parts.push(analysis.summary);
    parts.push(`*${analysis.engineNote}*`);
  } else if (intent === 'context_followup') {
    const lowerQ = input.query.toLowerCase();
    const prevUser = [...input.recentHistory].reverse().find((m) => m.role === 'user' && m.content !== input.query);
    const prevAsst = [...input.recentHistory].reverse().find((m) => m.role === 'assistant');
    if (/(salah|wrong|betulkan)/.test(lowerQ)) {
      parts.push(
        lang === 'ms'
          ? `Mari saya semak semula secara jujur${prevUser ? ` bagi soalan **"${prevUser.content.slice(0, 80)}"**` : ''}:\n\n1. **Punca lazim**: soalan terlalu luas, andaian berbeza, atau enjin tempatan tersalah memilih topik korpus.\n2. **Semakan pantas**: jika jawapan tadi ialah pengiraan atau fakta khusus, beritahu saya bahagian/angka yang awak rasa tidak tepat — saya akan kira semula langkah demi langkah.\n3. **Cara baiki kekal**: fakta baharu yang sah boleh terus dilatih melalui **Tetapan → Codex**.`
          : `Let’s review honestly${prevUser ? ` for **"${prevUser.content.slice(0, 80)}"**` : ''}:\n\n1. State which specific fact or number looks incorrect.\n2. I will re-verify with symbolic math or live web search.\n3. You can permanently update local knowledge in **Settings → Codex**.`
      );
    } else if (prevUser || prevAsst) {
      const snippet = prevAsst ? prevAsst.content.replace(/\s+/g, ' ').slice(0, 220) : '';
      parts.push(
        lang === 'ms'
          ? `Baik, kita sambung daripada tugasan sebelum ini${prevUser ? ` (**"${prevUser.content.slice(0, 75)}"**)` : ''}!\n\n> Ringkasan terakhir: ${snippet}...\n\nBeritahu saya bahagian mana nak ditambah baik: **tukar warna tema**, **tambah ciri baharu**, **jana fail PDF**, atau **buat kuiz ulang kaji**?`
          : `Picking up where we left off${prevUser ? ` (**"${prevUser.content.slice(0, 75)}"**)` : ''}!\n\n> Last summary: ${snippet}...\n\nTell me what to refine next: **change colors**, **add a feature**, **export PDF**, or **create a quiz**!`
      );
    } else {
      parts.push(lang === 'ms' ? 'Belum ada kerja terdahulu dalam sembang ini — beritahu saya apa yang awak nak bina atau pelajari!' : 'No prior task in this chat yet — tell me what you’d like to build or learn!');
    }
  } else if (intent === 'image_generation') {
    const style = detectImageStyle(input.query);
    const count = /(variasi|variations|beberapa|multiple|2|3|4)/.test(input.query.toLowerCase()) ? 3 : 1;
    for (let i = 0; i < count; i++) {
      generatedImages.push(generateProceduralImage(input.query, style, i, input.chatId));
    }
    parts.push(
      lang === 'ms'
        ? `Saya hasilkan **${generatedImages.length} karya seni vektor** bergaya **${style}** menggunakan *IMRAN Procedural Vector Engine*. Awak boleh simpan, muat turun, atau hasilkan variasi baharu terus dari kad di bawah!`
        : `I generated **${generatedImages.length} vector artwork(s)** in **${style}** style via *IMRAN Procedural Vector Engine*. You can save, download, or regenerate directly below!`
    );
    // Multi-instruction support: also attach quiz/widget if requested in the same prompt
    if (/(kuiz|quiz|trivia|teka-teki|carta|jadual)/.test(input.query.toLowerCase())) {
      const bonusWidget = buildInteractiveWidget(input.query, lang);
      if (bonusWidget) {
        widgets.push(bonusWidget);
        parts.push(lang === 'ms' ? `Saya turut sertakan **${bonusWidget.title}** seperti yang awak minta dalam mesej yang sama!` : `I also included **${bonusWidget.title}** as requested in the same prompt!`);
      }
    }
    parts.push(
      lang === 'ms'
        ? `*Nota telus: Ini ialah penjana grafik vektor/prosedural tempatan tanpa API AI luar. Model difusi fotorealistik tempatan belum dipasang pada pelayan ini.*`
        : `*Transparent note: This is a local procedural vector studio with zero external image APIs. A GPU diffusion model checkpoint is not yet installed on this server.*`
    );
  } else if (intent === 'file_creation') {
    const lower = input.query.toLowerCase();
    const fmt = lower.includes('pdf')
      ? 'pdf'
      : lower.includes('docx') || lower.includes('word')
      ? 'docx'
      : lower.includes('xlsx') || lower.includes('excel')
      ? 'xlsx'
      : lower.includes('pptx') || lower.includes('slide')
      ? 'pptx'
      : lower.includes('csv')
      ? 'csv'
      : lower.includes('json')
      ? 'json'
      : lower.includes('html')
      ? 'html'
      : lower.includes('zip')
      ? 'zip'
      : 'md';
    const content =
      fmt === 'csv' || fmt === 'xlsx'
        ? 'Perkara,Kategori,Status,Catatan\nIMRAN Language,AI Teras,Aktif,Model tempatan boleh dilatih\nIMRAN Reasoning,Logik,Aktif,Penghurai matematik selamat\nIMRAN Search,Carian,Aktif,Patuh robots.txt\nIMRAN Voice,Suara,Aktif,Streaming serentak'
        : fmt === 'json'
        ? JSON.stringify({ ecosystem: 'IMRAN AI', prompt: input.query, createdAt: new Date().toISOString(), independent: true }, null, 2)
        : `# Dokumen IMRAN AI\n\nPermintaan: ${input.query}\nTarikh: ${new Date().toLocaleDateString('ms-MY')}\n\n## Ringkasan\nFail ini dijana secara terus oleh IMRAN File Creator tanpa bergantung kepada perkhidmatan AI pihak ketiga.\n\n## Langkah Seterusnya\n1. Semak isi kandungan mengikut keperluan.\n2. Simpan ke Pustaka atau muat turun terus.\n3. Sunting pada bila-bila masa.`;
    const filename = `imran_${fmt}_${Date.now().toString().slice(-4)}.${fmt}`;
    widgets.push({
      id: `file-${Date.now()}`,
      type: 'file_download',
      title: lang === 'ms' ? `Fail ${fmt.toUpperCase()} Sedia Dimuat Turun` : `${fmt.toUpperCase()} File Ready`,
      filename,
      format: fmt,
      content,
    });
    parts.push(
      lang === 'ms'
        ? `Siap! Saya telah sediakan fail sebenar **${filename}** (${fmt.toUpperCase()}). Klik butang di bawah untuk muat turun atau simpan terus ke Pustaka 📄`
        : `All set! Your real **${filename}** (${fmt.toUpperCase()}) file is ready to download or save to your Library 📄`
    );
  } else if (intent === 'code_generation') {
    let effectivePrompt = input.query;
    // Contextual theme modification: e.g. "Tukar warna kepada biru" rebuilds the last app request with the new color
    if (/tukar warna/i.test(input.query) && input.recentHistory.length > 0) {
      const prevAppReq = [...input.recentHistory].reverse().find(
        (m) => m.role === 'user' && /(radio|kalkulator|calculator|pomodoro|timer|todo|tugasan|game|permainan|website|aplikasi)/i.test(m.content)
      );
      if (prevAppReq) {
        effectivePrompt = `${prevAppReq.content} — ${input.query}`;
      }
    }
    const tpl = generateCodeTemplate(effectivePrompt, lang);
    widgets.push({
      id: `code-${Date.now()}`,
      type: 'code_sandbox',
      title: tpl.title,
      language: tpl.language,
      code: tpl.code,
    });
    parts.push(tpl.explanation);
  } else if (intent === 'interactive_ui') {
    const w = buildInteractiveWidget(input.query, lang);
    if (w) {
      widgets.push(w);
      parts.push(
        lang === 'ms'
          ? `Saya telah sediakan komponen interaktif **${w.title}** di bawah — cuba klik dan berinteraksi terus dalam chat!`
          : `I built the interactive **${w.title}** widget below — go ahead and interact with it right inside chat!`
      );
    } else {
      parts.push(generateFromKnowledge(input.query, lang, input.deepThinking).text);
    }
  } else if (intent === 'memory_update') {
    if (forgottenMemoriesCount > 0) {
      parts.push(
        lang === 'ms'
          ? `Baik, saya telah melupakan **${forgottenMemoriesCount}** memori berkaitan permintaan awak. Privasi awak sentiasa keutamaan! 🔒`
          : `Done — I forgot **${forgottenMemoriesCount}** matching memory item(s). Your privacy always comes first! 🔒`
      );
    } else if (savedMemoriesCount > 0) {
      parts.push(
        lang === 'ms'
          ? `Saya dah simpan maklumat itu dalam **IMRAN Memory Engine** (${savedMemoriesCount} rekod dikemas kini). Awak boleh semak, sunting atau padam bila-bila masa melalui menu Sesuaikan 🧠`
          : `Got it — saved **${savedMemoriesCount}** item(s) to your **IMRAN Memory Engine**. You can view, edit, or delete them anytime in Customize 🧠`
      );
    } else {
      parts.push(generateFromKnowledge(input.query, lang, input.deepThinking).text);
    }
  } else {
    // Check math first
    const math = solveMathQuery(input.query, lang);
    if (math) {
      mathSolved = true;
      parts.push(`**${math.summary}**`);
      if (math.latex) {
        parts.push(`$$${math.latex}$$`);
      }
      parts.push(math.steps.map((s, i) => `${i + 1}. ${s}`).join('\n'));
    } else {
      // Intelligent document attachment analysis
      if (input.attachments && input.attachments.length > 0) {
        const docSummaries = input.attachments.map((a) =>
          a.textExcerpt && a.textExcerpt.trim().length > 20
            ? summarizeDocumentText(a.name, a.textExcerpt, input.query, lang)
            : `- **${a.name}** (${Math.max(1, Math.round(a.size / 1024))} KB)`
        );
        parts.push(docSummaries.join('\n\n'));
      }

      const isNewsReq = isRealtimeNewsQuery(input.query);
      if (isNewsReq) {
        if (sources.length > 0) {
          const lines = sources.slice(0, 5).map(
            (s, idx) => `${idx + 1}. **[${s.title}](${s.url})** — *${s.domain}*\n   ${s.snippet}`
          );
          parts.push(
            lang === 'ms'
              ? `### Berita & Carian Terkini\n\n${lines.join('\n\n')}`
              : `### Latest News & Search Results\n\n${lines.join('\n\n')}`
          );
        } else {
          parts.push(
            lang === 'ms'
              ? `Saya cuba mencari **berita/maklumat terkini** terus dari web (Google News RSS, Wikipedia & DuckDuckGo), namun rangkaian luar pelayan ini sedang disekat atau tidak memberi respons.\n\nSaya **tidak akan mereka berita palsu** atau memberi jawapan topik lain yang tidak berkaitan.\n\nApa yang boleh awak buat sekarang:\n- **Tampal tajuk atau petikan berita** di sini — saya terus ringkaskan, analisis dan semak fakta logiknya.\n- Atau **taip mana-mana topik pelajaran** (contoh: *Bahasa, Matematik, Sains, Fizik, Kimia, Biologi, Sejarah, AI, Pembelajaran Mesin, Rangkaian Neural, Undang-undang, Perubatan, Muzik, Fotografi* dan 110+ lagi!).`
              : `I attempted to fetch **live news/updates** from the web (Google News RSS, Wikipedia & DuckDuckGo), but outbound network access on this server is currently unavailable.\n\nI **won’t fabricate fake news** or dump an unrelated lesson.\n\nWhat you can do right now:\n- **Paste any article or headline** here and I will summarize and analyze it clearly.\n- Or **ask about any of our 110+ learning subjects** (Science, Math, AI, Law, Medicine, History, Design, Music, and more!).`
          );
        }
      } else {
        // Teach-from-zero framing when requested
        const teachFromZero = /(dari kosong|dari asas|from scratch|pemula|beginner)/i.test(input.query);
        const lm = generateFromKnowledge(input.query, lang, input.deepThinking, input.recentHistory);
        if (sources.length > 0 && (!lm.matchedTopic || lm.confidence < 0.72)) {
          const top = sources[0];
          parts.push(
            lang === 'ms'
              ? `Menurut **${top.title}** (*${top.domain}*):\n\n${top.snippet}`
              : `According to **${top.title}** (*${top.domain}*):\n\n${top.snippet}`
          );
        } else {
          parts.push(lm.text);
        }
        if (teachFromZero && lm.matchedTopic) {
          parts.push(
            lang === 'ms'
              ? `### Panduan Belajar Dari Kosong (*${lm.matchedTopic}*)\n1. **Faham gambaran besar** (5 minit) — tahu *apa* dan *kenapa* ia penting.\n2. **Cuba 1 contoh kecil** (15 minit) — jangan hafal teori sahaja, terus praktikkan.\n3. **Uji kefahaman** — taip **\`kuiz ${lm.matchedTopic.split(':')[0]}\`** dalam chat untuk latihan interaktif!`
              : `### Learn From Scratch (*${lm.matchedTopic}*)\n1. **Big picture** (5 min) — know what it is and why it matters.\n2. **One tiny example** (15 min) — practice instead of just memorizing.\n3. **Check mastery** — type **\`quiz ${lm.matchedTopic.split(':')[0]}\`** right here!`
          );
        }
      }
    }
  }

  // Weave active memory recall naturally if found
  if (relevantMemories.length > 0 && intent !== 'memory_update') {
    const firstMem = relevantMemories[0];
    const isName = /Nama pengguna ialah (.+)\./.exec(firstMem.content);
    if (isName) {
      parts[0] = parts[0].replace('!', `, ${isName[1]}!`);
    }
  }

  // Mention active skills briefly when deep thinking
  if (input.deepThinking && input.activeSkills.length > 0) {
    parts.push(
      lang === 'ms'
        ? `*Kemahiran aktif yang dirujuk: ${input.activeSkills.map((s) => s.name).join(', ')}.*`
        : `*Active skills referenced: ${input.activeSkills.map((s) => s.name).join(', ')}.*`
    );
  }

  // Add subtle user custom instruction acknowledgment when present
  if (input.customInstructions.trim().length > 0 && input.deepThinking) {
    parts.push(
      lang === 'ms'
        ? `*Menyelaraskan gaya mengikut arahan peribadi awak.*`
        : `*Aligning response with your custom instructions.*`
    );
  }

  parts.push(personality.closer);

  const content = parts.join('\n\n');
  const reasoningSteps = buildReasoningTrace(input.query, intent, input.deepThinking, lang, {
    searchTriggered,
    memoriesUsed: relevantMemories.length,
    mathSolved,
    hasAttachment: Boolean(input.attachments?.length),
  });

  return {
    content,
    emotion: personality.emotion,
    reasoningSteps,
    sources,
    searchNote,
    widgets,
    generatedImages,
    savedMemoriesCount,
    forgottenMemoriesCount,
    engineMeta: {
      model: 'IMRAN AI Core Language Engine v5',
      tokensEstimate: Math.max(12, Math.round(content.split(/\s+/).length * 1.35)),
      latencyMs: Date.now() - startedAt,
      intent,
      searchTriggered,
      memoriesUsed: relevantMemories.length,
    },
  };
}
