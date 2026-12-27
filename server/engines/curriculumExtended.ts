import type { KnowledgeEntry } from './knowledgeCorpus';

export const EXTENDED_CURRICULUM: KnowledgeEntry[] = [
  // ---------- TEKNOLOGI, CS & PENGATURCARAAN ----------
  {
    id: 'teknologi-asas',
    topic: 'Teknologi Moden & Evolusi Digital',
    category: 'teknologi',
    keywords: ['teknologi', 'technology', 'digital', 'inovasi teknologi', 'revolusi industri', 'iot', '5g', 'ajar teknologi'],
    answerMs:
      '### Panduan **Teknologi Moden & Evolusi Digital**\n\nTeknologi ialah penggunaan ilmu sains dan kejuruteraan untuk menyelesaikan masalah manusia secara lebih pantas, selamat dan berskala besar.\n\n- **4 Tonggak Utama**: Pengkomputeran (*CPU/GPU/awan*), Kesambungan (*5G, gentian optik, satelit*), Automasi (*robotik & IoT*), dan Kecerdasan Data (*AI & analitik*).\n- **Kesan Harian**: telefon pintar menggabungkan kamera, GPS, perbankan dan perpustakaan dunia dalam satu peranti.\n- **Prinsip Bijak**: nilai teknologi berdasarkan *manfaat sebenar*, *keselamatan privasi*, dan *ketahanan jangka panjang* — bukan ikut trend semata-mata.\n\n**Uji kefahaman**: Apakah peranan utama sensor IoT? *Mengumpul data dunia fizikal (suhu, cahaya, gerakan) untuk dihantar ke sistem komputer.*',
    answerEn:
      '### **Modern Technology & Digital Evolution**\n\nFour pillars drive modern tech: **Compute** (CPUs/GPUs/cloud), **Connectivity** (5G/fiber/satellites), **Automation** (robotics & IoT), and **Data Intelligence** (analytics & AI). Always evaluate technology by real usefulness, privacy, and sustainability.',
  },
  {
    id: 'pengaturcaraan-asas',
    topic: 'Pengaturcaraan: Konsep Asas hingga Seni Bina',
    category: 'teknologi',
    keywords: ['pengaturcaraan', 'programming', 'coding', 'kod', 'atur cara', 'bahasa pengaturcaraan', 'compiler', 'interpreter', 'ajar pengaturcaraan'],
    answerMs:
      '### Panduan **Pengaturcaraan (Programming)**\n\nPengaturcaraan ialah seni memberi arahan tepat langkah demi langkah kepada komputer.\n\n1. **Pemboleh ubah & Jenis Data**: simpan maklumat (`string`, `number`, `boolean`, `array`, `object`).\n2. **Kawalan Aliran**: buat keputusan (`if / else`) dan ulangan (`for / while`).\n3. **Fungsi & Modulariti**: pecahkan kod besar kepada fungsi kecil yang mudah diuji.\n4. **Struktur Data & Algoritma**: pilih cara paling cekap untuk menyusun dan mencari data.\n5. **Seni Bina & Ujian**: asingkan antara muka (UI), logik perniagaan dan pangkalan data.\n\n**Analogi**: kod seperti *resepi masakan* — bahan = data, langkah = algoritma, tukang masak = CPU.\n\n**Latihan pantas**: Nak mula dengan **Python**, **JavaScript**, atau **struktur data**?',
    answerEn:
      '### **Programming Foundations**\n\nCore building blocks: **variables & types**, **conditionals & loops**, **functions & modularity**, **data structures & algorithms**, and **clean architecture with tests**. Think of code as a recipe: ingredients are data, steps are algorithms, and the CPU is the chef.',
  },
  {
    id: 'sains-komputer',
    topic: 'Sains Komputer & Asas Pengkomputeran',
    category: 'teknologi',
    keywords: ['sains komputer', 'computer science', 'komputasi', 'binari', 'sistem operasi', 'operating system', 'cpu', 'turing', 'ajar sains komputer'],
    answerMs:
      '### Panduan **Sains Komputer (Computer Science)**\n\nSains komputer mengkaji *bagaimana* maklumat diwakili, diproses dan dihantar oleh mesin.\n\n| Lapisan | Fungsi Utama |\n| --- | --- |\n| Perwakilan Data | Semua teks, imej & bunyi dikod sebagai **bit (`0` dan `1`)** |\n| Perkakasan | CPU laksana arahan, RAM simpan data sementara, SSD simpan kekal |\n| Sistem Operasi (OS) | Urus memori, proses, fail & pemacu peranti (Linux, Windows, macOS) |\n| Algoritma & Kompleksiti | Ukur kelajuan & kecekapan masa (`Big-O`) |\n| Rangkaian & Keselamatan | Protokol HTTP/TCP-IP, penyulitan & perlindungan data |\n\n**Uji kefahaman**: Kenapa komputer guna sistem **binari (`0/1`)**? *Kerana litar transistor sangat stabil membezakan dua voltan: hidup (`1`) dan mati (`0`).*',
    answerEn:
      '### **Computer Science Overview**\n\nFive layers connect hardware to apps: **binary data (`0/1`)**, **hardware** (CPU/RAM/SSD), **operating systems** (scheduling, memory, files), **algorithms & complexity (`Big-O`)**, and **networking & security**.',
  },

  // ---------- KECERDASAN BUATAN (AI) & DATA ----------
  {
    id: 'pembelajaran-mesin',
    topic: 'Pembelajaran Mesin (Machine Learning)',
    category: 'ai',
    keywords: ['pembelajaran mesin', 'machine learning', 'supervised', 'unsupervised', 'reinforcement', 'regresi', 'klasifikasi', 'ajar pembelajaran mesin'],
    answerMs:
      '### Panduan **Pembelajaran Mesin (Machine Learning)**\n\nBerbanding menulis peraturan `if-else` satu persatu, ML membenarkan komputer **belajar pola daripada contoh data**.\n\n- **Supervised Learning**: belajar daripada data berlabel (cth: ramal harga rumah, kesan e-mel spam).\n- **Unsupervised Learning**: cari corak tersembunyi tanpa label (cth: kumpulkan segmen pelanggan).\n- **Reinforcement Learning**: belajar melalui ganjaran & penalti (cth: ejen permainan & kawalan robot).\n\n**Aliran Kerja ML**: Kumpul data → Bersihkan → Bahagi *train/test* → Latih model → Nilai ralat (*overfitting vs underfitting*) → Guna pakai.\n\n**Uji kefahaman**: Apakah itu *overfitting*? *Apabila model menghafal data latihan terlalu ketat hingga gagal pada data baharu.*',
    answerEn:
      '### **Machine Learning (ML)**\n\nThree main paradigms: **Supervised** (labeled prediction), **Unsupervised** (clustering/patterns without labels), and **Reinforcement Learning** (reward-driven decisions). Always separate train/test data to catch overfitting.',
  },
  {
    id: 'pembelajaran-mendalam',
    topic: 'Pembelajaran Mendalam (Deep Learning)',
    category: 'ai',
    keywords: ['pembelajaran mendalam', 'deep learning', 'cnn', 'rnn', 'transformer', 'backpropagation', 'ajar pembelajaran mendalam'],
    answerMs:
      '### Panduan **Pembelajaran Mendalam (Deep Learning)**\n\nDeep Learning ialah sub-bidang ML yang menyusun **banyak lapisan rangkaian neural** supaya komputer boleh mempelajari ciri rumit secara automatik.\n\n- **CNN (Convolutional Neural Network)**: pakar memproses imej (mengesan tepi → bentuk → objek).\n- **RNN / LSTM**: memproses jujukan masa dan audio.\n- **Transformer**: seni bina teras moden menggunakan mekanisme **Self-Attention** untuk memahami hubungan konteks panjang dalam teks, kod dan imej.\n\n**Kenapa perlukan GPU?** Kerana latihan deep learning melibatkan jutaan pendaraban matriks selari yang jauh lebih pantas pada GPU berbanding CPU biasa.',
    answerEn:
      '### **Deep Learning**\n\nDeep Learning stacks many neural layers to extract hierarchical features automatically: **CNNs** for spatial vision, **RNNs/LSTMs** for sequences, and **Transformers** (via self-attention) for modern language and multimodal reasoning.',
  },
  {
    id: 'rangkaian-neural',
    topic: 'Rangkaian Neural Tiruan (Neural Networks)',
    category: 'ai',
    keywords: ['rangkaian neural', 'neural network', 'neuron tiruan', 'perceptron', 'lapisan tersembunyi', 'hidden layer', 'activation', 'gradient descent', 'ajar rangkaian neural'],
    answerMs:
      '### Panduan **Rangkaian Neural Tiruan (Neural Networks)**\n\nDiinspirasikan secara longgar daripada neuron otak manusia:\n\n1. **Lapisan Input**: menerima angka (piksel imej, nilai ciri, atau vektor kata).\n2. **Lapisan Tersembunyi (*Hidden Layers*)**: darab input dengan **berat (*weight*)**, tambah **bias**, lalu lalukan ke **fungsi pengaktifan** (*ReLU, Sigmoid*).\n3. **Lapisan Output**: hasilkan ramalan atau kebarangkalian kelas.\n4. **Belajar (*Backpropagation + Gradient Descent*)**: ukur kesilapan (*loss*), kemudian laraskan semua berat sedikit demi sedikit supaya ralat makin kecil.\n\n**Analogi**: seperti pasukan penilai yang melaraskan skor kepercayaan masing-masing selepas setiap kali jawapan disemak.',
    answerEn:
      '### **Artificial Neural Networks**\n\nData flows through **input → hidden layers (weighted sum + bias + activation like ReLU) → output**. During training, **loss** measures error and **backpropagation + gradient descent** nudge weights to reduce mistakes.',
  },
  {
    id: 'pemprosesan-bahasa',
    topic: 'Pemprosesan Bahasa Semula Jadi (NLP)',
    category: 'ai',
    keywords: ['pemprosesan bahasa semula jadi', 'nlp', 'natural language processing', 'tokenisasi', 'stemming', 'embedding', 'sentimen'],
    answerMs:
      '### Panduan **Pemprosesan Bahasa Semula Jadi (NLP)**\n\nNLP membolehkan komputer membaca, memahami dan menghasilkan bahasa manusia seperti Bahasa Melayu dan Inggeris.\n\n- **Tokenisasi**: pecahkan ayat kepada perkataan atau sub-perkataan.\n- **Normalisasi & Stemming**: contohnya `berlari → lari`, `terangkan → terang`.\n- **Representasi Vektor**: tukar teks ke nombor (TF-IDF/BM25 untuk carian tepat; *embeddings* padat untuk makna semantik).\n- **Tugasan Utama**: analisis sentimen, ringkasan teks, terjemahan, soal-jawab & pengekstrakan entiti (nama, tarikh, lokasi).',
    answerEn:
      '### **Natural Language Processing (NLP)**\n\nCore pipeline: **tokenization → normalization/stemming → numeric representations (BM25/TF-IDF or dense embeddings) → tasks** such as classification, summarization, NER, translation, and Q&A.',
  },
  {
    id: 'model-bahasa-besar',
    topic: 'Model Bahasa Besar (LLM & Transformer)',
    category: 'ai',
    keywords: ['model bahasa besar', 'large language model', 'llm', 'attention', 'token', 'temperature', 'halusinasi ai', 'hallucination'],
    answerMs:
      '### Panduan **Model Bahasa Besar (LLM)**\n\nLLM ialah model Transformer berbilion parameter yang dilatih pada teks sangat besar untuk **meramal token seterusnya** berdasarkan konteks sebelumnya.\n\n- **Self-Attention**: menimbang perkataan mana dalam ayat yang paling berkait rapat.\n- **Tetingkap Konteks (*Context Window*)**: had jumlah token yang boleh diingati model dalam satu perbualan.\n- **Penjanaan (*Temperature/Top-p*)**: rendah = jawapan lebih konsisten & faktual; tinggi = lebih kreatif.\n- **Had Utama**: *halusinasi* (yakin tetapi tersilap) — sebab itu semakan fakta, kalkulator simbolik dan carian sumber sah sangat penting!\n\n*Nota jujur*: IMRAN AI yang sedang berjalan di pelayan CPU ini ialah enjin statistik & simbolik ringan, bukan LLM berbilion parameter.',
    answerEn:
      '### **Large Language Models (LLMs)**\n\nLLMs are multi-billion-parameter Transformers trained for next-token prediction using **self-attention**. Key concepts: **context window**, **sampling temperature**, and mitigating **hallucinations** through grounding, retrieval, and symbolic verification.',
  },
  {
    id: 'penaakulan-logik',
    topic: 'Penaakulan Logik & Silogisme',
    category: 'pemikiran',
    keywords: ['penaakulan logik', 'logical reasoning', 'logik', 'silogisme', 'deduksi', 'induksi', 'abduksi', 'falasi'],
    answerMs:
      '### Panduan **Penaakulan Logik**\n\nTiga jenis penaakulan teras:\n\n1. **Deduksi (Pasti benar jika premis benar)**: Semua mamalia bernafas dengan paru-paru. Ikan paus ialah mamalia. → *Ikan paus bernafas dengan paru-paru.*\n2. **Induksi (Corak berkebarangkalian)**: 500 ujian menunjukkan bahan X stabil pada 50°C → *besar kemungkinan ia stabil pada 50°C.*\n3. **Abduksi (Penjelasan paling munasabah)**: Lantai basah dan tingkap terbuka selepas hujan → *kemungkinan besar hujan masuk melalui tingkap.*\n\n**Elak 3 Falasi Lazim**: *Ad Hominem* (serang orang, bukan hujah), *Strawman* (herotkan hujah lawan), dan *Post Hoc* (anggap berlaku serentak = sebab-akibat).',
    answerEn:
      '### **Logical Reasoning**\n\nThree core modes: **Deduction** (guaranteed from true premises), **Induction** (generalizing patterns), and **Abduction** (best explanation for evidence). Watch out for common fallacies like *ad hominem*, *strawman*, and *false cause*.',
  },
  {
    id: 'penyelesaian-masalah',
    topic: 'Penyelesaian Masalah Sistematik',
    category: 'pemikiran',
    keywords: ['penyelesaian masalah', 'problem solving', 'root cause', '5 whys', 'strategi selesaikan masalah'],
    answerMs:
      '### Panduan **Penyelesaian Masalah Sistematik**\n\nGunakan kitaran **5 Langkah IDEAL**:\n\n1. **Kenal pasti masalah sebenar** — pisahkan simptom daripada punca.\n2. **Tanya "5 Whys"** — gali punca akar (*root cause*).\n3. **Jana sekurang-kurangnya 3 pilihan** — elak terus terpaku pada idea pertama.\n4. **Pilih & uji kecil** — bandingkan kos, masa, impak & risiko.\n5. **Nilai hasil & perbaiki** — ukur sama ada masalah benar-benar selesai.\n\n**Tip**: masalah besar sentiasa lebih mudah bila dipecahkan kepada sub-masalah 15 minit!',
    answerEn:
      '### **Systematic Problem Solving**\n\nDefine the true problem → find root cause with **5 Whys** → generate at least 3 options → run the smallest testable solution → measure results and iterate.',
  },
  {
    id: 'pengetahuan-am',
    topic: 'Pengetahuan Am Dunia & Malaysia',
    category: 'umum',
    keywords: ['pengetahuan am', 'general knowledge', 'fakta dunia', 'benua', 'lautan', 'pbb', 'asean'],
    answerMs:
      '### Panduan **Pengetahuan Am Penting**\n\n- **7 Benua**: Asia (terbesar), Afrika, Amerika Utara, Amerika Selatan, Antartika, Eropah, Oceania/Australia.\n- **5 Lautan**: Pasifik (terbesar & terdalam — Jurang Mariana), Atlantik, Hindi, Selatan, Artik.\n- **Malaysia**: Merdeka `31 Ogos 1957`, Pembentukan Malaysia `16 September 1963`, **13 negeri & 3 Wilayah Persekutuan**, ibu negara **Kuala Lumpur**, pusat pentadbiran **Putrajaya**.\n- **Pertubuhan Utama**: **PBB (UN)** — keamanan & hak antarabangsa; **ASEAN** — kerjasama 10 negara Asia Tenggara termasuk Malaysia.\n\nNak ulang kaji pengetahuan am secara seronok? Taip **`kuiz pengetahuan am`**!',
    answerEn:
      '### **General Knowledge Essentials**\n\n7 continents, 5 oceans (Pacific is largest), **Malaysia** (Independence 31 Aug 1957, Formation 16 Sep 1963, 13 states + 3 federal territories), and key global bodies like the **UN** and **ASEAN**.',
  },
  {
    id: 'pendidikan-pedagogi',
    topic: 'Pendidikan & Kaedah Pengajaran Moden',
    category: 'pendidikan',
    keywords: ['pendidikan', 'education', 'pedagogi', 'kurikulum', 'bloom', 'taksonomi', 'guru', 'mengajar'],
    answerMs:
      '### Panduan **Pendidikan & Kaedah Pengajaran**\n\n**Taksonomi Bloom** (tahap kefahaman dari asas ke tinggi):\n1. **Mengingat** → fakta & definisi\n2. **Memahami** → terang guna ayat sendiri\n3. **Mengaplikasi** → guna dalam masalah baharu\n4. **Menganalisis** → pecahkan sebab & hubungan\n5. **Menilai** → kritik berdasarkan bukti\n6. **Mencipta** → bina karya, kod atau penyelesaian baharu\n\nPembelajaran paling berkesan menggabungkan **Scaffolding** (bimbingan berperingkat), **maklum balas segera**, dan **latihan aktif** — bukan sekadar membaca pasif.',
    answerEn:
      '### **Education & Modern Pedagogy**\n\nMove learners up **Bloom’s Taxonomy**: Remember → Understand → Apply → Analyze → Evaluate → Create, supported by scaffolding, timely feedback, and active practice.',
  },
  {
    id: 'falsafah-asas',
    topic: 'Falsafah: Etika, Epistemologi & Logik',
    category: 'kemanusiaan',
    keywords: ['falsafah', 'philosophy', 'epistemologi', 'metafizik', 'etika', 'stoikisme', 'socrates', 'aristotle', 'plato'],
    answerMs:
      '### Panduan **Falsafah Asas**\n\nFalsafah bertanya soalan paling mendalam tentang ilmu, nilai dan kehidupan melalui **4 cabang utama**:\n\n- **Epistemologi**: *Bagaimana kita tahu sesuatu itu benar?*\n- **Etika**: *Apakah tindakan yang adil dan bermoral?*\n- **Logik**: *Apakah bentuk hujah yang sah?*\n- **Metafizik**: *Apakah hakikat kewujudan, masa dan kesedaran?*\n\n**Pengaruh terkenal**: **Socrates** (bertanya soalan mendalam), **Aristotle** (logik & etika kebaikan), **Ibnu Sina & Al-Farabi** (falsafah & sains klasik), serta **Stoikisme** (fokus pada apa yang dalam kawalan kita).',
    answerEn:
      '### **Introduction to Philosophy**\n\nFour pillars: **Epistemology** (how we know), **Ethics** (how we ought to act), **Logic** (valid reasoning), and **Metaphysics** (nature of reality).',
  },
  {
    id: 'psikologi-asas',
    topic: 'Psikologi: Minda, Emosi & Tingkah Laku',
    category: 'kemanusiaan',
    keywords: ['psikologi', 'psychology', 'kognitif', 'bias kognitif', 'emosi', 'motivasi', 'maslow', 'tingkah laku'],
    answerMs:
      '### Panduan **Psikologi Asas**\n\nPsikologi mengkaji secara saintifik bagaimana manusia **berfikir, merasa dan bertindak**.\n\n- **3 Bias Kognitif Lazim**: *Confirmation Bias* (cari bukti yang menyokong pandangan sendiri sahaja), *Dunning-Kruger* (yakin berlebihan bila baru tahu sedikit), dan *Loss Aversion* (sakit kehilangan terasa lebih berat daripada gembira keuntungan).\n- **Hierarki Maslow**: keperluan asas (makan/tidur) → keselamatan → sosial → penghargaan → pencapaian kendiri.\n- **Motivasi Kekal**: bina *sistem tabiat kecil* yang mudah diulang, bukan berharap pada semangat sementara.',
    answerEn:
      '### **Psychology Basics**\n\nKey ideas include **cognitive biases** (confirmation bias, loss aversion, Dunning-Kruger), **Maslow’s hierarchy of needs**, and building repeatable habits rather than relying on fragile willpower.',
  },
  {
    id: 'ekonomi-asas',
    topic: 'Ekonomi: Mikro, Makro & Pasaran',
    category: 'kewangan',
    keywords: ['ekonomi', 'economics', 'mikroekonomi', 'makroekonomi', 'inflasi', 'kdnk', 'gdp', 'bekalan permintaan', 'supply demand'],
    answerMs:
      '### Panduan **Ekonomi Asas**\n\nEkonomi mengkaji bagaimana masyarakat mengurus **sumber terhad** untuk memenuhi **kehendak manusia yang tidak terhad**.\n\n- **Mikroekonomi**: tingkah laku individu & syarikat — hukum **Permintaan & Penawaran** (permintaan tinggi + bekalan terhad → harga cenderung naik).\n- **Makroekonomi**: gambaran seluruh negara — **KDNK/GDP** (jumlah nilai pengeluaran), **Inflasi** (kenaikan harga umum yang mengurangkan kuasa beli), **Kadar Pengangguran**, dan **Kadar Faedah (OPR)**.\n- **Kos Lepas (*Opportunity Cost*)**: nilai pilihan terbaik seterusnya yang dilepaskan apabila membuat sesuatu keputusan.',
    answerEn:
      '### **Economics Essentials**\n\n**Microeconomics** studies supply, demand, and pricing; **Macroeconomics** tracks GDP, inflation, unemployment, and interest rates. Every decision carries an **opportunity cost**.',
  },
  {
    id: 'perniagaan-asas',
    topic: 'Perniagaan & Strategi Keusahawanan',
    category: 'kewangan',
    keywords: ['perniagaan', 'business', 'usahawan', 'model perniagaan', 'swot', 'mvp', 'keusahawanan', 'pelanggan'],
    answerMs:
      '### Panduan **Perniagaan & Keusahawanan**\n\n1. **Selesaikan Masalah Sebenar**: tanya pelanggan *apa yang paling menyusahkan mereka*, bukan meneka.\n2. **MVP (Produk Minimum Berdaya Maju)**: bina versi ringkas untuk uji permintaan sebelum belanja besar.\n3. **Ekonomi Unit**: pastikan `Harga Jual - Kos Berubah = Margin Positif`.\n4. **Analisis SWOT**: kenal pasti *Strengths* (Kekuatan), *Weaknesses* (Kelemahan), *Opportunities* (Peluang), dan *Threats* (Ancaman).\n5. **Aliran Tunai**: perniagaan bankrap bukan selalu sebab rugi, tetapi sebab *kehabisan tunai* pada masa kritikal.',
    answerEn:
      '### **Business & Entrepreneurship**\n\nValidate a painful customer problem, launch a lean **MVP**, protect positive unit economics, run **SWOT** reviews, and manage **cash flow** carefully.',
  },
  {
    id: 'undang-undang-asas',
    topic: 'Undang-undang Asas & Hak Pengguna',
    category: 'umum',
    keywords: ['undang-undang', 'law', 'perundangan', 'hak pengguna', 'kontrak', 'perlembagaan', 'jenayah', 'sivil'],
    answerMs:
      '### Panduan **Undang-undang Asas**\n\nUndang-undang menjaga ketenteraman, keadilan dan hak semua pihak dalam masyarakat.\n\n- **Perbezaan Utama**: **Undang-undang Jenayah** (pendakwaan oleh negara, cth: kecurian, penipuan) vs **Undang-undang Sivil** (pertikaian antara pihak, cth: kontrak, harta, kecuaian).\n- **Prinsip Kedaulatan Undang-undang**: semua orang tertakluk kepada undang-undang secara saksama.\n- **Asas Kontrak Sah**: tawaran + penerimaan + balasan + niat mewujudkan hubungan sah.\n- **Nota penting**: penerangan ini bersifat *pendidikan umum*, bukan nasihat guaman rasmi bagi kes sebenar.',
    answerEn:
      '### **Foundations of Law**\n\nDistinguish **criminal law** (offenses prosecuted by the state) from **civil law** (disputes such as contracts or torts). Educational overview only — consult a licensed lawyer for specific legal matters.',
  },
  {
    id: 'perubatan-asas',
    topic: 'Perubatan Asas & Pencegahan Penyakit',
    category: 'kesihatan',
    keywords: ['perubatan', 'medicine', 'penyakit', 'vaksin', 'antibiotik', 'diagnosis', 'rawatan', 'pencegahan'],
    answerMs:
      '### Panduan **Perubatan Asas (Ilmu Pendidikan)**\n\n- **Pencegahan Lebih Baik**: vaksinasi, kebersihan tangan, pemakanan seimbang, senaman, tidur cukup & saringan kesihatan berkala.\n- **Antibiotik vs Antivirus**: antibiotik hanya merawat jangkitan **bakteria** (mesti habiskan dos ditetapkan), **tidak berkesan** terhadap virus seperti selesema biasa.\n- **Kajian Berasaskan Bukti (*Evidence-Based Medicine*)**: rawatan sah diuji melalui *ujian klinikal* berperingkat.\n- **Penafian kesihatan**: maklumat ini bukan diagnosis perubatan — untuk gejala serius atau kecemasan, rujuk doktor atau hubungi **999**.',
    answerEn:
      '### **Medical Basics (Educational)**\n\nPrioritize prevention (hygiene, vaccines, sleep, screening), remember antibiotics treat **bacteria not viruses**, and trust evidence-based clinical medicine. Always consult a qualified clinician for symptoms or emergencies.',
  },
  {
    id: 'kejuruteraan-asas',
    topic: 'Kejuruteraan: Cabang & Prinsip Reka Bentuk',
    category: 'sains',
    keywords: ['kejuruteraan', 'engineering', 'mekanikal', 'elektrik', 'awam', 'perisian', 'kimia kejuruteraan', 'cad'],
    answerMs:
      '### Panduan **Kejuruteraan (Engineering)**\n\nKejuruteraan menukar prinsip sains & matematik menjadi **jambatan, cip, enjin, sistem kuasa dan perisian** yang selamat serta ekonomik.\n\n- **Cabang Utama**: Awam (bangunan/jalan), Mekanikal (mesin/haba), Elektrik & Elektronik (litar/kuasa), Kimia (proses bahan), dan Perisian/Komputer.\n- **Kitaran Reka Bentuk**: Kenal pasti kekangan → Lakaran → Prototaip → Ujian tekanan & keselamatan (*margin keselamatan*) → Penambahbaikan.',
    answerEn:
      '### **Engineering Principles**\n\nCore branches include civil, mechanical, electrical, chemical, and software engineering. Good design balances performance, safety margins, cost, and iterative prototyping.',
  },
  {
    id: 'robotik-asas',
    topic: 'Robotik: Sensor, Penggerak & Kawalan',
    category: 'teknologi',
    keywords: ['robotik', 'robotics', 'robot', 'sensor', 'actuator', 'penggerak', 'pid', 'arduino', 'ros'],
    answerMs:
      '### Panduan **Robotik Moden**\n\nSetiap robot pintar bergerak melalui gelung **Deria → Fikir → Bertindak (*Sense → Plan → Act*)**:\n\n1. **Sensor (Deria)**: kamera, LiDAR, ultrasonik, giroskop & sensor suhu.\n2. **Pengawal / Otak (Fikir)**: mikropengawal (Arduino/ESP32) atau komputer (Raspberry Pi/ROS) menggunakan algoritma kawalan seperti **PID** dan AI visi.\n3. **Penggerak / Actuator (Tindakan)**: motor servo, stepper, hidraulik & pneumatik.\n\n**Contoh nyata**: robot vakum, lengan automasi kilang, dron pemetaan & rover Marikh.',
    answerEn:
      '### **Robotics Foundations**\n\nRobots operate on the **Sense → Plan → Act** loop: sensors (camera, LiDAR, IMU) → compute & control (microcontrollers, ROS, PID) → actuators (servo/stepper motors, pneumatics).',
  },
  {
    id: 'sains-angkasa',
    topic: 'Sains Angkasa, Roket & Penerokaan',
    category: 'sains',
    keywords: ['sains angkasa', 'space science', 'roket', 'satelit', 'orbit', 'nasa', 'iss', 'teleskop', 'bintang'],
    answerMs:
      '### Panduan **Sains Angkasa & Roket**\n\n- **Prinsip Roket**: Hukum Newton ke-3 (*aksi–reaksi*) — gas ditolak laju ke bawah, roket melonjak ke atas; berfungsi walaupun dalam vakum angkasa.\n- **Halaju Lepas (*Escape Velocity*)**: Bumi memerlukan kira-kira `11.2 km/s` untuk keluar sepenuhnya daripada tarikan graviti.\n- **Jenis Orbit**: **LEO** (satelit imej & Stesen Angkasa ISS ~400 km), **MEO** (GPS/navigasi), **GEO** (satelit cuaca & komunikasi pegun relatif ke Bumi).\n- **Peralatan Utama**: Teleskop angkasa seperti **James Webb (JWST)** mencerap cahaya inframerah daripada galaksi awal alam semesta.',
    answerEn:
      '### **Space Science & Rocketry**\n\nRockets exploit Newton’s 3rd Law in vacuum. Key orbits: **LEO** (ISS, imaging), **MEO** (GPS), and **GEO** (communications/weather). Earth’s escape velocity is ~`11.2 km/s`.',
  },
  {
    id: 'alam-sekitar',
    topic: 'Alam Sekitar, Ekologi & Kelestarian',
    category: 'sains',
    keywords: ['alam sekitar', 'environment', 'ekologi', 'kelestarian', 'sustainability', 'pencemaran', 'kitar semula', 'biodiversiti'],
    answerMs:
      '### Panduan **Alam Sekitar & Kelestarian**\n\n- **Ekologi**: kajian hubungan antara makhluk hidup (*biotik*) dan persekitaran bukan hidup (*abiotik*).\n- **3 Ancaman Utama**: pencemaran udara/air/plastik, penyahhutanan & kehilangan **biodiversiti**, serta perubahan iklim.\n- **Prinsip 5R**: *Refuse* (tolak), *Reduce* (kurangkan), *Reuse* (guna semula), *Repurpose* (alih guna), *Recycle* (kitar semula).\n- **Tindakan Praktikal**: jimat tenaga elektrik, sokong pengangkutan awam, kurangkan pembaziran makanan & lindungi hutan tadahan air.',
    answerEn:
      '### **Environment & Sustainability**\n\nProtect biodiversity, reduce pollution and waste using the **5Rs** (Refuse, Reduce, Reuse, Repurpose, Recycle), and transition toward clean energy and sustainable consumption.',
  },
  {
    id: 'pertanian-moden',
    topic: 'Pertanian Moden & Agroteknologi',
    category: 'sains',
    keywords: ['pertanian', 'agriculture', 'agroteknologi', 'hidroponik', 'akuaponik', 'tanaman', 'baja', 'soil'],
    answerMs:
      '### Panduan **Pertanian Moden & Agroteknologi**\n\nPertanian ialah tulang belakang keterjaminan makanan dunia.\n\n- **3 Unsur Baja Utama (NPK)**: **N** (Nitrogen — daun subur), **P** (Fosforus — akar & bunga), **K** (Kalium — buah & daya tahan).\n- **Teknik Moden**: **Hidroponik** (tanam guna larutan nutrien tanpa tanah), **Akuaponik** (gabungan ikan + sayuran), **Fertigasi** (titisan tepat), serta **Dron & Sensor IoT** untuk pantau kelembapan tanah.\n- **Kelebihan**: jimat air hingga 70–90% dan boleh diusahakan di kawasan bandar.',
    answerEn:
      '### **Modern Agriculture & Agrotech**\n\nCore nutrients: **NPK** (Nitrogen, Phosphorus, Potassium). Modern methods include **hydroponics**, **aquaponics**, **drip fertigation**, and IoT/drone monitoring to raise yields while conserving water.',
  },

  // ---------- SENI, KREATIVITI & MEDIA ----------
  {
    id: 'seni-kreativiti',
    topic: 'Seni dan Kreativiti: Prinsip & Aliran',
    category: 'seni',
    keywords: ['seni', 'kreativiti', 'art', 'creativity', 'estetika', 'seni visual', 'warna'],
    answerMs:
      '### Panduan **Seni & Kreativiti**\n\nSeni menggabungkan kemahiran teknikal, pemerhatian dan ekspresi emosi manusia.\n\n- **Unsur Asas Seni**: garisan, rupa, bentuk, ruang, jalinan & warna.\n- **Prinsip Rekaan**: keseimbangan, kontras, irama, kesatuan & penegasan (*focal point*).\n- **Teori Warna**: warna primer (merah, biru, kuning), warna **berlawanan/komplementari** untuk kontras kuat, dan warna **analog** untuk suasana harmoni.',
    answerEn:
      '### **Art & Creativity**\n\nMaster core elements (line, shape, form, space, texture, color) and principles (balance, contrast, rhythm, unity, focal emphasis).',
  },
  {
    id: 'penulisan-kreatif',
    topic: 'Penulisan Kreatif & Penceritaan',
    category: 'bahasa',
    keywords: ['penulisan kreatif', 'penulisan', 'cerpen', 'novel', 'storytelling', 'penceritaan', 'watak', 'plot'],
    answerMs:
      '### Panduan **Penulisan & Penceritaan (Storytelling)**\n\nStruktur klasik cerita memikat:\n1. **Permulaan (*Hook*)** — tarik perhatian dalam 2 ayat pertama.\n2. **Konflik meningkat** — watak utama menghadapi halangan yang makin sukar.\n3. **Klimaks** — titik penentu paling mendebarkan.\n4. **Peleraian** — kesan keputusan & perubahan watak.\n\n**Prinsip Emas**: *“Tunjuk, jangan sekadar beritahu” (Show, don’t tell)* — daripada menulis “dia takut”, tulis *“tangannya menggigil memegang tombol pintu”*.',
    answerEn:
      '### **Creative Writing & Storytelling**\n\nFollow the arc: **Hook → Rising Conflict → Climax → Resolution**. Prefer *show, don’t tell* with concrete sensory detail and distinct character voices.',
  },
  {
    id: 'kesusasteraan',
    topic: 'Kesusasteraan Melayu & Dunia',
    category: 'bahasa',
    keywords: ['kesusasteraan', 'sastera', 'literature', 'puisi', 'pantun', 'sajak', 'syair', 'novelis'],
    answerMs:
      '### Panduan **Kesusasteraan**\n\nKesusasteraan memelihara bahasa, budaya dan renungan kehidupan melalui karya prosa dan puisi.\n\n- **Puisi Melayu Tradisional**: **Pantun** (4 baris, rima `a-b-a-b`: 2 pembayang + 2 maksud), **Syair** (rima `a-a-a-a`, naratif), **Gurindam** (2 baris nasihat/pengajaran).\n- **Puisi Moden**: **Sajak** (bebas rima, padat simbolisme & nada emosi).\n- **Unsur Analisis Karya**: tema, persoalan, watak & perwatakan, latar, plot, gaya bahasa (*metafora, personifikasi, simile*), dan nilai/pengajaran.',
    answerEn:
      '### **Literature Overview**\n\nAnalyze works across theme, character, setting, plot, tone, and literary devices (metaphor, simile, personification). In Malay literature, classic forms include **pantun** (`a-b-a-b`), **syair** (`a-a-a-a`), and **gurindam**.',
  },
  {
    id: 'reka-bentuk',
    topic: 'Reka Bentuk Grafik & UI/UX',
    category: 'seni',
    keywords: ['reka bentuk', 'design', 'ui/ux', 'ui', 'ux', 'tipografi', 'grafik', 'layout', 'wireframe'],
    answerMs:
      '### Panduan **Reka Bentuk Grafik & UI/UX**\n\nReka bentuk bukan sekadar cantik — ia tentang **kejelasan & kemudahan guna**.\n\n- **Hierarki Visual**: tajuk paling jelas → sub-tajuk → isi → tindakan utama (*CTA*).\n- **Ruang Kosong (*Whitespace*)**: jangan penuhkan setiap piksel; ruang bernafas nampak premium.\n- **Tipografi**: hadkan 1–2 keluarga fon sahaja & jaga kontras warna teks supaya mudah dibaca.\n- **Perbezaan UI vs UX**: **UI** ialah rupa antara muka (warna, butang, ikon); **UX** ialah pengalaman aliran pengguna dari mula hingga selesai tugas.',
    answerEn:
      '### **Graphic & UI/UX Design**\n\nDesign prioritizes clarity: clear **visual hierarchy**, generous **whitespace**, restrained **typography** (1–2 fonts), high contrast, and smooth user flows (**UI** = look, **UX** = end-to-end experience).',
  },
  {
    id: 'lukisan-asas',
    topic: 'Lukisan: Asas Garisan, Perspektif & Cahaya',
    category: 'seni',
    keywords: ['lukisan', 'melukis', 'drawing', 'sketsa', 'perspektif', 'shading', 'bayang', 'anatomi lukisan'],
    answerMs:
      '### Panduan **Asas Lukisan**\n\n1. **Bentuk Asas 3D**: semua objek rumit (wajah, kereta, bangunan) bermula daripada **sfera, silinder, kubus dan kon**.\n2. **Perspektif**: guna 1, 2 atau 3 **titik lenyap (*vanishing points*)** pada garisan ufuk untuk kesan kedalaman.\n3. **Nilai Cahaya & Bayang (*Value*)**: bezakan *highlight*, *midtone*, *core shadow*, *reflected light* dan *cast shadow*.\n4. **Latihan Harian**: lukis bentuk asas & gestur 10–15 minit sehari — kemajuan datang daripada pemerhatian konsisten.',
    answerEn:
      '### **Drawing Foundations**\n\nBreak subjects into 3D primitives (sphere, cube, cylinder, cone), apply **1/2/3-point perspective**, and shade consistently using highlight, midtone, core shadow, reflected light, and cast shadow.',
  },
  {
    id: 'animasi-asas',
    topic: 'Animasi 2D, 3D & 12 Prinsip Gerakan',
    category: 'seni',
    keywords: ['animasi', 'animation', '2d', '3d', 'frame rate', 'fps', 'keyframe', 'rigging', 'squash and stretch'],
    answerMs:
      '### Panduan **Animasi**\n\nAnimasi mencipta ilusi pergerakan dengan memaparkan siri bingkai gambar pantas (lazimnya **24 fps** untuk filem).\n\n- **4 Prinsip Teras Disney**: *Squash & Stretch* (rasa berat & kenyal), *Anticipation* (aksi persediaan sebelum melompat/memukul), *Timing & Spacing* (jarak antara frame tentukan laju/perlahan), dan *Ease In/Out* (pecutan semula jadi).\n- **Aliran Animasi 3D**: Konsep → Pemodelan → *Rigging* (tulang) → *Keyframing* → Pencahayaan & *Rendering*.',
    answerEn:
      '### **Animation Fundamentals**\n\nStandard cinematic animation runs at **24 fps**. Core motion principles: **squash & stretch**, **anticipation**, **timing & spacing**, and **ease in/out**.',
  },
  {
    id: 'fotografi-asas',
    topic: 'Fotografi: Segi Tiga Pendedahan & Komposisi',
    category: 'seni',
    keywords: ['fotografi', 'photography', 'kamera', 'iso', 'shutter', 'aperture', 'bukaan', 'komposisi', 'rule of thirds'],
    answerMs:
      '### Panduan **Fotografi Asas**\n\nKuasai **Segi Tiga Pendedahan (*Exposure Triangle*)**:\n\n| Tetapan | Kesan Utama |\n| --- | --- |\n| **Aperture (`f/1.8 – f/16`)** | `f` kecil = latar kabur (*bokeh*) & lebih cahaya |\n| **Shutter Speed (`1/1000s – 1s`)** | Laju = bekukan aksi; perlahan = kesan kabur pergerakan |\n| **ISO (`100 – 6400+`)** | Tinggi = lebih terang dalam gelap, tetapi tambah bintik *noise* |\n\n**Komposisi Pantas**: guna **Rule of Thirds**, *leading lines* (garisan memandu mata), dan cahaya semula jadi semasa *Golden Hour*.',
    answerEn:
      '### **Photography Basics**\n\nBalance the **Exposure Triangle** — **Aperture** (depth of field), **Shutter Speed** (motion freeze/blur), and **ISO** (sensitivity vs noise) — paired with **Rule of Thirds** and leading lines.',
  },
  {
    id: 'muzik-asas',
    topic: 'Muzik: Teori, Nota, Kord & Irama',
    category: 'seni',
    keywords: ['muzik', 'music', 'teori muzik', 'kord', 'chord', 'skala', 'tempo', 'bpm', 'harmoni', 'melodi'],
    answerMs:
      '### Panduan **Asas Teori Muzik**\n\n- **4 Elemen Teras**: **Irama/Ritma** (detak masa & tempo `BPM`), **Melodi** (siri nota yang dinyanyikan), **Harmoni** (gabungan kord pengiring), dan **Dinamik** (kuat/lembut).\n- **12 Nota Kromatik**: `C, C#, D, D#, E, F, F#, G, G#, A, A#, B`.\n- **Perbezaan Major vs Minor**: kord **Major** kedengaran cerah/ceria; kord **Minor** kedengaran lembut, sedih atau mendalam.\n- **Progresi Pop Klasik**: `I – V – vi – IV` (cth. dalam C: **`C – G – Am – F`**).',
    answerEn:
      '### **Music Theory Basics**\n\nCore elements: **rhythm/tempo (BPM)**, **melody**, **harmony (chords)**, and **dynamics**. Try the classic progression **`C – G – Am – F` (`I–V–vi–IV`)**.',
  },
  {
    id: 'pembuatan-filem',
    topic: 'Pembuatan Filem & Sinematografi',
    category: 'seni',
    keywords: ['pembuatan filem', 'filem', 'filmmaking', 'sinematografi', 'skrip', 'penyuntingan', 'editing', 'storyboard'],
    answerMs:
      '### Panduan **Pembuatan Filem**\n\n1. **Pra-Produksi**: idea, **skrip**, *storyboard*, pemilihan pelakon & lokasi.\n2. **Produksi (Penggambaran)**: komposisi syot (*Wide, Medium, Close-Up*), pencahayaan tiga titik (*Key, Fill, Back*), dan **rakaman audio bersih** (audio buruk lebih cepat merosakkan filem berbanding video sederhana!).\n3. **Pasca-Produksi**: penyuntingan irama (*pacing*), pembetulan warna (*color grading*), reka bentuk bunyi & muzik latar.',
    answerEn:
      '### **Filmmaking & Cinematography**\n\nThree stages: **Pre-production** (script, storyboard), **Production** (shot scale, three-point lighting, clean audio), and **Post-production** (pacing, sound design, color grading).',
  },
  {
    id: 'pembangunan-permainan',
    topic: 'Pembangunan Permainan Video (Game Dev)',
    category: 'teknologi',
    keywords: ['pembangunan permainan', 'game dev', 'game development', 'unity', 'godot', 'unreal', 'game loop', 'physics game'],
    answerMs:
      '### Panduan **Pembangunan Permainan (Game Dev)**\n\nSetiap permainan dibina atas **Game Loop** yang berulang `60+` kali sesaat:\n`Input Pemain → Kemas Kini Logik & Fizik → Semak Perlanggaran → Lukis Skrin (Render)`.\n\n- **Enjin Popular (Percuma/Sumber Terbuka)**: **Godot** (ringan, hebat untuk 2D/3D), **Unity** (meluas untuk mudah alih), **Unreal Engine** (grafik AAA).\n- **Tip Reka Bentuk**: mula dengan **prototaip kecil yang seronok dimainkan** (*core game feel*) sebelum membuat grafik rumit.',
    answerEn:
      '### **Game Development**\n\nGames run a continuous loop: **Input → Update/Physics → Collision → Render** at 60+ fps. Popular engines include **Godot** (open-source), **Unity**, and **Unreal**. Prototype fun mechanics before art polish.',
  },

  // ---------- MULTIMODAL AI (IMEJ, AUDIO, SUARA, VIDEO, TERJEMAHAN) ----------
  {
    id: 'pengecaman-imej',
    topic: 'Pengecaman Imej & Visi Komputer',
    category: 'ai',
    keywords: ['pengecaman imej', 'image recognition', 'computer vision', 'visi komputer', 'pengesanan objek', 'yolo', 'klasifikasi imej'],
    answerMs:
      '### Panduan **Pengecaman Imej (Computer Vision)**\n\nKomputer melihat imej sebagai **matriks angka piksel (`RGB`)**.\n\n- **Klasifikasi Imej**: meneka label keseluruhan gambar (*kucing* vs *kereta*).\n- **Pengesanan Objek (*Object Detection*)**: lukis kotak sempadan (*bounding box*) di sekeliling setiap objek.\n- **Segmentasi**: bezakan setiap piksel milik objek atau latar belakang.\n\nDigunakan dalam imbasan perubatan, kereta swapandu, kawalan kualiti kilang dan kamera telefon.',
    answerEn:
      '### **Image Recognition & Computer Vision**\n\nMachines read images as RGB pixel grids to perform **classification** (whole image label), **object detection** (bounding boxes), and **segmentation** (pixel-level masks).',
  },
  {
    id: 'pemahaman-gambar',
    topic: 'Pemahaman Gambar (Scene & OCR Analysis)',
    category: 'ai',
    keywords: ['pemahaman gambar', 'image understanding', 'ocr', 'kapsyen gambar', 'vlm', 'vision language'],
    answerMs:
      '### Panduan **Pemahaman Gambar**\n\nBerbeza daripada pengecaman label ringkas, pemahaman gambar menggabungkan **visi komputer + bahasa** untuk menerangkan *konteks*, membaca teks (**OCR**), mengira warna/komposisi dan memahami hubungan antara objek.\n\n**Di dalam IMRAN AI**: analisis gambar tempatan menyemak dimensi, nisbah, palet warna dominan, kecerahan & struktur kontras secara terus pada peranti tanpa menghantar gambar ke API AI pihak ketiga.',
    answerEn:
      '### **Image Understanding**\n\nCombines vision and language to extract **context**, spatial relationships, **OCR text**, and visual properties like composition, dominant colors, and lighting.',
  },
  {
    id: 'penjanaan-gambar',
    topic: 'Penjanaan Gambar: Vektor, GAN & Difusi',
    category: 'ai',
    keywords: ['penjanaan gambar', 'image generation', 'diffusion', 'stable diffusion', 'gan', 'svg', 'vektor', 'text to image'],
    answerMs:
      '### Panduan **Penjanaan Gambar (Image Generation)**\n\n- **Grafik Vektor Prosedural (SVG/Canvas)**: dibina melalui formula matematik & bentuk geometri — tajam tanpa pecah pada sebarang saiz, sangat ringan pada CPU (digunakan dalam **IMRAN Image Studio**).\n- **GAN (*Generative Adversarial Network*)**: dua rangkaian bersaing (*penjana* vs *pengkritik*).\n- **Model Difusi (*Diffusion*)**: bermula daripada bintik *noise* rawak, lalu membuang *noise* sedikit demi sedikit berpandukan teks prompt pada GPU untuk menghasilkan imej fotorealistik.',
    answerEn:
      '### **Image Generation**\n\nApproaches include **procedural vector graphics** (lightweight CPU geometry/SVG), **GANs** (generator vs discriminator), and **diffusion models** (iterative denoising on GPUs for photorealism).',
  },
  {
    id: 'pengecaman-suara',
    topic: 'Pengecaman Suara (ASR / Speech-to-Text)',
    category: 'ai',
    keywords: ['pengecaman suara', 'speech recognition', 'asr', 'speech to text', 'stt', 'transkripsi suara'],
    answerMs:
      '### Panduan **Pengecaman Suara (ASR)**\n\nMenukar gelombang bunyi mikrofon kepada teks bertulis:\n\n1. **Prapemprosesan**: tapis hingar latar & potong segmen senyap.\n2. **Ekstraksi Ciri**: tukar gelombang bunyi kepada **spektrogram Mel**.\n3. **Model Akustik & Bahasa**: petakan bunyi (fonem) kepada perkataan & ejaan konteks yang paling tepat.\n\n**Cabaran utama**: loghat tempatan, bunyi bising, dan pertuturan bercampur Bahasa Melayu–Inggeris (*code-switching*).',
    answerEn:
      '### **Speech Recognition (ASR)**\n\nPipeline: **noise filtering → Mel spectrogram extraction → acoustic + language modeling** to transcribe spoken audio accurately across accents and background noise.',
  },
  {
    id: 'pemahaman-audio',
    topic: 'Pemahaman Audio & Pemprosesan Isyarat',
    category: 'ai',
    keywords: ['pemahaman audio', 'audio understanding', 'spektrogram', 'frekuensi', 'fourier', 'fft', 'bunyi digital'],
    answerMs:
      '### Panduan **Pemahaman Audio**\n\nBunyi digital ialah bacaan amplitud gelombang pada kadar tertentu (cth. **`44.1 kHz`** atau `48 kHz`).\n\n- **FFT (*Fast Fourier Transform*)**: memecahkan bunyi kompleks kepada spektrum frekuensi (bes rendah hingga nada tinggi).\n- **Aplikasi**: kenal pasti genre muzik, kesan bunyi amaran (kaca pecah/siren), pengenalan penutur (*speaker ID*), dan analisis emosi suara.',
    answerEn:
      '### **Audio Understanding & Signal Processing**\n\nAudio signals are sampled waveforms analyzed via **FFT** and **spectrograms** for tasks such as sound classification, speaker ID, music tagging, and acoustic event detection.',
  },
  {
    id: 'penjanaan-suara',
    topic: 'Penjanaan Suara (TTS & Prosodi)',
    category: 'ai',
    keywords: ['penjanaan suara', 'text to speech', 'tts', 'prosodi', 'intonasi suara', 'sintesis suara'],
    answerMs:
      '### Panduan **Penjanaan Suara (TTS)**\n\nSintesis suara menukar teks kepada pertuturan semula jadi melalui 3 peringkat:\n\n1. **Normalisasi Teks**: eja angka, tarikh & singkatan (cth: `RM50` → *lima puluh ringgit*).\n2. **Prosodi & Karakter**: kawal **pic (*pitch*)**, **kelajuan**, **jeda nafas (*pause*)** dan intonasi ayat.\n3. **Penghasilan Audio**: guna enjin Web Speech/OS tempatan atau vocoder neural bagi klon suara semula jadi.\n\n**Di IMRAN AI**: awak boleh pilih **9 karakter suara** (*Berat, Garau, Sinematik, Santai, Ceria, Robotik, Lembut, Profesional, Halus*) dalam Tetapan!',
    answerEn:
      '### **Voice Generation (TTS)**\n\nThree stages: **text normalization → prosody modeling (pitch, pacing, pauses) → waveform synthesis**. IMRAN AI supports 9 customizable local voice character profiles.',
  },
  {
    id: 'pemahaman-video',
    topic: 'Pemahaman Video & Analisis Rangka Masa',
    category: 'ai',
    keywords: ['pemahaman video', 'video understanding', 'analisis video', 'action recognition', 'bingkai video'],
    answerMs:
      '### Panduan **Pemahaman Video**\n\nVideo ialah gabungan **siri imej (bingkai/frame) + masa + trek audio**.\n\n- **Cabaran tambahan**: selain memahami *apa* dalam satu bingkai, sistem perlu memahami **pergerakan & urutan peristiwa** merentas masa.\n- **Teknik lazim**: persampelan bingkai penting (*keyframes*), *optical flow*, pengecaman aksi, dan penggabungan transkripsi audio untuk menghasilkan ringkasan video.',
    answerEn:
      '### **Video Understanding**\n\nCombines spatial frame analysis, temporal motion tracking (**keyframes / optical flow**), and synchronized audio transcripts to recognize actions and summarize events.',
  },
  {
    id: 'terjemahan-bahasa',
    topic: 'Terjemahan Bahasa & Lokalisasi',
    category: 'bahasa',
    keywords: ['terjemahan', 'terjemah', 'translation', 'translate', 'lokalisasi', 'alih bahasa'],
    answerMs:
      '### Panduan **Terjemahan Bahasa Berkualiti**\n\nTerjemahan profesional bukan sekadar tukar perkataan satu-ke-satu, tetapi **memindahkan makna, nada dan konteks budaya**:\n\n- **Padanan Semula Jadi**: cth. *“It’s raining cats and dogs”* bukan *“hujan kucing dan anjing”*, tetapi ***“hujan sangat lebat”***.\n- **Lokalisasi**: selaraskan format tarikh, mata wang (`RM`), unit metrik (`km, kg`) dan tahap kesopanan (rasmi vs santai).\n- **Semakan Silang**: baca semula ayat sasaran seolah-olah ditulis terus oleh penutur asli.',
    answerEn:
      '### **Translation & Localization**\n\nPreserve meaning, tone, idioms, and cultural context rather than translating word-for-word. Always localize dates, currencies, units, and formality.',
  },

  // ---------- PENYELIDIKAN, DATA & PENGURUSAN ----------
  {
    id: 'penyelidikan-asas',
    topic: 'Penyelidikan & Metodologi Ilmiah',
    category: 'pendidikan',
    keywords: ['penyelidikan', 'research', 'kajian', 'metodologi', 'hipotesis', 'jurnal', 'sitasi', 'kualitatif', 'kuantitatif'],
    answerMs:
      '### Panduan **Penyelidikan Berstruktur**\n\n1. **Rumus Soalan Kajian** — spesifik, jelas dan boleh diuji.\n2. **Sorotan Literatur** — semak kajian terdahulu & elak plagiat dengan sitasi tepat.\n3. **Pilih Kaedah**: **Kuantitatif** (angka, tinjauan besar, ujian statistik) vs **Kualitatif** (temu bual mendalam, pemerhatian konteks).\n4. **Analisis & Pengesahan** — bezakan korelasi daripada sebab-akibat.\n5. **Laporkan Secara Jujur** — termasuk had kajian & data yang tidak menyokong hipotesis.',
    answerEn:
      '### **Research Methodology**\n\nDefine a testable question → review literature → pick **quantitative** (metrics/stats) or **qualitative** (interviews/context) methods → verify correlation vs causation → report findings and limitations honestly.',
  },
  {
    id: 'analisis-data',
    topic: 'Analisis Data & Visualisasi',
    category: 'matematik',
    keywords: ['analisis data', 'data analysis', 'visualisasi', 'carta', 'dashboard', 'outlier', 'data cleaning', 'pandas', 'excel'],
    answerMs:
      '### Panduan **Analisis Data**\n\nAliran kerja analis data profesional:\n1. **Pembersihan Data**: buang duplikasi, urus nilai kosong & semak *outlier*.\n2. **Analisis Penerokaan (EDA)**: kira min, median, julat, peratusan & taburan.\n3. **Pilih Carta Tepat**:\n   - *Bar chart*: banding kategori\n   - *Line chart*: trend mengikut masa\n   - *Scatter plot*: hubungan dua pemboleh ubah\n4. **Cerita Data**: tamatkan setiap laporan dengan **cadangan tindakan jelas**, bukan sekadar nombor.',
    answerEn:
      '### **Data Analysis & Visualization**\n\nClean data → run EDA (mean, median, outliers) → match chart type (bar for categories, line for trends, scatter for relationships) → end with actionable insights.',
  },
  {
    id: 'pengurusan-maklumat',
    topic: 'Pengurusan Maklumat & Sistem Pengetahuan',
    category: 'produktiviti',
    keywords: ['pengurusan maklumat', 'information management', 'nota', 'knowledge base', 'arkib', 'organisasi fail', 'second brain'],
    answerMs:
      '### Panduan **Pengurusan Maklumat (Kaedah PARA)**\n\nSusun semua fail, nota dan pautan mengikut *tindakan*, bukan sekadar topik:\n\n- **P — Projects**: tugasan aktif ada tarikh akhir.\n- **A — Areas**: tanggungjawab berterusan (kesihatan, kewangan, kerjaya).\n- **R — Resources**: rujukan berguna mengikut minat.\n- **A — Archive**: perkara selesai/tidak aktif (simpan kemas tanpa mengganggu fokus).\n\nGuna penamaan fail konsisten: `2026-12-25_tajuk-ringkas_v1.pdf`.',
    answerEn:
      '### **Information Management (PARA Method)**\n\nOrganize knowledge by actionability: **Projects** (active deadlines), **Areas** (ongoing responsibilities), **Resources** (reference), and **Archive** (inactive).',
  },
  {
    id: 'perancangan-strategik',
    topic: 'Perancangan Strategik & Pengurusan Projek',
    category: 'produktiviti',
    keywords: ['perancangan', 'planning', 'pengurusan projek', 'roadmap', 'milestone', 'kanban', 'gantt', 'okr'],
    answerMs:
      '### Panduan **Perancangan & Pengurusan Projek**\n\n1. **Tetapkan Matlamat Jelas (SMART)**: Spesifik, Boleh Diukur, Boleh Dicapai, Relevan, Berbatas Masa.\n2. **Pecahkan ke Pencapaian (*Milestones*)** — elak tugasan kabur seperti “buat website”.\n3. **Utamakan dengan Matriks Eisenhower**: Penting + Segera (*laksana sekarang*), Penting + Tidak Segera (*jadualkan*).\n4. **Sediakan Penampan Masa**: tambah `20%` masa simpanan bagi halangan luar jangka.',
    answerEn:
      '### **Strategic Planning & Project Management**\n\nWrite **SMART** goals, split work into concrete milestones, prioritize via the **Eisenhower Matrix**, and reserve a `20%` schedule buffer for unexpected blockers.',
  },
  {
    id: 'membuat-keputusan',
    topic: 'Membuat Keputusan & Analisis Risiko',
    category: 'pemikiran',
    keywords: ['membuat keputusan', 'decision making', 'analisis risiko', 'trade off', 'matriks keputusan', 'pilihan'],
    answerMs:
      '### Panduan **Membuat Keputusan Tepat**\n\n- **Keputusan 1-Hala vs 2-Hala**: keputusan boleh dibatalkan (*2-hala*) buat **pantas**; keputusan sukar diubah (*1-hala*, cth. kontrak besar) buat **perlahan & teliti**.\n- **Matriks Skor Berpemberat**: senaraikan kriteria (Kos, Kualiti, Masa, Risiko), beri markah `1–5` setiap pilihan.\n- **Soalan Pre-Mortem**: bayangkan keputusan ini *gagal 6 bulan lagi* — apakah sebab paling besar? Baiki risiko itu sekarang.',
    answerEn:
      '### **Decision Making & Risk Analysis**\n\nMove fast on reversible (two-way door) decisions and carefully on irreversible (one-way door) ones. Use weighted decision matrices and run a **pre-mortem** to expose hidden risks early.',
  },

  // ---------- SISTEM & KEJURUTERAAN AI LANJUTAN ----------
  {
    id: 'pembelajaran-data',
    topic: 'Pembelajaran Daripada Data (Data Pipeline)',
    category: 'ai',
    keywords: ['pembelajaran daripada data', 'data pipeline', 'dataset', 'pelabelan', 'kualiti data', 'preprocessing'],
    answerMs:
      '### Panduan **Pembelajaran Daripada Data**\n\nPrinsip utama AI ialah **“Garbage In, Garbage Out”** — kualiti model tidak akan melebihi kualiti datanya.\n\n- **Peringkat Pipeline**: Pengumpulan sah & berlesen → Pembersihan (buang spam/pendua/data peribadi sensitif) → Penormalan & Tokenisasi → Pelabelan tepat → Pengimbanganan kelas → Pemisahan *Train / Validation / Test*.',
    answerEn:
      '### **Learning From Data**\n\n**Garbage in, garbage out**: build clean, lawful datasets through deduplication, PII scrubbing, normalization, balanced labeling, and strict **train/validation/test** splits.',
  },
  {
    id: 'penalaan-model-ai',
    topic: 'Penalaan Model AI (Fine-Tuning & LoRA)',
    category: 'ai',
    keywords: ['penalaan model', 'fine-tuning', 'fine tuning', 'lora', 'qlora', 'rlhf', 'transfer learning'],
    answerMs:
      '### Panduan **Penalaan Model AI (Fine-Tuning)**\n\nFine-tuning ialah proses mengambil model asas yang sudah terlatih, kemudian melatihnya semula secara ringan untuk **mahir dalam domain atau gaya bahasa tertentu**.\n\n- **Full Fine-Tuning**: kemas kini semua berat (mahal & perlukan banyak VRAM GPU).\n- **LoRA / QLoRA**: bekukan berat asal dan hanya latih penyesuai kecil (*low-rank adapters*) — jauh lebih jimat memori.\n- **Penjajaran (*RLHF / DPO*)**: ajar model memilih jawapan yang membantu, jujur dan selamat.',
    answerEn:
      '### **AI Model Fine-Tuning**\n\nAdapt a pretrained base model using **full fine-tuning** (compute-heavy) or parameter-efficient **LoRA/QLoRA** adapters, plus alignment methods like **RLHF/DPO** for helpful, safe outputs.',
  },
  {
    id: 'pengujian-model-ai',
    topic: 'Pengujian Model AI & Benchmark',
    category: 'ai',
    keywords: ['pengujian model', 'benchmark', 'evaluasi ai', 'evals', 'precision', 'recall', 'f1 score', 'accuracy'],
    answerMs:
      '### Panduan **Pengujian Model AI (Evaluation)**\n\nJangan percaya dakwaan “AI pandai” tanpa angka ujian boleh diulang!\n\n- **Metrik Teras**: **Accuracy** (% betul keseluruhan), **Precision** (ketepatan ramalan positif), **Recall** (kebolehan menangkap semua kes sebenar), **F1-Score** (keseimbangan Precision & Recall).\n- **Ujian Sebenar**: set soalan *out-of-sample*, ujian ralat ejaan (*typo*), ujian bocoran maklumat, dan semakan masa tindak balas (*latency*).',
    answerEn:
      '### **AI Model Testing & Benchmarks**\n\nMeasure objectively with **Accuracy, Precision, Recall, and F1**, plus held-out test sets, typo/edge-case suites, leak checks, and latency profiling.',
  },
  {
    id: 'keselamatan-ai',
    topic: 'Keselamatan AI (AI Safety & Alignment)',
    category: 'ai',
    keywords: ['keselamatan ai', 'ai safety', 'alignment', 'prompt injection', 'red teaming', 'guardrails'],
    answerMs:
      '### Panduan **Keselamatan AI (AI Safety)**\n\nMatlamat utama AI Safety ialah memastikan sistem AI sentiasa **boleh dipercayai, selamat dan patuh niat baik manusia**.\n\n- **Risiko Lazim**: *Prompt Injection* (arahan tersembunyi untuk memintas peraturan), *Data Leakage* (kebocoran data peribadi), dan tindakan alat berbahaya tanpa pengesahan.\n- **Langkah Perlindungan**: validasi input ketat, *sandboxing*, semakan SSRF untuk akses web, penghapusan `eval()`, dan pengesahan manusia untuk tindakan kritikal.',
    answerEn:
      '### **AI Safety & Alignment**\n\nDefend against **prompt injection**, **data leaks**, and unsafe tool actions using strict input validation, sandboxing, SSRF guards, zero `eval()`, and human-in-the-loop confirmation.',
  },
  {
    id: 'etika-ai',
    topic: 'Etika AI, Privasi & Bias Algoritma',
    category: 'ai',
    keywords: ['etika ai', 'ai ethics', 'bias algoritma', 'privasi data', 'pdpa', 'ketelusan', 'hak cipta'],
    answerMs:
      '### Panduan **Etika AI & Privasi**\n\n5 prinsip AI bertanggungjawab:\n1. **Keadilan**: audit data supaya tidak mendiskriminasi kumpulan tertentu.\n2. **Privasi**: kumpul data minimum & patuhi undang-undang (cth. **PDPA** di Malaysia).\n3. **Ketelusan & Kejujuran**: jangan mengaku manusia atau menipu tentang keupayaan sebenar model.\n4. **Akauntabiliti**: manusia tetap bertanggungjawab atas keputusan penting.\n5. **Hormati Hak Cipta**: guna dataset sah & berlesen.',
    answerEn:
      '### **AI Ethics & Governance**\n\nFive pillars: **fairness** (audit bias), **privacy** (data minimization/PDPA), **transparency** (be honest about capabilities), **accountability**, and **lawful licensing**.',
  },
  {
    id: 'pemahaman-konteks',
    topic: 'Pemahaman Konteks & Perbualan Panjang',
    category: 'ai',
    keywords: ['pemahaman konteks', 'context understanding', 'konteks perbualan', 'multi-turn', 'rujukan ganti nama'],
    answerMs:
      '### Panduan **Pemahaman Konteks**\n\nManusia kerap bercakap ringkas merujuk mesej sebelum ini — contohnya *“Tukar warna kepada biru”*, *“Sambung kerja tadi”*, atau *“Kenapa salah?”*.\n\nSistem konteks yang baik menjejak:\n- **Sejarah mesej terkini** (*working memory*)\n- **Entiti & tugas aktif** (aplikasi/topik terakhir)\n- **Keutamaan pengguna** (bahasa & tahap kefahaman)\n- **Resolusi ganti nama** (*“ia”, “itu”, “tadi”*) supaya perbualan kekal berkesinambungan.',
    answerEn:
      '### **Context Understanding**\n\nMulti-turn systems resolve pronouns, follow-ups (“make it blue”, “continue”), active entities, and user preferences across recent conversation history.',
  },
  {
    id: 'ingatan-memori',
    topic: 'Ingatan & Memori (Manusia & Sistem AI)',
    category: 'ai',
    keywords: ['ingatan dan memori', 'ingatan', 'memori', 'memory', 'ingatan jangka panjang', 'working memory', 'rag memory'],
    answerMs:
      '### Panduan **Ingatan & Memori**\n\nBaik dalam otak manusia mahupun sistem AI, memori terbahagi kepada:\n\n- **Memori Kerja (*Working Memory*)**: apa yang aktif sekarang (konteks perbualan semasa).\n- **Memori Episodik**: peristiwa & keputusan lampau yang boleh dicari semula.\n- **Memori Semantik**: fakta & pengetahuan umum terlatih.\n- **Kawalan Privasi**: pengguna mesti boleh *menyemak, menyunting dan melupakan* memori pada bila-bila masa.',
    answerEn:
      '### **Memory Systems (Human & AI)**\n\nThree layers: **working memory** (current window), **episodic memory** (past events/chats), and **semantic memory** (general facts) — always backed by user inspect/edit/forget controls.',
  },
  {
    id: 'penggunaan-alat',
    topic: 'Penggunaan Alat & Ejen AI (Tool Calling)',
    category: 'ai',
    keywords: ['penggunaan alat', 'tool use', 'tool calling', 'function calling', 'ejen ai', 'ai agent'],
    answerMs:
      '### Panduan **Penggunaan Alat oleh Ejen AI**\n\nEjen AI menjadi jauh lebih tepat apabila tidak meneka, sebaliknya memanggil **alat khusus**:\n\n- **Penghurai Matematik**: kira tepat tanpa ralat angka.\n- **Enjin Carian Web**: semak maklumat semasa dengan sumber.\n- **Penjana Kod / Fail**: bina widget, PDF, CSV & aplikasi sebenar.\n- **Prinsip Orkestrasi**: kenal pasti niat pengguna → pilih alat selamat → sahkan output → gabung jadi jawapan jelas.',
    answerEn:
      '### **AI Tool Use & Agents**\n\nReliable agents delegate instead of guessing: symbolic math solvers, live search, code sandboxes, and file generators — orchestrated via intent routing and output verification.',
  },
  {
    id: 'carian-maklumat',
    topic: 'Carian Maklumat & Sistem RAG',
    category: 'ai',
    keywords: ['carian maklumat', 'information retrieval', 'rag', 'indeks songsang', 'inverted index', 'bm25', 'search engine'],
    answerMs:
      '### Panduan **Carian Maklumat & RAG**\n\nEnjin carian & sistem **RAG (*Retrieval-Augmented Generation*)** berfungsi melalui 4 langkah:\n\n1. **Indeksasi**: pecah dokumen kepada bahagian kecil & bina *indeks songsang* (token → dokumen).\n2. **Pemadanan**: guna algoritma **BM25** (padanan kata tepat) dan/atau carian vektor semantik.\n3. **Penarafan (*Ranking*)**: utamakan sumber paling relevan, baharu & dipercayai.\n4. **Penyandaran (*Grounding*)**: jawab berdasarkan bukti sumber serta paparkan pautan rujukan.',
    answerEn:
      '### **Information Retrieval & RAG**\n\nBuild an inverted/vector index → retrieve top passages via **BM25** or embeddings → rerank for relevance and freshness → ground answers with verifiable citations.',
  },
  {
    id: 'pembelajaran-berterusan',
    topic: 'Pembelajaran Berterusan (Lifelong & Continual)',
    category: 'ai',
    keywords: ['pembelajaran berterusan', 'continual learning', 'lifelong learning', 'upskilling', 'belajar sepanjang hayat'],
    answerMs:
      '### Panduan **Pembelajaran Berterusan**\n\n- **Untuk Manusia**: luangkan `30 minit sehari` belajar konsep baharu + terus bina projek kecil (*learn by doing*) — ilmu berganda setiap tahun.\n- **Untuk Sistem AI**: kemas kini korpus dengan fakta disahkan, pantau ralat sebenar daripada pengguna, elak *catastrophic forgetting* (hilang ilmu lama bila belajar ilmu baru), dan jalankan **benchmark regresi** setiap kali model dikemas kini.',
    answerEn:
      '### **Continuous / Lifelong Learning**\n\nFor humans: daily micro-study + real projects. For AI: curate verified updates, guard against catastrophic forgetting, and re-run regression benchmarks after every update.',
  },
  {
    id: 'penaakulan-matematik',
    topic: 'Penaakulan Matematik & Pembuktian',
    category: 'matematik',
    keywords: ['penaakulan matematik', 'mathematical reasoning', 'pembuktian', 'proof', 'teorem', 'heuristik', 'polya'],
    answerMs:
      '### Panduan **Penaakulan Matematik (Kaedah Polya)**\n\n1. **Faham soalan** — senaraikan apa yang *diberi* dan apa yang *dicari*.\n2. **Rancang strategi** — guna persamaan, gambar rajah, atau pecahkan kepada kes kecil.\n3. **Laksanakan langkah demi langkah** — pastikan setiap tanda (`+`, `−`, kurungan, unit) betul.\n4. **Semak balik** — masukkan jawapan semula ke persamaan asal atau uji dengan nombor anggaran (*sanity check*).',
    answerEn:
      '### **Mathematical Reasoning (Pólya’s Method)**\n\n1) Understand what is given and asked → 2) Plan a representation/strategy → 3) Execute step by step → 4) Verify by substitution and sanity checks.',
  },
  {
    id: 'pemikiran-kreatif',
    topic: 'Pemikiran Kreatif & Inovasi',
    category: 'pemikiran',
    keywords: ['pemikiran kreatif', 'creative thinking', 'brainstorming', 'scamper', 'inovasi', 'idea baru'],
    answerMs:
      '### Panduan **Pemikiran Kreatif (Teknik SCAMPER)**\n\nJana idea baharu dengan mengubah perkara sedia ada:\n- **S**ubstitute (ganti bahan/bahagian)\n- **C**ombine (gabung 2 fungsi)\n- **A**dapt (sesuaikan untuk kegunaan lain)\n- **M**odify (besar/kecil/ubah rupa)\n- **P**ut to other use (tujuan baharu)\n- **E**liminate (buang langkah rumit)\n- **R**everse (terbalikkan aliran biasa)\n\n**Tip**: pisahkan sesi *menjana idea* (jangan kritik dulu) daripada sesi *memilih idea*!',
    answerEn:
      '### **Creative Thinking (SCAMPER)**\n\nSpark novel ideas by Substituting, Combining, Adapting, Modifying, Putting to another use, Eliminating, or Reversing — and separate ideation from critique.',
  },
  {
    id: 'pemikiran-analitikal',
    topic: 'Pemikiran Analitikal & Dekomposisi',
    category: 'pemikiran',
    keywords: ['pemikiran analitikal', 'analytical thinking', 'dekomposisi', 'mece', 'struktur masalah'],
    answerMs:
      '### Panduan **Pemikiran Analitikal (Prinsip MECE)**\n\nPecahkan masalah besar kepada kategori yang **tidak bertindih dan merangkumi semua (*Mutually Exclusive, Collectively Exhaustive*)**:\n\n- **Contoh**: Jika jualan turun, pecahkan terus kepada `Jumlah Pelawat × Kadar Belian × Nilai Pesanan Purata`.\n- **Kesan**: terus nampak *bahagian mana* yang jatuh, tanpa membuang masa meneka.\n\n**Uji cepat**: bezakan *fakta boleh diukur* daripada *pendapat peribadi* sebelum membuat kesimpulan.',
    answerEn:
      '### **Analytical Thinking (MECE)**\n\nDecompose complex issues into **Mutually Exclusive, Collectively Exhaustive** buckets (e.g., Revenue = Traffic × Conversion × Average Order Value) and separate measured facts from assumptions.',
  },
  {
    id: 'penyelesaian-tugas-kompleks',
    topic: 'Penyelesaian Tugas Kompleks & Orkestrasi',
    category: 'pemikiran',
    keywords: ['penyelesaian tugas kompleks', 'tugas kompleks', 'complex tasks', 'pecahkan tugas', 'orkestrasi', 'multi-step'],
    answerMs:
      '### Panduan **Penyelesaian Tugas Kompleks**\n\nApabila menghadapi arahan berbilang langkah:\n\n1. **Baca keseluruhan spesifikasi** — kesan semua keperluan tersurat & tersirat (tema, ciri, had, format output).\n2. **Susun urutan kebergantungan** — buat asas dahulu sebelum ciri tambahan.\n3. **Laksana secara modular** — uji setiap bahagian semasa membina.\n4. **Sahkan terhadap permintaan asal** — pastikan tiada satu pun keperluan tertinggal sebelum siap.',
    answerEn:
      '### **Solving Complex Multi-Step Tasks**\n\nParse every explicit and implicit constraint → sequence dependencies → build and verify modularly → audit the finished result against the original brief.',
  },
];
