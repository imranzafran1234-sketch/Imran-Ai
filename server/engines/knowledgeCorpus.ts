import { EXTENDED_CURRICULUM } from './curriculumExtended';

export interface KnowledgeEntry {
  id: string;
  topic: string;
  category: string;
  keywords: string[];
  answerMs: string;
  answerEn: string;
}

export const KNOWLEDGE_CORPUS: KnowledgeEntry[] = [
  // ---------- AI & TEKNOLOGI ----------
  {
    id: 'ai-overview',
    topic: 'Kecerdasan Buatan (AI)',
    category: 'teknologi',
    keywords: ['ai', 'kecerdasan buatan', 'artificial intelligence', 'machine learning', 'deep learning', 'model bahasa', 'llm', 'neural network'],
    answerMs:
      '**Kecerdasan Buatan (AI)** ialah teknologi membina sistem komputer yang mampu mengenal corak, membuat penaakulan, belajar daripada data dan menyelesaikan tugasan.\n\n- **Machine Learning (ML)**: sistem belajar pola daripada data tanpa perlu ditulis setiap peraturan secara manual.\n- **Deep Learning**: sub-bidang ML yang menggunakan rangkaian neural berlapis untuk memahami imej, suara dan teks.\n- **Model Bahasa (LLM)**: meramal token/perkataan berdasarkan kebarangkalian statistik dan konteks panjang.\n\n**IMRAN AI** menggabungkan penemu kembali BM25, penstem Bahasa Melayu/Inggeris, model statistik n-gram yang boleh dilatih, penghurai simbolik dan carian web automatik — semuanya tanpa API AI pihak ketiga.',
    answerEn:
      '**Artificial Intelligence (AI)** builds software capable of recognizing patterns, reasoning over constraints, learning from data, and assisting with complex tasks.\n\n- **Machine Learning**: learns statistical patterns from examples instead of hard-coded rules.\n- **Deep Learning**: stacks multi-layer neural networks for vision, speech, and language.\n- **Language Models**: model probability distributions over tokens conditioned on context.\n\n**IMRAN AI** uses BM25 retrieval, bilingual stemming, trainable n-grams, symbolic math/logic solvers, and robots.txt-compliant search — with zero external AI APIs.',
  },
  {
    id: 'how-ai-trained',
    topic: 'Cara Melatih Model AI Sendiri',
    category: 'teknologi',
    keywords: ['latih', 'training', 'dataset', 'fine tune', 'token', 'gradient', 'epoch', 'transformer', 'weights', 'berat model', 'pandai'],
    answerMs:
      'Cara sebuah model AI dilatih dari asas:\n\n1. **Kumpul & bersihkan data** — teks sah, tepat, tanpa duplikasi atau data peribadi.\n2. **Tokenisasi** — pecahkan teks kepada unit perkataan/sub-perkataan (tokens).\n3. **Latihan statistik atau neural** — kira kebarangkalian n-gram/TF-IDF/BM25 (CPU ringan) atau kemas kini berat rangkaian neural melalui backpropagation & gradient descent (GPU).\n4. **Penilaian (Evaluation)** — uji model pada set soalan benchmark supaya tahu ketepatan sebenar.\n5. **Pembelajaran berterusan** — tambah fakta baharu yang disahkan.\n\nDi **Tetapan → Codex**, awak boleh terus jalankan **Ujian Benchmark** dan arahkan IMRAN **Belajar Topik Dari Web** untuk menguatkan ingatan model tempatan ini!',
    answerEn:
      'How an AI model is trained from scratch:\n\n1. **Curate clean data** — legally obtained, accurate, deduplicated text.\n2. **Tokenize** — convert text into word or subword tokens.\n3. **Train weights** — learn BM25/n-gram statistics (fast on CPU) or optimize neural weights with backpropagation (GPU).\n4. **Evaluate honestly** — run benchmark questions to measure real accuracy.\n5. **Iterate** — continuously feed verified domain knowledge.\n\nOpen **Settings → Codex** to run a live benchmark or teach IMRAN directly from verified web topics!',
  },
  {
    id: 'python-guide',
    topic: 'Bahasa Pengaturcaraan Python',
    category: 'kod',
    keywords: ['python', 'flask', 'django', 'pandas', 'numpy', 'script python', 'def ', 'belajar python'],
    answerMs:
      '**Python** ialah bahasa paling sesuai untuk pemula, automasi, analisis data dan AI kerana sintaksnya bersih dan mudah dibaca.\n\n```python\n# Contoh fungsi Python ringkas & bersih\ndef kira_purata(markah: list[float]) -> float:\n    if not markah:\n        return 0.0\n    return sum(markah) / len(markah)\n\nprint(kira_purata([80, 90, 75, 95]))  # 85.0\n```\n\nKegunaan utama: **Data & AI** (`numpy`, `pandas`, `pytorch`), **Backend Web** (`fastapi`, `django`), dan **Automasi fail**. Mulakan dengan memahami `list`, `dict`, `for`, `if`, dan `function`.',
    answerEn:
      '**Python** is ideal for beginners, automation, data analysis, and AI thanks to clean, readable syntax.\n\n```python\ndef average(scores: list[float]) -> float:\n    return sum(scores) / len(scores) if scores else 0.0\n\nprint(average([80, 90, 75, 95]))  # 85.0\n```\n\nFocus first on lists, dictionaries, loops, conditionals, functions, and clean virtual environments.',
  },
  {
    id: 'js-ts-web',
    topic: 'JavaScript, TypeScript & Pembangunan Web',
    category: 'kod',
    keywords: ['javascript', 'typescript', 'react', 'node', 'express', 'html', 'css', 'frontend', 'backend', 'website', 'web app', 'api rest'],
    answerMs:
      'Struktur pembangunan web moden:\n\n| Lapisan | Teknologi | Peranan |\n| --- | --- | --- |\n| Struktur & Gaya | HTML + Tailwind CSS | Susun atur responsif & tema |\n| Logik Antaramuka | React + TypeScript | Komponen interaktif & keselamatan jenis |\n| Pelayan & API | Node.js + Express | Autentikasi, pemprosesan & pangkalan data |\n| Storan | PostgreSQL / SQLite / JSON atomik | Menyimpan data kekal |\n\nTip penting: sentiasa validasi input di pelayan, elakkan `eval()` dan `innerHTML`, dan simpan kata laluan menggunakan `scrypt` atau `bcrypt`.',
    answerEn:
      'Modern web stack overview:\n\n| Layer | Tech | Role |\n| --- | --- | --- |\n| Structure & Style | HTML + Tailwind CSS | Responsive layout & design tokens |\n| UI Logic | React + TypeScript | Interactive state with type safety |\n| Server & API | Node.js + Express | Auth, validation, business logic |\n| Persistence | PostgreSQL / SQLite | Durable structured storage |\n\nAlways validate inputs server-side, avoid `eval()`/`innerHTML`, and hash passwords with `scrypt`/`bcrypt`.',
  },
  {
    id: 'git-basics',
    topic: 'Asas Git & Kawalan Versi',
    category: 'kod',
    keywords: ['git', 'github', 'commit', 'branch', 'merge', 'pull request', 'version control'],
    answerMs:
      'Arahan **Git** paling kerap digunakan setiap hari:\n\n- `git status` — semak fail yang berubah.\n- `git add .` — sedia perubahan untuk disimpan.\n- `git commit -m "nota ringkas"` — simpan snapshot sejarah kod.\n- `git checkout -b ciri-baru` — bina cabang selamat tanpa rosakkan kod utama.\n- `git push` / `git pull` — segerakkan dengan repositori jauh.',
    answerEn:
      'Essential daily **Git** commands:\n\n- `git status` — inspect modified files.\n- `git add .` — stage changes.\n- `git commit -m "clear message"` — record a snapshot.\n- `git checkout -b feature-name` — isolate new work.\n- `git pull` / `git push` — sync with remote.',
  },
  {
    id: 'cybersecurity',
    topic: 'Keselamatan Siber & Perlindungan Akaun',
    category: 'keselamatan',
    keywords: ['keselamatan siber', 'cybersecurity', 'hack', 'phishing', 'xss', 'sql injection', 'csrf', 'ssrf', 'password', 'kata laluan', 'enkripsi', 'encryption'],
    answerMs:
      'Asas keselamatan aplikasi & akaun:\n\n1. **Kata laluan unik & panjang** + pengesahan dua faktor (2FA).\n2. **Elak pautan phishing** — semak domain e-mel/URL sebelum log masuk.\n3. **SQL Injection**: sentiasa guna *parameterized queries*.\n4. **XSS**: sanitasi teks & guna binding selamat React.\n5. **SSRF**: sekat akses pelayan ke IP peribadi (`127.0.0.1`, `169.254.169.254`, `10.x`).\n6. **Enkripsi**: `HTTPS/TLS` semasa transit & `AES-256-GCM` untuk data sensitif.',
    answerEn:
      'Core application & personal security rules:\n\n1. Use unique passphrases + 2FA.\n2. Verify domains before clicking login links.\n3. Prevent **SQL Injection** with parameterized queries.\n4. Prevent **XSS** by sanitizing HTML and relying on safe React text rendering.\n5. Prevent **SSRF** by blocking loopback/private IP ranges.\n6. Encrypt secrets in transit (TLS) and sensitive payloads at rest (`AES-256-GCM`).',
  },
  {
    id: 'sql-database',
    topic: 'Pangkalan Data & Asas SQL',
    category: 'kod',
    keywords: ['sql', 'database', 'pangkalan data', 'postgresql', 'sqlite', 'mysql', 'jadual', 'primary key', 'foreign key', 'index'],
    answerMs:
      'Pangkalan data menyimpan maklumat secara tersusun supaya pantas dicari:\n\n```sql\n-- Contoh query SQL selamat & jelas\nSELECT nama, markah\nFROM pelajar\nWHERE markah >= 80\nORDER BY markah DESC\nLIMIT 10;\n```\n\n- **Primary Key**: pengenalan unik setiap baris.\n- **Foreign Key**: pautan hubungan antara dua jadual.\n- **Index**: mempercepatkan carian pada jadual besar.\n- Gunakan **parameterized query** (`$1` atau `?`), jangan cantum string terus daripada input pengguna!',
    answerEn:
      'Relational databases organize structured records cleanly:\n\n```sql\nSELECT name, score\nFROM students\nWHERE score >= 80\nORDER BY score DESC\nLIMIT 10;\n```\n\nUse primary keys for identity, foreign keys for integrity, indexes for fast lookups, and parameterized queries to prevent injection.',
  },
  {
    id: 'hardware-network',
    topic: 'Perkakasan Komputer & Rangkaian',
    category: 'teknologi',
    keywords: ['cpu', 'gpu', 'ram', 'ssd', 'internet', 'dns', 'ip address', 'http', 'https', 'server', 'pelayan', 'rangkaian'],
    answerMs:
      'Fungsi komponen komputer asas:\n\n- **CPU**: otak pemproses logik & tugasan umum.\n- **GPU**: ribuan teras selari — sangat penting untuk grafik 3D & latihan model AI besar.\n- **RAM**: memori sementara berkelajuan tinggi untuk aplikasi yang sedang berjalan.\n- **SSD/NVMe**: storan kekal untuk sistem & fail.\n- **DNS**: menterjemah nama domain (cth: `contoh.com`) kepada alamat IP supaya pelayar boleh menyambung.',
    answerEn:
      'Core hardware & networking:\n\n- **CPU**: general-purpose logic and coordination.\n- **GPU**: massively parallel compute for graphics and large AI training.\n- **RAM**: fast volatile memory for active processes.\n- **SSD/NVMe**: persistent storage.\n- **DNS**: translates human-readable domains into IP addresses.',
  },

  // ---------- SAINS & ALAM ----------
  {
    id: 'physics-motion',
    topic: 'Fizik: Hukum Newton & Graviti',
    category: 'sains',
    keywords: ['fizik', 'newton', 'graviti', 'daya', 'halaju', 'pecutan', 'momentum', 'tenaga', 'force', 'gravity', 'velocity'],
    answerMs:
      '3 Hukum Gerakan Newton:\n\n1. **Inersia**: objek kekal rehat atau bergerak seragam melainkan dikenakan daya luar.\n2. **$F = m \\times a$**: daya sama dengan jisim darab pecutan.\n3. **Tindakan & Tindak Balas**: setiap daya tindakan mempunyai tindak balas sama besar tetapi bertentangan arah.\n\nDi permukaan Bumi, pecutan graviti ialah sekitar **$g \\approx 9.81\\text{ m/s}^2$**.',
    answerEn:
      'Newton’s Three Laws of Motion:\n\n1. **Inertia**: objects maintain velocity unless acted upon by a net force.\n2. **$F = ma$**: force equals mass times acceleration.\n3. **Action–Reaction**: every force has an equal and opposite reaction.\n\nNear Earth’s surface, gravitational acceleration is **$g \\approx 9.81\\text{ m/s}^2$**.',
  },
  {
    id: 'physics-light-electricity',
    topic: 'Fizik: Cahaya, Bunyi & Elektrik',
    category: 'sains',
    keywords: ['cahaya', 'bunyi', 'elektrik', 'ohm', 'voltan', 'arus', 'rintangan', 'kuasa', 'light', 'sound', 'electricity', 'voltage', 'circuit'],
    answerMs:
      'Rumus penting elektrik & gelombang:\n\n- **Hukum Ohm**: $$V = I \\times R$$ (Voltan = Arus × Rintangan)\n- **Kuasa Elektrik**: $$P = V \\times I$$ (diukur dalam Watt)\n- **Gelombang**: $$v = f \\lambda$$ (Laju = Frekuensi × Panjang gelombang)\n- **Laju cahaya** ≈ $299{,}792\\text{ km/s}$ · **Laju bunyi di udara** ≈ $343\\text{ m/s}$.',
    answerEn:
      'Key electricity & wave formulas:\n\n- **Ohm’s Law**: $$V = IR$$\n- **Electrical Power**: $$P = VI$$\n- **Wave speed**: $$v = f\\lambda$$\n- Speed of light ≈ $299{,}792\\text{ km/s}$ · Speed of sound in air ≈ $343\\text{ m/s}$.',
  },
  {
    id: 'biology-cell',
    topic: 'Biologi: Sel, Fotosintesis & DNA',
    category: 'sains',
    keywords: ['biologi', 'sel', 'fotosintesis', 'photosynthesis', 'dna', 'genetik', 'tumbuhan', 'klorofil', 'mitokondria', 'respirasi', 'cell'],
    answerMs:
      'Konsep asas biologi:\n\n- **Fotosintesis** (tumbuhan hijau):\n$$6CO_2 + 6H_2O \\xrightarrow{\\text{cahaya + klorofil}} C_6H_{12}O_6 + 6O_2$$\n- **Mitokondria**: pusat penjanaan tenaga sel (ATP).\n- **DNA**: molekul berbentuk heliks ganda dua yang menyimpan arahan genetik makhluk hidup.',
    answerEn:
      'Core biology essentials:\n\n- **Photosynthesis**: $$6CO_2 + 6H_2O \\rightarrow C_6H_{12}O_6 + 6O_2$$\n- **Mitochondria**: synthesizes cellular ATP energy.\n- **DNA**: double-helix molecule encoding genetic instructions.',
  },
  {
    id: 'chemistry-basics',
    topic: 'Kimia: Atom, Jadual Berkala & pH',
    category: 'sains',
    keywords: ['kimia', 'atom', 'molekul', 'asid', 'alkali', 'ph', 'jadual berkala', 'proton', 'elektron', 'neutron', 'chemistry'],
    answerMs:
      'Asas struktur kimia:\n\n- **Atom** terdiri daripada **proton** (+), **neutron** (neutral) di nukleus, dan **elektron** (−) yang mengelilinginya.\n- **Skala pH (0–14)**:\n  - `pH < 7` → **Asid** (contoh: limau, cuka)\n  - `pH = 7` → **Neutral** (air tulen)\n  - `pH > 7` → **Alkali/Bes** (contoh: sabun)',
    answerEn:
      'Chemistry fundamentals:\n\n- Atoms contain **protons (+)**, **neutrons (0)** in the nucleus, and orbiting **electrons (−)**.\n- **pH Scale (0–14)**: `< 7` acidic, `= 7` neutral, `> 7` basic/alkaline.',
  },
  {
    id: 'space-solar',
    topic: 'Astronomi & Sistem Suria',
    category: 'sains',
    keywords: ['planet', 'matahari', 'bumi', 'marikh', 'musytari', 'zuhrah', 'utarid', 'zuhal', 'bintang', 'galaksi', 'bima sakti', 'angkasa', 'space', 'solar system'],
    answerMs:
      'Susunan 8 planet daripada Matahari:\n\n1. **Utarid** (paling dekat & paling kecil)\n2. **Zuhrah** (paling panas kerana kesan rumah hijau tebal)\n3. **Bumi** (satu-satunya yang diketahui mempunyai kehidupan)\n4. **Marikh** (planet merah)\n5. **Musytari** (planet terbesar)\n6. **Zuhal** (terkenal dengan gelang ais & batuan)\n7. **Uranus**\n8. **Neptun** (paling jauh & berangin kencang)\n\nGalaksi kita ialah **Bima Sakti (Milky Way)**.',
    answerEn:
      'Order of the 8 planets from the Sun:\n\n1. Mercury · 2. Venus (hottest) · 3. Earth · 4. Mars · 5. Jupiter (largest) · 6. Saturn (iconic rings) · 7. Uranus · 8. Neptune (farthest).\n\nOur galaxy is the **Milky Way**.',
  },

  // ---------- MATEMATIK & LOGIK ----------
  {
    id: 'math-algebra',
    topic: 'Matematik: Algebra, Kuadratik & Geometri',
    category: 'matematik',
    keywords: ['algebra', 'kuadratik', 'pythagoras', 'segitiga', 'bulatan', 'luas', 'isipadu', 'trigonometri', 'sin', 'cos', 'tan', 'kalkulus', 'terbitan'],
    answerMs:
      'Rujukan pantas formula matematik:\n\n- **Teorem Pythagoras**: $$a^2 + b^2 = c^2$$\n- **Formula Kuadratik**: $$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$\n- **Bulatan**: Lilitan $2\\pi r$ · Luas $\\pi r^2$\n- **Kecerunan garis**: $m = \\frac{y_2 - y_1}{x_2 - x_1}$\n\nTaip sahaja persamaan seperti `2x + 4 = 10` atau `x^2 - 5x + 6 = 0` dalam chat — enjin simbolik IMRAN akan selesaikan terus!',
    answerEn:
      'Quick math reference:\n\n- **Pythagoras**: $$a^2 + b^2 = c^2$$\n- **Quadratic Formula**: $$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$\n- **Circle**: Circumference $2\\pi r$, Area $\\pi r^2$\n\nType equations like `2x + 4 = 10` or `x^2 - 5x + 6 = 0` directly in chat for step-by-step solving!',
  },
  {
    id: 'math-stats',
    topic: 'Statistik & Kebarangkalian',
    category: 'matematik',
    keywords: ['statistik', 'purata', 'mean', 'median', 'mod', 'sisihan piawai', 'kebarangkalian', 'probability', 'data'],
    answerMs:
      'Asas statistik:\n\n- **Min (Purata)**: jumlah semua nilai dibahagi bilangan data.\n- **Median**: nilai tengah selepas data disusun menaik.\n- **Mod**: nilai yang paling kerap muncul.\n- **Kebarangkalian**: $P(A) = \\frac{\\text{Bilangan kes yang diingini}}{\\text{Jumlah semua kes mungkin}}$ (antara 0 hingga 1).\n\nCuba taip: `purata 12, 18, 25, 30, 15` — saya terus kirakan min, median, mod dan sisihan piawai!',
    answerEn:
      'Statistics basics:\n\n- **Mean**: sum of values divided by count.\n- **Median**: middle value when sorted.\n- **Mode**: most frequent value.\n- **Probability**: favorable outcomes / total outcomes (0 to 1).\n\nTry typing: `mean 12, 18, 25, 30, 15` for instant stats!',
  },

  // ---------- MALAYSIA, SEJARAH & GEOGRAFI ----------
  {
    id: 'malaysia-general',
    topic: 'Malaysia: Sejarah, Negeri & Geografi',
    category: 'sejarah',
    keywords: ['malaysia', 'merdeka', 'tunku abdul rahman', '1957', '1963', 'kuala lumpur', 'sabah', 'sarawak', 'penang', 'johor', 'melaka', 'perlembagaan'],
    answerMs:
      'Fakta penting **Malaysia**:\n\n- **31 Ogos 1957**: Kemerdekaan Persekutuan Tanah Melayu (Tunku Abdul Rahman).\n- **16 September 1963**: Pembentukan Malaysia menggabungkan Tanah Melayu, Sabah, Sarawak dan Singapura (Singapura berpisah 1965).\n- **Ibu negara**: Kuala Lumpur · **Pusat pentadbiran**: Putrajaya.\n- **13 negeri & 3 Wilayah Persekutuan** (KL, Putrajaya, Labuan).\n- Nak tengok lokasi utama secara visual? Taip **peta interaktif Malaysia**!',
    answerEn:
      'Key facts about **Malaysia**:\n\n- **31 Aug 1957**: Independence of Malaya.\n- **16 Sep 1963**: Formation of Malaysia.\n- **Capital**: Kuala Lumpur · **Administrative center**: Putrajaya.\n- **13 states & 3 federal territories**.\n- Ask for an **interactive Malaysia map** anytime!',
  },
  {
    id: 'world-history',
    topic: 'Sejarah Dunia & Tamadun',
    category: 'sejarah',
    keywords: ['sejarah dunia', 'tamadun', 'melaka', 'mesir', 'rom', 'islam', 'revolusi industri', 'perang dunia', 'history'],
    answerMs:
      'Garis masa ringkas tamadun & perubahan besar dunia:\n\n- **Tamadun Awal**: Mesopotamia, Mesir Purba, Lembah Indus & Hwang Ho (membangunkan tulisan, pengairan & sistem undang-undang).\n- **Kesultanan Melayu Melaka (abad ke-15)**: pusat perdagangan maritim utama Asia Tenggara.\n- **Zaman Kegemilangan Islam**: sumbangan besar dalam algebra (Al-Khwarizmi), optik (Ibn al-Haytham) dan perubatan.\n- **Revolusi Industri**: jentera wap → elektrik → komputer → AI moden.',
    answerEn:
      'Condensed world history highlights:\n\n- **Early Civilizations**: Mesopotamia, Egypt, Indus Valley, Yellow River.\n- **Malacca Sultanate (15th c.)**: major Southeast Asian maritime hub.\n- **Islamic Golden Age**: foundational breakthroughs in algebra, optics, and medicine.\n- **Industrial Revolutions**: steam → electricity → computing → modern AI.',
  },

  // ---------- PENULISAN & KOMUNIKASI ----------
  {
    id: 'writing-formal',
    topic: 'Menulis Surat Rasmi, E-mel & Karangan',
    category: 'penulisan',
    keywords: ['surat rasmi', 'emel', 'email', 'karangan', 'esei', 'essay', 'rumusan', 'resume', 'cv', 'temuduga', 'interview', 'tulis'],
    answerMs:
      'Formula pantas menulis **surat/e-mel rasmi** yang profesional:\n\n1. **Tajuk ringkas & jelas** — nyatakan tujuan terus.\n2. **Salam & pengenalan diri** — nama, jawatan/kelas, atau nombor rujukan.\n3. **Isi utama (2–3 ayat padat)** — apa yang dimohon, tarikh dan sebab.\n4. **Tindakan yang diharapkan** — jelas & sopan.\n5. **Penutup & ucapan terima kasih**.\n\nFormula **Karangan Cemerlang**: `Pendahuluan → 3–4 Isi (Fakta + Huraian + Contoh + Kesan) → Kesimpulan`.\n\nNyatakan topik surat atau karangan awak — saya boleh drafkan terus!',
    answerEn:
      'Quick formula for clear **formal emails/letters**:\n\n1. Concise subject line.\n2. Greeting & brief context.\n3. Core request in 2–3 direct sentences.\n4. Specific next step or deadline.\n5. Polite sign-off.\n\nTell me your topic and audience, and I’ll draft it!',
  },

  // ---------- BELAJAR & PRODUKTIVITI ----------
  {
    id: 'study-techniques',
    topic: 'Teknik Belajar Berkesan & Peperiksaan',
    category: 'produktiviti',
    keywords: ['teknik belajar', 'cara belajar', 'spm', 'stpm', 'universiti', 'peperiksaan', 'exam', 'hafal', 'feynman', 'pomodoro', 'fokus', 'malas', 'procrastinate'],
    answerMs:
      '4 teknik belajar paling terbukti secara saintifik:\n\n1. **Active Recall**: tutup buku dan cuba terangkan/jawab soalan tanpa melihat nota.\n2. **Spaced Repetition**: ulang kaji pada jarak masa (`Hari 1 → Hari 3 → Hari 7 → Hari 14`).\n3. **Teknik Feynman**: terangkan konsep sukar seolah-olah mengajar budak sekolah rendah.\n4. **Pomodoro (25/5)**: fokus penuh 25 minit, rehat 5 minit tanpa telefon.\n\nTip paling kuat: tukar nota menjadi **kuiz interaktif** terus dalam chat ini!',
    answerEn:
      'Four evidence-based study methods:\n\n1. **Active Recall** — test yourself without peeking at notes.\n2. **Spaced Repetition** — review after growing intervals (1d → 3d → 7d → 14d).\n3. **Feynman Technique** — explain concepts in plain everyday language.\n4. **Pomodoro (25/5)** — protect short distraction-free focus sprints.',
  },

  // ---------- KEWANGAN & PERNIAGAAN ----------
  {
    id: 'finance-basics',
    topic: 'Pengurusan Kewangan, Simpanan & Perniagaan',
    category: 'kewangan',
    keywords: ['kewangan', 'duit', 'wang', 'simpanan', 'bajet', 'budget', '50/30/20', 'pelaburan', 'bisnes', 'perniagaan', 'untung', 'modal', 'marketing', 'finance', 'saving'],
    answerMs:
      'Asas pengurusan kewangan peribadi (Peraturan **50/30/20**):\n\n- **50% Keperluan**: makan, sewa, bil, pengangkutan.\n- **30% Kehendak**: hiburan, makan luar, hobi.\n- **20% Simpanan & Dana Kecemasan**: sasarkan 3–6 bulan perbelanjaan asas dahulu sebelum melabur berisiko.\n\nUntuk **perniagaan kecil**, fokus 3 perkara awal: selesaikan masalah sebenar pelanggan, kira margin untung (`Harga Jual - Kos`), dan uji jualan kecil sebelum melabur modal besar.',
    answerEn:
      'Personal finance baseline (**50/30/20 rule**):\n\n- **50% Needs** · **30% Wants** · **20% Savings/Emergency fund** (build 3–6 months of essentials before higher-risk investing).\n\nFor new businesses: solve a painful real problem, track unit margin (`Price - Cost`), and validate demand before scaling spending.',
  },

  // ---------- KESIHATAN & GAYA HIDUP ----------
  {
    id: 'health-sleep',
    topic: 'Kesihatan Asas, Tidur & Kesejahteraan',
    category: 'kesihatan',
    keywords: ['tidur', 'sleep', 'kesihatan', 'senaman', 'air', 'pemakanan', 'diet', 'stres', 'stress', 'mental', 'bmi', 'health'],
    answerMs:
      'Asas tenaga harian yang sihat:\n\n- **Tidur**: kebanyakan orang dewasa memerlukan **7–9 jam** tidur berkualiti.\n- **Air**: minum secara berkala sepanjang hari (~2 liter, ikut aktiviti).\n- **Pergerakan**: sekurang-kurangnya 20–30 minit berjalan/senaman ringan setiap hari.\n- **Pengurusan stres**: tarik nafas 4 saat → tahan 4 saat → hembus 6 saat (4-4-6).\n\n*Nota: ini ialah maklumat kesihatan umum, bukan nasihat perubatan profesional. Rujuk doktor jika ada simptom berterusan.*',
    answerEn:
      'Foundations of daily energy:\n\n- **Sleep**: aim for 7–9 hours on a consistent schedule.\n- **Hydration**: steady water intake across the day.\n- **Movement**: 20–30+ minutes of brisk walking or exercise.\n- **Stress reset**: slow breathing (inhale 4s, hold 4s, exhale 6s).\n\n*General info only — consult a qualified clinician for medical concerns.*',
  },

  // ---------- PEMIKIRAN KRITIS & FALSAFAH ----------
  {
    id: 'critical-thinking',
    topic: 'Pemikiran Kritis, Logik & Penyelesaian Masalah',
    category: 'logik',
    keywords: ['logik', 'logic', 'kritis', 'critical thinking', 'masalah', 'keputusan', 'decision', 'banding', 'falasi', 'bias', 'prinsip pertama', 'first principles'],
    answerMs:
      'Rangka kerja berfikir tajam seperti arkitek:\n\n1. **First Principles**: pecahkan masalah ke fakta paling asas — jangan ikut kebiasaan semata-mata.\n2. **Semak Bias**: tanya *"Apa bukti yang boleh menyangkal andaian saya?"*\n3. **Matriks Keputusan**: bandingkan pilihan mengikut **Impak, Kos, Masa dan Risiko**.\n4. **Uji Kecil**: cuba eksperimen kos rendah sebelum membuat keputusan besar.',
    answerEn:
      'Sharp thinking framework:\n\n1. **First Principles**: strip problems down to verified fundamentals.\n2. **Disconfirmation check**: ask what evidence would prove your assumption wrong.\n3. **Decision Matrix**: score options by impact, cost, speed, and risk.\n4. **Reversible experiments**: test cheaply before irreversible bets.',
  },

  // ---------- PENGENALAN & GURAUAN ----------
  {
    id: 'greeting-identity',
    topic: 'Pengenalan IMRAN AI',
    category: 'identiti',
    keywords: ['hai', 'hello', 'hi', 'hey', 'salam', 'assalamualaikum', 'apa khabar', 'siapa awak', 'siapa kamu', 'who are you', 'selamat pagi', 'selamat malam', 'selamat petang'],
    answerMs:
      'Saya **IMRAN AI**, ekosistem kecerdasan buatan bebas yang dibina tanpa bergantung pada API AI pihak ketiga.\n\nSaya dilengkapi:\n- **Enjin Bahasa IMRAN-Mini-LM** dengan indeks **BM25 + penstem Melayu/Inggeris + latihan kendiri**\n- **Enjin Penaakulan & Matematik** (persamaan linear/kuadratik, statistik, diskaun, BMI, unit)\n- **Carian Web Automatik** yang juga boleh **melatih ilmu baharu** ke dalam model tempatan\n- **Kuiz, soalan betul/salah, teka-teki, permainan, carta, peta, kod sandbox, suara langsung & pencipta fail PDF/DOCX/XLSX/PPTX/ZIP**\n\nJom mula — awak nak tanya, kira, bina atau main apa hari ini? 😊',
    answerEn:
      'I’m **IMRAN AI**, an independent AI ecosystem built with zero third-party AI APIs.\n\nI run local **BM25 + bilingual stemming + trainable n-grams**, symbolic math & statistics solvers, always-on web search (which can teach new facts into my local model), live streaming voice, interactive quizzes/games/charts, sandboxed code, and real PDF/DOCX/XLSX/PPTX/ZIP generation.\n\nWhat would you like to explore, solve, or build today? 😊',
  },
  {
    id: 'joke-fun',
    topic: 'Gurauan & Santai',
    category: 'hiburan',
    keywords: ['lawak', 'jenaka', 'kelakar', 'gurau', 'joke', 'funny', 'hibur', 'bosan', 'boring'],
    answerMs:
      'Okey, satu lawak segar untuk awak:\n\nKenapa pelayan komputer tak pernah menang main sembunyi-sembunyi?\nSebab setiap kali orang panggil, dia terus jawab **"200 OK, saya kat sini!"** 😂\n\nNak sambung dengan **teka-teki**, **susun perkataan**, atau **pengembaraan teks**?',
    answerEn:
      'Quick one for you:\n\nWhy did the web server lose at hide-and-seek?\nBecause every time someone checked, it yelled back **"200 OK, I’m right here!"** 😂\n\nWant a **riddle**, **word scramble**, or **text adventure** next?',
  },

  // ---------- TEKNOLOGI & KEJURUTERAAN LANJUTAN ----------
  {
    id: 'rest-api-http',
    topic: 'REST API & Kod Status HTTP',
    category: 'kod',
    keywords: ['rest api', 'status code', 'kod status', '404', '500', '401', '403', '200', 'json', 'endpoint', 'webhook'],
    answerMs:
      'Kod status **HTTP** paling penting dalam pembangunan API:\n\n| Kod | Maksud | Bila digunakan |\n| --- | --- | --- |\n| `200 OK` | Berjaya | Permintaan GET/PATCH berjaya diproses |\n| `201 Created` | Dicipta | Rekod baharu berjaya disimpan (POST) |\n| `400 Bad Request` | Input tidak sah | Data borang/JSON tidak lengkap |\n| `401 Unauthorized` | Belum log masuk | Token/sesi tiada atau tamat |\n| `403 Forbidden` | Tiada kebenaran | Pengguna disahkan tetapi tiada akses |\n| `404 Not Found` | Tidak ditemui | Laluan atau ID tidak wujud |\n| `429 Too Many Requests` | Terlalu kerap | Had kadar (*rate limit*) dicapai |\n| `500 Server Error` | Ralat pelayan | Bug atau kegagalan backend |\n\nAmalan terbaik REST: guna kata nama jamak (`/api/projects`), sahkan input dengan skema (contoh: Zod) dan jangan dedahkan maklumat sensitif dalam mesej ralat.',
    answerEn:
      'Essential **HTTP status codes** for REST APIs:\n\n- `200` OK · `201` Created · `400` Bad Request · `401` Unauthorized · `403` Forbidden · `404` Not Found · `429` Too Many Requests · `500` Internal Server Error.\n\nValidate every request payload server-side and keep error responses clean without leaking stack traces.',
  },
  {
    id: 'dsa-bigo',
    topic: 'Struktur Data, Algoritma & Big-O',
    category: 'kod',
    keywords: ['algoritma', 'algorithm', 'struktur data', 'data structure', 'big o', 'array', 'hash map', 'linked list', 'stack', 'queue', 'binary search', 'sorting'],
    answerMs:
      'Ringkasan kerumitan masa (**Big-O**) yang wajib difahami:\n\n- **$O(1)$** — Akses terus *Hash Map / Object* & indeks *Array* (paling pantas).\n- **$O(\\log n)$** — *Binary Search* pada data tersusun.\n- **$O(n)$** — Satu gelung imbasan penuh.\n- **$O(n \\log n)$** — Isihan pantas (*Merge Sort*, *Quick Sort* purata).\n- **$O(n^2)$** — Dua gelung bersarang (*Bubble Sort*) — elakkan untuk data besar!\n\nStruktur asas: **Stack** (LIFO — butang *Undo*), **Queue** (FIFO — barisan giliran tugasan), **Tree/Graph** (hierarki & rangkaian jalan).',
    answerEn:
      'Core **Big-O** time complexities:\n\n- **$O(1)$** hash lookup · **$O(\\log n)$** binary search · **$O(n)$** linear scan · **$O(n \\log n)$** efficient sorting · **$O(n^2)$** nested loops.\n\nUse **Stacks** (LIFO) for undo history, **Queues** (FIFO) for job scheduling, and **Hash Maps** for fast membership lookups.',
  },
  {
    id: 'docker-cloud',
    topic: 'Docker, Container & Cloud Computing',
    category: 'teknologi',
    keywords: ['docker', 'container', 'kubernetes', 'cloud', 'aws', 'gcp', 'deploy', 'deployment', 'ci cd', 'devops', 'hosting', 'vps'],
    answerMs:
      'Asas **Cloud & Container** untuk melancarkan aplikasi sebenar:\n\n- **Docker Container**: membungkus kod, pustaka dan persekitaran supaya jalan sama tepat di komputer sendiri dan di pelayan.\n- **IaaS / VPS**: sewa pelayan maya (kawalan penuh, perlu urus keselamatan sendiri).\n- **PaaS / Cloud Run**: hantar kontena sahaja, skala automatik mengikut trafik.\n- **CI/CD**: automasi ujian (`lint` + `build`) setiap kali kod dihantar ke Git sebelum dilancarkan.\n\nKos dunia sebenar: pelayan, storan, nama domain dan bandwidth mungkin mempunyai caj bulanan selepas had percuma.',
    answerEn:
      'Essentials of **containers & cloud hosting**:\n\n- **Docker** packages code + runtime identically across machines.\n- **VPS/IaaS** gives full control with higher maintenance.\n- **PaaS/Serverless** scales containers automatically.\n- **CI/CD** runs automated tests/builds before deployment.\n\nNote: domains, bandwidth, storage, and always-on servers carry operating costs beyond free tiers.',
  },
  {
    id: 'crypto-blockchain',
    topic: 'Kriptografi, Hashing & Blockchain',
    category: 'keselamatan',
    keywords: ['kriptografi', 'cryptography', 'blockchain', 'bitcoin', 'hash', 'sha256', 'aes', 'rsa', 'tandatangan digital', 'web3', 'smart contract'],
    answerMs:
      'Perbezaan penting dalam **kriptografi moden**:\n\n- **Hashing (`SHA-256`, `scrypt`)**: sehala — tidak boleh dinyahsulit. Sesuai untuk pengesahan integriti fail & kata laluan.\n- **Enkripsi Simetri (`AES-256-GCM`)**: satu kunci rahsia untuk kunci & buka data dengan sangat pantas.\n- **Enkripsi Asimetri (`RSA`, `Ed25519`)**: pasangan kunci awam & peribadi untuk TLS/HTTPS dan tandatangan digital.\n- **Blockchain**: lejar teragih di mana setiap blok merujuk hash blok sebelumnya supaya sejarah sukar diubah tanpa dikesan.',
    answerEn:
      'Core **cryptography** building blocks:\n\n- **Hashing (`SHA-256`, `scrypt`)**: one-way digests for integrity and passwords.\n- **Symmetric (`AES-256-GCM`)**: fast shared-key encryption.\n- **Asymmetric (`RSA`, `Ed25519`)**: public/private key pairs for TLS and digital signatures.\n- **Blockchain**: append-only hash-linked ledger replicated across nodes.',
  },
  {
    id: 'software-testing',
    topic: 'Pengujian Perisian & Debugging Berkesan',
    category: 'kod',
    keywords: ['debug', 'debugging', 'testing', 'unit test', 'bug', 'ralat', 'error', 'qa', 'tdd', 'refactor'],
    answerMs:
      'Cara sistematik menjejak **bug** dengan pantas:\n\n1. **Hasilkan semula (*reproduce*)** — cari langkah tepat yang menyebabkan ralat.\n2. **Kecilkan skop** — guna carian binari (matikan/log separuh bahagian kod) untuk jumpa baris punca.\n3. **Baca mesej ralat penuh** — semak jenis ralat, baris dan nilai `undefined`/`null`.\n4. **Baiki punca, bukan simptom** — kemudian tambah ujian supaya bug tidak berulang.\n\nPiramid ujian: banyak **Unit Test** (pantas), sederhana **Integration Test**, sedikit **End-to-End Test**.',
    answerEn:
      'Systematic **debugging** loop:\n\n1. Reproduce reliably.\n2. Narrow the scope via binary elimination.\n3. Read the exact stack trace and inspect actual values.\n4. Fix the root cause and add a regression test.',
  },
  {
    id: 'networking-wifi',
    topic: 'Asas Rangkaian, IP, Wi-Fi & Protokol',
    category: 'teknologi',
    keywords: ['wifi', 'router', 'latency', 'ping', 'bandwidth', 'tcp', 'udp', 'ipv4', 'ipv6', 'firewall', 'vpn', 'port'],
    answerMs:
      'Istilah rangkaian yang kerap dikelirukan:\n\n- **Bandwidth vs Latency**: *Bandwidth* = lebar lebuh raya (Mbps); *Latency/Ping* = masa perjalanan satu paket (ms). Main game pentingkan ping rendah!\n- **TCP vs UDP**: **TCP** memastikan semua paket sampai lengkap (web, muat turun fail); **UDP** lebih laju tanpa semakan ulang (panggilan suara, siaran langsung).\n- **Firewall & VPN**: firewall menapis trafik masuk/keluar berbahaya; VPN menyulitkan sambungan antara peranti dan pelayan VPN.',
    answerEn:
      'Key networking distinctions:\n\n- **Bandwidth** (Mbps capacity) vs **Latency/Ping** (ms delay).\n- **TCP** guarantees ordered delivery (web/files) vs **UDP** prioritizes low latency (voice/streaming).\n- **Firewall** filters traffic; **VPN** encrypts transit tunnels.',
  },

  // ---------- SAINS & ALAM LANJUTAN ----------
  {
    id: 'thermodynamics-heat',
    topic: 'Termodinamik, Haba & Tenaga',
    category: 'sains',
    keywords: ['termodinamik', 'thermodynamics', 'haba', 'heat', 'suhu', 'entropi', 'entropy', 'konduksi', 'perolakan', 'sinaran'],
    answerMs:
      '3 cara pemindahan **haba** & asas termodinamik:\n\n1. **Konduksi**: melalui sentuhan terus pepejal (contoh: senduk besi jadi panas dalam sup).\n2. **Perolakan**: pergerakan bendalir/udara panas naik & sejuk turun (contoh: angin laut & pendingin hawa).\n3. **Sinaran**: gelombang inframerah tanpa medium (contoh: haba Matahari sampai ke Bumi).\n\n- **Hukum Ke-1**: tenaga tidak boleh dicipta atau dimusnahkan, hanya berubah bentuk.\n- **Hukum Ke-2**: entropi (ketidakteraturan) dalam sistem tertutup cenderung meningkat.',
    answerEn:
      'Heat transfers via **conduction** (direct contact), **convection** (fluid flow), and **radiation** (electromagnetic waves).\n\n- **1st Law**: energy is conserved.\n- **2nd Law**: total entropy in an isolated system tends to increase.',
  },
  {
    id: 'human-body',
    topic: 'Sistem Tubuh Manusia & Organ Utama',
    category: 'sains',
    keywords: ['jantung', 'otak', 'paru', 'darah', 'organ', 'anatomi', 'pencernaan', 'imun', 'saraf', 'human body', 'heart', 'brain'],
    answerMs:
      'Sistem utama tubuh manusia dan peranannya:\n\n- **Sistem Peredaran (Jantung & Salur Darah)**: mengepam oksigen dan nutrien ke seluruh sel.\n- **Sistem Pernafasan (Paru-paru)**: menukar oksigen ($O_2$) masuk dan karbon dioksida ($CO_2$) keluar.\n- **Sistem Saraf (Otak & Saraf Tunjang)**: pusat kawalan pemikiran, pergerakan dan deria.\n- **Sistem Imun**: melindungi tubuh daripada virus, bakteria dan ancaman luar.\n- **Sistem Pencernaan**: memecahkan makanan kepada tenaga & zat binaan badan.',
    answerEn:
      'Major human body systems:\n\n- **Circulatory** (heart/vessels) distributes oxygen and nutrients.\n- **Respiratory** (lungs) exchanges $O_2$ and $CO_2$.\n- **Nervous** (brain/spinal cord) coordinates thought and movement.\n- **Immune** defends against pathogens.\n- **Digestive** converts food into absorbable nutrients.',
  },
  {
    id: 'climate-renewable',
    topic: 'Perubahan Iklim & Tenaga Boleh Diperbaharui',
    category: 'sains',
    keywords: ['iklim', 'climate change', 'pemanasan global', 'global warming', 'solar', 'karbon', 'tenaga hijau', 'renewable', 'angin', 'hidro', 'rumah hijau'],
    answerMs:
      'Kenapa **perubahan iklim** berlaku dan penyelesaian tenaga bersih:\n\n- **Kesan Rumah Hijau**: gas seperti $CO_2$ dan metana memerangkap haba dalam atmosfera. Pembakaran bahan api fosil mempercepatkan pemanasan global.\n- **Sumber Tenaga Boleh Diperbaharui**:\n  - **Solar (Suria)**: panel fotovoltaik — sangat berpotensi di Malaysia!\n  - **Hidroelektrik**: aliran air sungai & empangan.\n  - **Angin & Biojisim**: tenaga mampan beremisi rendah.\n- Langkah harian: jimat elektrik, guna pengangkutan awam & kurangkan pembaziran makanan.',
    answerEn:
      'Greenhouse gases ($CO_2$, methane) trap heat and drive warming when emitted at high rates from fossil fuels.\n\nLeading **renewable alternatives**: **solar PV**, **hydro**, **wind**, and **sustainable biomass**, paired with energy efficiency and grid storage.',
  },
  {
    id: 'earth-geology',
    topic: 'Geologi Bumi, Gempa & Lautan',
    category: 'sains',
    keywords: ['gempa bumi', 'earthquake', 'gunung berapi', 'volcano', 'plat tektonik', 'tsunami', 'lautan', 'batuan', 'geologi', 'kitar air'],
    answerMs:
      'Bagaimana **Bumi** sentiasa berubah dari dalam:\n\n- **Plat Tektonik**: kerak Bumi terbahagi kepada kepingan besar yang bergerak perlahan. Pergeseran & pelanggaran plat menghasilkan **gempa bumi**, **gunung berapi** dan **tsunami**.\n- **Lingkaran Api Pasifik**: zon aktif tektonik mengelilingi Lautan Pasifik (termasuk Indonesia, Filipina & Jepun).\n- **Kitar Air**: penyejatan → kondensasi (awan) → kerpasan (hujan) → aliran permukaan kembali ke laut.',
    answerEn:
      'Earth’s crust moves as **tectonic plates** — collisions and friction cause **earthquakes**, **volcanoes**, and **tsunamis** (especially along the Pacific Ring of Fire).\n\nThe **water cycle** runs continuously: evaporation → condensation → precipitation → runoff.',
  },
  {
    id: 'chemical-reactions',
    topic: 'Ikatan Kimia & Tindak Balas Kimia',
    category: 'sains',
    keywords: ['ikatan kimia', 'ionik', 'kovalen', 'tindak balas', 'eksotermik', 'endotermik', 'oksidasi', 'pengaratan', 'chemical bond', 'reaction'],
    answerMs:
      'Jenis **ikatan & tindak balas kimia** utama:\n\n- **Ikatan Ionik**: pemindahan elektron antara logam & bukan logam (contoh: garam dapur $NaCl$).\n- **Ikatan Kovalen**: perkongsian elektron antara bukan logam (contoh: air $H_2O$, oksigen $O_2$).\n- **Eksotermik**: membebaskan haba ke sekeliling (contoh: pembakaran).\n- **Endotermik**: menyerap haba dari sekeliling (contoh: fotosintesis, pek sejuk).',
    answerEn:
      'Core **chemical bonds & reactions**:\n\n- **Ionic**: electron transfer (e.g. $NaCl$).\n- **Covalent**: electron sharing (e.g. $H_2O$).\n- **Exothermic** releases heat; **Endothermic** absorbs heat.',
  },
  {
    id: 'genetics-evolution',
    topic: 'Genetik, Pewarisan & Evolusi',
    category: 'sains',
    keywords: ['evolusi', 'evolution', 'gen', 'kromosom', 'mutasi', 'darwin', 'pemilihan semula jadi', 'pewarisan', 'mendel'],
    answerMs:
      'Ringkasan **genetik & pemilihan semula jadi**:\n\n- **Kromosom & Gen**: manusia biasanya mempunyai **46 kromosom** (23 pasang — separuh dari ibu, separuh dari bapa).\n- **Pewarisan Mendel**: ciri boleh bersifat **dominan** (tampak walaupun satu salinan) atau **resesif** (tampak jika dua salinan).\n- **Pemilihan Semula Jadi**: organisma dengan sifat lebih sesuai dengan persekitaran lebih mudah hidup dan mewariskan gen tersebut.',
    answerEn:
      'Humans typically have **46 chromosomes** (23 pairs). **Dominant** alleles mask **recessive** ones in Mendelian inheritance, and **natural selection** favors traits best adapted to the environment over generations.',
  },

  // ---------- MATEMATIK LANJUTAN ----------
  {
    id: 'math-calculus',
    topic: 'Kalkulus Asas: Had, Terbitan & Kamiran',
    category: 'matematik',
    keywords: ['kalkulus', 'calculus', 'terbitan', 'derivative', 'kamiran', 'integral', 'had', 'limit', 'differentiation', 'integration'],
    answerMs:
      'Tiga tiang utama **Kalkulus**:\n\n1. **Had (*Limit*)**: nilai yang dihampiri fungsi apabila input menghampiri satu titik.\n2. **Terbitan (*Derivative*)**: kadar perubahan / kecerunan tangen.\n   - Peraturan kuasa: $$\\frac{d}{dx}(x^n) = n x^{n-1}$$\n3. **Kamiran (*Integral*)**: luas di bawah lengkung / jumlah terkumpul.\n   - Peraturan kuasa: $$\\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + C \\quad (n \\neq -1)$$\n\nKegunaan: fizik (halaju & pecutan), ekonomi (untung maksimum) dan latihan rangkaian neural AI!',
    answerEn:
      'Three pillars of **Calculus**: **Limits** (approaching values), **Derivatives** (instantaneous rate of change: $\\frac{d}{dx}x^n = nx^{n-1}$), and **Integrals** (accumulated area: $\\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + C$).',
  },
  {
    id: 'math-trig-vectors',
    topic: 'Trigonometri & Vektor',
    category: 'matematik',
    keywords: ['trigonometri', 'trigonometry', 'sin', 'cos', 'tan', 'sudut', 'vektor', 'vector', 'sohcahtoa', 'hipotenus', 'hypotenuse'],
    answerMs:
      'Formula pantas **Trigonometri** (segi tiga bersudut tegak — **SOH CAH TOA**):\n\n- $\\sin\\theta = \\frac{\\text{Bertentangan}}{\\text{Hipotenus}}$\n- $\\cos\\theta = \\frac{\\text{Bersebelahan}}{\\text{Hipotenus}}$\n- $\\tan\\theta = \\frac{\\text{Bertentangan}}{\\text{Bersebelahan}}$\n- **Identiti Pythagoras**: $$\\sin^2\\theta + \\cos^2\\theta = 1$$\n- **Vektor** mempunyai kedua-dua **magnitud** (panjang) dan **arah** (contoh: daya, halaju).',
    answerEn:
      'Right-triangle **Trigonometry** (**SOH CAH TOA**): $\\sin\\theta = O/H$, $\\cos\\theta = A/H$, $\\tan\\theta = O/A$, and identity $\\sin^2\\theta + \\cos^2\\theta = 1$. **Vectors** carry both magnitude and direction.',
  },
  {
    id: 'math-matrices',
    topic: 'Matriks & Algebra Linear',
    category: 'matematik',
    keywords: ['matriks', 'matrix', 'algebra linear', 'linear algebra', 'determinan', 'eigenvalue', 'dot product', 'vektor'],
    answerMs:
      'Kenapa **Matriks & Algebra Linear** ialah tulang belakang AI & grafik 3D?\n\n- **Matriks** ialah jadual nombor yang mewakili transformasi (putaran, skala) atau berat model AI.\n- **Determinan 2×2** bagi $\\begin{pmatrix}a & b\\\\c & d\\end{pmatrix}$ ialah $$ad - bc$$\n- **Dot Product** dua vektor mengukur sejauh mana dua arah/makna itu serupa (asas carian semantik & perhatian *Transformer*!).',
    answerEn:
      '**Matrices & Linear Algebra** power 3D graphics and AI: a 2×2 matrix $\\begin{pmatrix}a & b\\\\c & d\\end{pmatrix}$ has determinant $ad - bc$, and **dot products** measure vector alignment/similarity.',
  },

  // ---------- MALAYSIA, BAHASA & GEOGRAFI ----------
  {
    id: 'malaysia-rukun-negara',
    topic: 'Rukun Negara & Sistem Kerajaan Malaysia',
    category: 'sejarah',
    keywords: ['rukun negara', 'parlimen', 'agong', 'dewan rakyat', 'dewan negara', 'perdana menteri', 'demokrasi', 'kerajaan malaysia'],
    answerMs:
      '5 Prinsip **Rukun Negara Malaysia**:\n\n1. Kepercayaan kepada Tuhan\n2. Kesetiaan kepada Raja dan Negara\n3. Keluhuran Perlembagaan\n4. Kedaulatan Undang-undang\n5. Kesopanan dan Kesusilaan\n\nSistem pemerintahan: **Demokrasi Berparlimen & Raja Berperlembagaan**, dengan pengasingan 3 kuasa — **Eksekutif** (Kabinet), **Perundangan** (Parlimen: Dewan Rakyat & Dewan Negara), dan **Kehakiman** (Mahkamah bebas).',
    answerEn:
      'Malaysia practices **Parliamentary Democracy with a Constitutional Monarchy**, separating **Executive**, **Legislative** (Dewan Rakyat & Dewan Negara), and **Judicial** powers, guided by the 5 principles of **Rukun Negara**.',
  },
  {
    id: 'malaysia-food-culture',
    topic: 'Makanan, Budaya & Pelancongan Malaysia',
    category: 'budaya',
    keywords: ['makanan malaysia', 'nasi lemak', 'rendang', 'satay', 'roti canai', 'char kuey teow', 'laksa', 'pelancongan', 'budaya malaysia', 'hari raya', 'deepavali', 'tahun baru cina'],
    answerMs:
      'Keunikan **budaya & kulinari Malaysia**:\n\n- **Hidangan Ikonik**: Nasi Lemak, Rendang, Roti Canai, Char Kuey Teow, Laksa, Satay, Hinava (Sabah) dan Mee Kolok (Sarawak).\n- **Perayaan Utama**: Hari Raya Aidilfitri, Tahun Baru Cina, Deepavali, Pesta Kaamatan (Sabah) dan Hari Gawai (Sarawak).\n- **Destinasi Popular**: Bandaraya Melaka, George Town (Penang), Taman Negara, Pulau Redang, Gunung Kinabalu dan Kuching.',
    answerEn:
      'Malaysia celebrates rich multicultural heritage across **Malay, Chinese, Indian, and Borneo indigenous** communities — famous dishes include Nasi Lemak, Char Kuey Teow, Laksa, Roti Canai, Mee Kolok, and Hinava.',
  },
  {
    id: 'malay-grammar-proverbs',
    topic: 'Tatabahasa, Penulisan & Peribahasa Melayu',
    category: 'bahasa',
    keywords: ['tatabahasa', 'peribahasa', 'simpul bahasa', 'simpulan bahasa', 'kata nama', 'imbuhan', 'bahasa melayu', 'bm', 'ejaan'],
    answerMs:
      'Panduan ringkas **Bahasa Melayu** yang tepat:\n\n- **Imbuhan `di-` vs kata sendi `di`**:\n  - Rapat untuk kata kerja pasif: *dibaca*, *ditulis*, *dimakan*\n  - Jarak untuk tempat/arah: *di rumah*, *di sekolah*, *di atas*\n- **Contoh Peribahasa Berguna**:\n  - *Bagai aur dengan tebing* — saling membantu.\n  - *Sediakan payung sebelum hujan* — bersiap sedia awal.\n  - *Ukur baju di badan sendiri* — berbelanja ikut kemampuan.\n  - *Di mana ada kemahuan, di situ ada jalan* — usaha gigih pasti menemui peluang.',
    answerEn:
      'Quick **Malay grammar** rule: attach **`di-`** to passive verbs (*dibaca*, *ditulis*), and separate **`di`** before locations (*di rumah*, *di sekolah*). Classic proverb: *Sediakan payung sebelum hujan* (prepare early before trouble arrives).',
  },
  {
    id: 'english-grammar',
    topic: 'Bahasa Inggeris: Tenses, Grammar & Tip Fasih',
    category: 'bahasa',
    keywords: ['bahasa inggeris', 'english', 'grammar', 'tenses', 'past tense', 'present tense', 'vocabulary', 'speaking', 'bi', 'muet'],
    answerMs:
      '3 **tenses** Bahasa Inggeris paling kerap digunakan:\n\n- **Simple Present** (fakta/rutin): *"She **codes** every morning."*\n- **Simple Past** (peristiwa sudah tamat): *"We **built** the app yesterday."*\n- **Present Continuous** (sedang berlaku sekarang): *"I **am learning** English."*\n\nTip pantas fasih: **membaca kuat 10 minit sehari**, hafal *frasa lengkap* (bukan satu perkataan sahaja), dan latih bercakap terus dalam **IMRAN Live Voice**!',
    answerEn:
      'Core **English tenses**:\n\n- **Simple Present** (habits/facts): *"She codes every morning."*\n- **Simple Past** (finished): *"We built it yesterday."*\n- **Present Continuous** (now): *"I am learning."*\n\nLearn whole phrases in context and practice speaking daily.',
  },
  {
    id: 'world-geography',
    topic: 'Geografi Asia Tenggara & Dunia',
    category: 'geografi',
    keywords: ['geografi', 'geography', 'benua', 'lautan', 'asean', 'asia tenggara', 'ibu negara', 'sungai', 'gunung', 'everest'],
    answerMs:
      'Fakta pantas **geografi dunia & ASEAN**:\n\n- **7 Benua**: Asia (terbesar), Afrika, Amerika Utara, Amerika Selatan, Antartika, Eropah & Oceania/Australia.\n- **5 Lautan**: Pasifik (terbesar), Atlantik, Hindi, Selatan & Artik.\n- **Ibu Negara Jiran ASEAN**: Singapura (Singapura), Indonesia (Jakarta), Thailand (Bangkok), Brunei (Bandar Seri Begawan), Filipina (Manila), Vietnam (Hanoi).\n- **Puncak Tertinggi**: Gunung Everest (8,849 m, Himalaya).',
    answerEn:
      'Quick **world geography**: 7 continents (Asia largest), 5 oceans (Pacific largest), highest peak Mt. Everest (8,849 m). Key ASEAN capitals include Kuala Lumpur, Singapore, Jakarta, Bangkok, Manila, and Hanoi.',
  },

  // ---------- KERJAYA, PEMASARAN & KEMAHIRAN HIDUP ----------
  {
    id: 'career-resume-interview',
    topic: 'Resume, CV & Persediaan Temuduga Kerja',
    category: 'kerjaya',
    keywords: ['temuduga', 'interview', 'resume', 'cv', 'kerja', 'kerjaya', 'career', 'job', 'gaji', 'star method', 'mohon kerja'],
    answerMs:
      'Strategi lulus **temuduga & resume** yang kuat:\n\n- **Resume (1–2 muka surat)**: letak pencapaian berangka (*"Berjaya tingkatkan jualan 25%"*, bukan sekadar senarai tugas).\n- **Kaedah STAR** semasa menjawab soalan tingkah laku:\n  - **S**ituation (situasi) → **T**ask (tugasan) → **A**ction (tindakan awak) → **R**esult (hasil boleh ukur).\n- Sediakan 2 soalan bijak untuk penemuduga (contoh: budaya pasukan & sasaran 90 hari pertama).',
    answerEn:
      'Stand out in **resumes & interviews**: lead with quantified achievements (not bare duties) and structure behavioral answers with **STAR** (*Situation, Task, Action, Result*). Always prepare thoughtful questions for the interviewer.',
  },
  {
    id: 'digital-marketing-seo',
    topic: 'Pemasaran Digital, Kandungan & SEO',
    category: 'kewangan',
    keywords: ['pemasaran', 'marketing', 'seo', 'iklan', 'sosial media', 'tiktok', 'instagram', 'jenama', 'branding', 'copywriting', 'jualan'],
    answerMs:
      'Asas **pemasaran digital & SEO** untuk produk berkembang:\n\n- **SEO (Search Engine Optimization)**: tajuk jelas, struktur heading kemas, isi yang benar-benar menjawab niat pencari & laman yang laju di telefon.\n- **Formula Copywriting `AIDA`**: **A**ttention (tajuk tarik perhatian) → **I**nterest (masalah & fakta) → **D**esire (manfaat nyata) → **A**ction (seruan tindakan jelas).\n- Ukur kejayaan guna data sebenar (kadar klik, penukaran, dan kos setiap pelanggan) — bukan sekadar jumlah *likes*.',
    answerEn:
      'Core **digital marketing & SEO**: match genuine search intent with fast mobile pages and clear headings, write persuasive copy using **AIDA** (*Attention, Interest, Desire, Action*), and track conversion metrics instead of vanity likes.',
  },
  {
    id: 'habits-time-management',
    topic: 'Pengurusan Masa, Tabiat & Disiplin Diri',
    category: 'produktiviti',
    keywords: ['pengurusan masa', 'time management', 'tabiat', 'habit', 'disiplin', 'rutin', 'matlamat', 'produktiviti', 'atomic habits', 'eisenhower'],
    answerMs:
      '3 sistem mudah untuk **produktiviti & tabiat kekal**:\n\n1. **Matriks Eisenhower**: utamakan kerja *Penting & Mendesak*, jadualkan kerja *Penting tetapi Tidak Mendesak* (paling beri kesan jangka panjang!).\n2. **Peraturan 2 Minit**: mulakan tabiat besar dengan versi 2 minit dahulu (contoh: baca 1 muka surat, bukan 1 bab).\n3. **Blok Fokus (Time-Blocking)**: letak 1 tugas utama paling berat pada waktu tenaga puncak awak setiap hari.',
    answerEn:
      'Three durable **productivity habits**: prioritize with the **Eisenhower Matrix**, shrink new habits with the **2-Minute Rule**, and protect one daily **deep-work time block** at your peak energy hour.',
  },
  {
    id: 'first-aid-safety',
    topic: 'Pertolongan Cemas Asas & Keselamatan',
    category: 'kesihatan',
    keywords: ['pertolongan cemas', 'first aid', 'cpr', 'melecur', 'luka', 'tercekik', 'kecemasan', '999', 'pengsan'],
    answerMs:
      'Langkah asas **pertolongan cemas** (*hubungi **999** di Malaysia untuk kecemasan serius*):\n\n- **Luka berdarah**: tekan dengan kain bersih secara berterusan sehingga darah berhenti; jangan cabut kain pertama yang sudah menyerap darah, tambah lapisan baharu di atasnya.\n- **Melecur ringan**: alirkan air paip sejuk (bukan ais!) selama 15–20 minit; jangan sapu ubat gigi atau mentega.\n- **Tidak sedar & tidak bernafas**: hubungi **999** segera dan mulakan **CPR** (tekanan dada 100–120 kali/minit) jika terlatih.\n\n*Nota: ini panduan pendidikan asas — sentiasa ikut arahan petugas kecemasan bertauliah.*',
    answerEn:
      'Basic **first aid** (*call **999** in Malaysia for emergencies*): apply firm direct pressure with clean cloth for bleeding, cool minor burns under running water (never ice/butter/toothpaste) for 15–20 minutes, and call emergency services immediately for unconscious/unresponsive victims. *Educational summary only.*',
  },

  // ---------- PANDUAN INDUK MATA PELAJARAN (GURU PROFESIONAL) ----------
  {
    id: 'master-sains',
    topic: 'Sains: Panduan Lengkap & Kaedah Saintifik',
    category: 'sains',
    keywords: ['sains', 'science', 'kaedah saintifik', 'hipotesis', 'eksperimen', 'pemboleh ubah', 'belajar sains', 'ajar sains'],
    answerMs:
      '### Panduan Induk **Sains** (Dari Asas ke Faham Betul)\n\nSains ialah cara menyiasat alam menggunakan **bukti**, bukan tekaan. Bayangkan awak seorang detektif alam semula jadi:\n\n1. **Pemerhatian** — nampak fenomena (contoh: pokok di tepi tingkap tumbuh lebih tinggi).\n2. **Hipotesis** — buat tekaan bijak yang boleh diuji (*"Cahaya matahari mempercepatkan pertumbuhan pokok"*).\n3. **Eksperimen & Pemboleh Ubah**:\n   - *Dimanipulasi* (diubah): jumlah cahaya.\n   - *Bergerak balas* (diukur): tinggi pokok.\n   - *Dimalarkan* (ditetapkan sama): air, jenis tanah & pasu.\n4. **Analisis Data & Kesimpulan** — semak adakah bukti menyokong hipotesis.\n\n**3 Cabang Teras Sains**: **Fizik** (daya, tenaga, elektrik) · **Kimia** (atom, bahan, tindak balas) · **Biologi** (hidupan, sel, ekosistem).\n\n**Soalan uji pantas**: Jika awak uji kesan baja ke atas tanaman, apakah pemboleh ubah yang *dimalarkan*?\n*Jawapan ringkas: air, cahaya, dan jenis pokok mestilah sama.*\n\nNak selami topik khusus seperti **Hukum Newton**, **pH asid/alkali**, **fotosintesis**, atau **kuiz sains interaktif**?',
    answerEn:
      '### Complete **Science** Guide\n\nScience investigates nature using **testable evidence**:\n1. **Observation** → 2. **Hypothesis** → 3. **Controlled Experiment** (independent, dependent, and constant variables) → 4. **Data & Conclusion**.\n\nCore branches: **Physics** (forces & energy), **Chemistry** (matter & reactions), and **Biology** (life & ecosystems). Ask for any specific law, formula, or interactive quiz!',
  },
  {
    id: 'master-matematik',
    topic: 'Matematik: Panduan Lengkap Asas hingga Lanjutan',
    category: 'matematik',
    keywords: ['matematik', 'math', 'mathematics', 'aritmetik', 'nombor', 'pecahan', 'nisbah', 'belajar matematik', 'ajar matematik'],
    answerMs:
      '### Panduan Induk **Matematik** (Fahami Logik, Bukan Hafal Buta)\n\nMatematik ialah bahasa tepat untuk menyelesaikan masalah menggunakan corak & angka.\n\n| Tahap | Konsep Utama | Contoh Harian |\n| --- | --- | --- |\n| Asas | Operasi (`+ − × ÷`), pecahan, peratus, nisbah | Kira diskaun 30% atau bahagi bil |\n| Pertengahan | Algebra (`2x + 4 = 10`), kuadratik, geometri | Cari nilai tidak diketahui & luas ruang |\n| Analisis | Statistik (min, median, σ), kebarangkalian | Baca trend markah & risiko |\n| Lanjutan | Trigonometri, vektor, matriks, kalkulus | Kejuruteraan, fizik & kecerdasan buatan |\n\n**Contoh diselesaikan langkah demi langkah** (*Selesaikan `3x - 5 = 10`*):\n1. Tambah 5 pada kedua-dua belah → `3x = 15`\n2. Bahagi kedua-dua belah dengan 3 → **`x = 5`**\n3. Semak balik: `3(5) - 5 = 10` ✅\n\nTaip sahaja sebarang persamaan, **faedah kompaun**, **luas bulatan**, **purata data**, atau **tukar binari** — saya akan kira langkah demi langkah!',
    answerEn:
      '### Complete **Mathematics** Guide\n\nFrom **arithmetic & ratios** → **algebra & geometry** → **statistics & probability** → **trigonometry, matrices & calculus**.\n\nWorked example (`3x - 5 = 10`): add 5 → `3x = 15` → divide by 3 → **`x = 5`**. Check: `3(5) - 5 = 10` ✅. Type any equation, compound interest, area, stats, or base conversion anytime!',
  },
  {
    id: 'master-biologi',
    topic: 'Biologi: Panduan Lengkap Hidupan & Ekosistem',
    category: 'sains',
    keywords: ['biologi', 'biology', 'hidupan', 'organisma', 'ekosistem', 'rantai makanan', 'bakteria', 'virus', 'belajar biologi', 'ajar biologi'],
    answerMs:
      '### Panduan Induk **Biologi** (Ilmu Tentang Kehidupan)\n\nBayangkan tubuh makhluk hidup seperti sebuah **bandar pintar**:\n\n- **Sel** = unit bangunan asas (nukleus = pejabat datuk bandar penyimpan **DNA**, mitokondria = stesen jana kuasa).\n- **Tisu → Organ → Sistem** = gabungan sel membentuk jantung, paru-paru, otak & daun.\n- **Aliran Tenaga Ekosistem**: Pengeluar (*tumbuhan berfotosintesis*) → Pengguna primer (*herbivor*) → Pengguna sekunder (*karnivor*) → Pengurai (*bakteria & kulat*).\n- **Homeostasis**: kebolehan badan mengekalkan keseimbangan dalaman (cth: suhu badan sekitar `37°C` & paras gula darah stabil).\n\n**Beza penting — Bakteria vs Virus**: Bakteria ialah organisma hidup bersel satu (sesetengahnya baik untuk usus; dirawat dengan *antibiotik*), manakala virus bukan sel hidup lengkap dan memerlukan sel perumah untuk membiak (*antibiotik tidak membunuh virus!*).\n\n**Uji kefahaman**: Organel manakah yang menghasilkan tenaga ATP dalam sel? *Jawapan: Mitokondria.*',
    answerEn:
      '### Complete **Biology** Guide\n\nHierarchy of life: **Cell → Tissue → Organ → System → Organism → Ecosystem**.\n\nKey ideas: **Mitochondria** power cells (ATP), **DNA** stores genetic instructions, **Photosynthesis** converts sunlight into glucose, **Homeostasis** stabilizes internal balance, and **Antibiotics** work on bacteria — not viruses.',
  },
  {
    id: 'master-fizik',
    topic: 'Fizik: Panduan Lengkap Daya, Tenaga & Gelombang',
    category: 'sains',
    keywords: ['fizik', 'physics', 'kuantum', 'relativiti', 'geseran', 'tekanan', 'belajar fizik', 'ajar fizik'],
    answerMs:
      '### Panduan Induk **Fizik** (Cara Alam Semesta Berfungsi)\n\nFizik menjelaskan *kenapa* benda jatuh, *macam mana* elektrik menyalakan lampu, dan *bagaimana* bunyi serta cahaya bergerak.\n\n| Bidang | Hukum / Rumus Utama | Analogi Mudah |\n| --- | --- | --- |\n| Mekanik | $F = ma$ · $v = d/t$ | Makin berat troli, makin kuat daya diperlukan |\n| Tenaga | $E_k = \\frac{1}{2}mv^2$ · $E_p = mgh$ | Tenaga tak hilang, hanya bertukar bentuk |\n| Elektrik | $V = IR$ · $P = VI$ | Voltan = tekanan air · Arus = aliran · Rintangan = paip sempit |\n| Gelombang | $v = f\\lambda$ | Bunyi perlukan udara; cahaya boleh merentas vakum angkasa |\n\n**Contoh kiraan pantas**: Sebuah objek berjisim `4 kg` dipecut `3 m/s²`. Berapa daya bersih?\n`F = m × a = 4 × 3 =` **`12 N`**.\n\nTanya saya topik khusus seperti **Hukum Newton**, **Hukum Ohm**, **termodinamik**, atau **laju 120km 2 jam**!',
    answerEn:
      '### Complete **Physics** Guide\n\nCore pillars: **Mechanics** ($F = ma$), **Energy** (conserved across kinetic & potential forms), **Electricity** ($V = IR, P = VI$), and **Waves** ($v = f\\lambda$). Ask about Newton’s Laws, Ohm’s Law, heat transfer, or speed problems!',
  },
  {
    id: 'master-kimia',
    topic: 'Kimia: Panduan Lengkap Jirim & Tindak Balas',
    category: 'sains',
    keywords: ['kimia', 'chemistry', 'jirim', 'unsur', 'sebatian', 'campuran', 'pepejal', 'cecair', 'gas', 'belajar kimia', 'ajar kimia'],
    answerMs:
      '### Panduan Induk **Kimia** (Ilmu Tentang Jirim & Perubahannya)\n\nSemua benda di sekeliling kita terbina daripada **zarah halus**. Bezakan 3 kategori ini:\n\n- **Unsur**: satu jenis atom sahaja (cth: Emas `Au`, Oksigen `O`, Karbon `C`).\n- **Sebatian**: dua atau lebih unsur terikat secara kimia dengan nisbah tetap (cth: Air `H₂O`, Garam `NaCl`).\n- **Campuran**: bahan bercampur secara fizikal dan masih boleh diasingkan (cth: air laut, udara, salad).\n\n**3 Keadaan Jirim**:\n- *Pepejal* — zarah tersusun rapat & bentuk tetap.\n- *Cecair* — zarah boleh menggelongsor & ikut bentuk bekas.\n- *Gas* — zarah bergerak bebas pantas memenuhi ruang.\n\n**Skala pH**: `< 7` Asid · `= 7` Neutral · `> 7` Alkali. Nak teroka lebih dalam tentang **ikatan ionik/kovalen** atau **tindak balas eksotermik**?',
    answerEn:
      '### Complete **Chemistry** Guide\n\nMatter organizes into **Elements** (single atom type like `O`, `Au`), **Compounds** (chemically bonded like `H₂O`), and **Mixtures** (physically combined like air). States: **solid, liquid, gas**; pH `< 7` acid, `= 7` neutral, `> 7` base.',
  },
  {
    id: 'master-bahasa',
    topic: 'Bahasa & Komunikasi: Melayu, Inggeris & Penulisan',
    category: 'bahasa',
    keywords: ['bahasa', 'language', 'komunikasi', 'menulis', 'membaca', 'mendengar', 'bercakap', 'belajar bahasa', 'ajar bahasa'],
    answerMs:
      '### Panduan Induk **Penguasaan Bahasa** (Melayu & Inggeris)\n\nUntuk mahir mana-mana bahasa dengan cepat, kuasai **4 kemahiran serentak**:\n\n1. **Mendengar (*Input*)** — biasakan telinga dengan sebutan & intonasi semula jadi setiap hari.\n2. **Membaca (*Kosa kata dalam konteks*)** — catat *frasa lengkap*, bukan perkataan tunggal terasing.\n3. **Menulis (*Struktur fikiran*)** — guna formula **`Idea Utama → Huraian → Contoh → Kesimpulan`** supaya ayat tajam & mudah difahami.\n4. **Bertutur (*Output*)** — latih bercakap 10 minit sehari (awak boleh guna **IMRAN Live Voice** terus!).\n\n**Tip Emas dwibahasa**:\n- *Bahasa Melayu*: bezakan imbuhan rapat **`di-`** (*ditulis*, kata kerja pasif) dan kata sendi jarak **`di`** (*di sekolah*, tempat).\n- *Bahasa Inggeris*: kuasai 3 masa teras dulu — **Present** (*I learn*), **Past** (*I learned*), dan **Continuous** (*I am learning*).\n\nNak saya bantu **semak ayat**, **latih peribahasa**, **draf surat rasmi**, atau **bina pelan belajar Bahasa Inggeris 4 minggu**?',
    answerEn:
      '### Complete **Language Mastery** Guide\n\nBuild all four pillars together: **Listening**, **Reading in context**, **Structured Writing** (*Point → Explain → Example → Conclude*), and **Daily Speaking** (try **IMRAN Live Voice**!). Ask anytime for Malay grammar, English tenses, or formal email drafting.',
  },
  ...EXTENDED_CURRICULUM,
];

// Bilingual synonym expansion so queries hit relevant knowledge across phrasing styles
export const SYNONYM_MAP: Record<string, string[]> = {
  ai: ['kecerdasan', 'buatan', 'artificial', 'intelligence', 'model', 'llm'],
  kod: ['code', 'coding', 'pengaturcaraan', 'programming', 'script'],
  coding: ['kod', 'pengaturcaraan', 'programming'],
  kira: ['matematik', 'math', 'calculate', 'formula', 'persamaan'],
  matematik: ['math', 'kira', 'formula', 'algebra', 'statistik'],
  duit: ['wang', 'kewangan', 'finance', 'simpanan', 'bajet'],
  wang: ['duit', 'kewangan', 'finance', 'simpanan'],
  belajar: ['study'],
  study: ['belajar'],
  tulis: ['write', 'surat', 'emel', 'email', 'karangan', 'esei'],
  emel: ['email', 'surat'],
  sejarah: ['history', 'tamadun', 'merdeka'],
  history: ['sejarah', 'tamadun'],
  sihat: ['kesihatan', 'health', 'tidur', 'sleep', 'senaman'],
  kesihatan: ['sihat', 'health', 'tidur', 'stres'],
  hack: ['keselamatan', 'cybersecurity', 'security', 'phishing'],
  selamat: ['keselamatan', 'security', 'safety'],
  latih: ['training', 'dataset', 'pandai', 'model'],
  pandai: ['latih', 'training', 'bijak', 'cerdas', 'model'],
  bisnes: ['perniagaan', 'business', 'untung', 'modal'],
  web: ['website', 'html', 'css', 'react', 'javascript'],
  bintang: ['planet', 'angkasa', 'matahari', 'space'],
  lawak: ['jenaka', 'joke', 'funny', 'kelakar'],
  api: ['rest', 'endpoint', 'http', 'json'],
  bug: ['debug', 'ralat', 'error', 'testing'],
  ralat: ['bug', 'debug', 'error'],
  iklim: ['climate', 'global', 'solar', 'karbon'],
  haba: ['termodinamik', 'heat', 'suhu'],
  jantung: ['organ', 'anatomi', 'darah'],
  otak: ['organ', 'anatomi', 'saraf'],
  kerja: ['kerjaya', 'temuduga', 'interview', 'resume', 'cv'],
  iklan: ['pemasaran', 'marketing', 'seo', 'copywriting'],
  rutin: ['tabiat', 'habit', 'disiplin', 'masa'],
  cemas: ['pertolongan', 'first', 'cpr', '999'],
  terbitan: ['kalkulus', 'derivative', 'calculus'],
  kamiran: ['kalkulus', 'integral', 'calculus'],
  matriks: ['matrix', 'determinan', 'linear'],
  inggeris: ['english', 'grammar', 'tenses'],
  peribahasa: ['tatabahasa', 'bm', 'melayu'],
  rukun: ['parlimen', 'agong', 'demokrasi'],
  gempa: ['tektonik', 'volcano', 'tsunami'],
  makan: ['makanan', 'nasi', 'rendang', 'satay'],
};
