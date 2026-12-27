import crypto from 'crypto';
import type { InteractiveWidget } from '../../src/types';

export function buildInteractiveWidget(prompt: string, lang: 'ms' | 'en'): InteractiveWidget | null {
  const lower = prompt.toLowerCase();

  // True/False question
  if (/(betul.{0,6}salah|true.{0,6}false)/.test(lower)) {
    return {
      id: crypto.randomUUID(),
      type: 'true_false',
      title: lang === 'ms' ? 'Soalan Betul atau Salah' : 'True or False Question',
      question:
        lang === 'ms'
          ? 'Cahaya merambat jauh lebih pantas berbanding bunyi di dalam udara.'
          : 'Light travels much faster than sound through air.',
      correctAnswer: true,
      explanation:
        lang === 'ms'
          ? 'Betul! Kelajuan cahaya hampir 300,000 km sesaat, sedangkan bunyi di udara sekitar 343 meter sesaat. Itu sebabnya kita melihat kilat lebih awal sebelum guruh kedengaran.'
          : 'True! Light travels near 300,000 km per second while sound moves around 343 meters per second in air.',
    };
  }

  // Open-ended question
  if (/(soalan terbuka|open question|uji kefahaman)/.test(lower)) {
    return {
      id: crypto.randomUUID(),
      type: 'open_question',
      title: lang === 'ms' ? 'Soalan Terbuka Refleksi' : 'Open-Ended Reflection',
      question:
        lang === 'ms'
          ? 'Pada pendapat awak, apakah kelebihan utama memiliki sistem AI yang memproses data secara bebas dan menjaga privasi pengguna?'
          : 'In your view, what is the biggest benefit of running an independent AI system that protects user privacy?',
      keywords: ['privasi', 'privacy', 'kawalan', 'control', 'bebas', 'independent', 'keselamatan', 'security', 'kos', 'cost', 'data'],
      sampleRubric:
        lang === 'ms'
          ? 'Jawapan kukuh biasanya menyebut kawalan data, privasi, kebebasan operasi, keselamatan, atau penjimatan kos jangka panjang.'
          : 'A strong response mentions data ownership, privacy, operational independence, security, or long-term cost control.',
    };
  }

  // Original Riddles / Teka-teki
  if (/(teka-teki|teka teki|riddle)/.test(lower)) {
    const riddles = [
      {
        q: 'Saya ada banyak muka tetapi tidak pernah bercakap, saya simpan angka supaya orang tidak tersesat waktu. Apakah saya?',
        a: 'jam',
        alt: ['jam tangan', 'jam dinding', 'clock', 'watch'],
        hint: 'Digunakan untuk melihat masa setiap hari.',
      },
      {
        q: 'Saya mempunyai kekunci yang banyak tetapi tidak boleh membuka sebarang pintu. Apakah saya?',
        a: 'papan kekunci',
        alt: ['keyboard', 'piano'],
        hint: 'Alat yang awak gunakan untuk menaip mesej ini!',
      },
      {
        q: 'Makin banyak awak simpan saya dalam komputer, makin berat kerja cakera tetapi saya tiada berat fizikal. Apakah saya?',
        a: 'fail',
        alt: ['data', 'file', 'dokumen'],
        hint: 'Tersimpan dalam folder atau pustaka digital.',
      },
    ];
    const r = riddles[Math.floor(Math.random() * riddles.length)];
    return {
      id: crypto.randomUUID(),
      type: 'game',
      title: lang === 'ms' ? 'Permainan Teka-Teki' : 'Riddle Challenge',
      gameKind: 'riddle',
      payload: r,
    };
  }

  // Word scramble
  if (/(permainan perkataan|word game|scramble|susun huruf)/.test(lower)) {
    const words = [
      { word: 'KOMPUTER', clue: 'Peranti pemproses maklumat digital' },
      { word: 'ALGORITMA', clue: 'Urutan langkah logik menyelesaikan masalah' },
      { word: 'INOVASI', clue: 'Penciptaan idea atau kaedah baharu' },
      { word: 'ORBIT', clue: 'Laluan melengkung planet mengelilingi bintang' },
    ];
    const pick = words[Math.floor(Math.random() * words.length)];
    const shuffled = pick.word.split('').sort(() => Math.random() - 0.5).join('');
    return {
      id: crypto.randomUUID(),
      type: 'game',
      title: lang === 'ms' ? 'Susun Perkataan Interaktif' : 'Word Scramble',
      gameKind: 'word',
      payload: {
        word: pick.word,
        shuffled: shuffled === pick.word ? pick.word.split('').reverse().join('') : shuffled,
        clue: pick.clue,
      },
    };
  }

  // Math sprint game
  if (/(permainan matematik|math game|cabaran kira|kuiz matematik)/.test(lower)) {
    return {
      id: crypto.randomUUID(),
      type: 'game',
      title: lang === 'ms' ? 'Cabaran Matematik Pantas' : 'Quick Math Challenge',
      gameKind: 'math',
      payload: { rounds: 5 },
    };
  }

  // Original Text Adventure
  if (/(pengembaraan teks|story|cerita interaktif|text adventure)/.test(lower)) {
    return {
      id: crypto.randomUUID(),
      type: 'game',
      title: lang === 'ms' ? 'Pengembaraan Teks: Menara Ungu' : 'Text Adventure: Violet Tower',
      gameKind: 'story',
      payload: {
        start: 'gate',
        nodes: {
          gate: {
            text: 'Awak berdiri di hadapan Menara Ungu yang senyap. Ada dua pilihan masuk: konsol kaca sebelah kiri atau tangga batu sebelah kanan.',
            choices: [
              { label: 'Semak konsol kaca', next: 'console' },
              { label: 'Naik tangga batu', next: 'stairs' },
            ],
          },
          console: {
            text: 'Skrin kecil memaparkan soalan: "Apakah nombor seterusnya selepas 3, 6, 12, 24?"',
            choices: [
              { label: 'Pilih 48', next: 'win' },
              { label: 'Pilih 30', next: 'hint' },
            ],
          },
          stairs: {
            text: 'Di tingkat dua terdapat sebuah lentera bercahaya dan pintu perpustakaan arkib.',
            choices: [
              { label: 'Buka pintu perpustakaan', next: 'win' },
              { label: 'Turun semula ke lobi', next: 'gate' },
            ],
          },
          hint: {
            text: 'Lampu konsol berkelip perlahan — cuba perhatikan setiap nombor digandakan dua.',
            choices: [{ label: 'Taip 48', next: 'win' }],
          },
          win: {
            text: 'Berjaya! Pintu arkib terbuka dan semua nota penyelidikan berjaya diselamatkan.',
            choices: [{ label: 'Ulang pengembaraan', next: 'gate' }],
          },
        },
      },
    };
  }

  // Quiz / Trivia
  if (/(kuiz|quiz|trivia)/.test(lower)) {
    return {
      id: crypto.randomUUID(),
      type: 'quiz',
      title: lang === 'ms' ? 'Kuiz Interaktif IMRAN' : 'IMRAN Interactive Quiz',
      questions: [
        {
          question: lang === 'ms' ? 'Apakah unit SI bagi rintangan elektrik?' : 'What is the SI unit of electrical resistance?',
          options: ['Volt', 'Ampere', 'Ohm', 'Watt'],
          correctIndex: 2,
          explanation: lang === 'ms' ? 'Ohm (Ω) mengukur rintangan terhadap arus elektrik.' : 'Ohm (Ω) measures resistance to electrical current.',
        },
        {
          question: lang === 'ms' ? 'Planet manakah paling hampir dengan Matahari?' : 'Which planet orbits closest to the Sun?',
          options: ['Zuhrah', 'Utarid', 'Marikh', 'Bumi'],
          correctIndex: 1,
          explanation: lang === 'ms' ? 'Utarid ialah planet pertama dari Matahari dalam sistem suria kita.' : 'Mercury is the innermost planet in our solar system.',
        },
        {
          question: lang === 'ms' ? 'Bahasa manakah digunakan untuk membina struktur dokumen web?' : 'Which language defines web document structure?',
          options: ['HTML', 'SQL', 'CSV', 'PNG'],
          correctIndex: 0,
          explanation: lang === 'ms' ? 'HTML menyusun elemen seperti tajuk, perenggan, jadual dan pautan pada laman web.' : 'HTML structures headings, paragraphs, tables, and links on web pages.',
        },
      ],
    };
  }

  // Chart widget
  if (/(carta|chart|graf|graph|visualisasi data)/.test(lower)) {
    return {
      id: crypto.randomUUID(),
      type: 'chart',
      title: lang === 'ms' ? 'Carta Ringkasan Modul Ekosistem' : 'Ecosystem Module Overview Chart',
      chartType: lower.includes('garis') || lower.includes('line') ? 'line' : lower.includes('pai') || lower.includes('pie') ? 'pie' : 'bar',
      unit: 'mata',
      data: [
        { name: 'Bahasa', value: 78 },
        { name: 'Penaakulan', value: 84 },
        { name: 'Kod', value: 82 },
        { name: 'Memori', value: 90 },
        { name: 'Interaktif', value: 95 },
      ],
    };
  }

  // Interactive Table
  if (/(jadual|table|perbandingan)/.test(lower)) {
    return {
      id: crypto.randomUUID(),
      type: 'table',
      title: lang === 'ms' ? 'Jadual Modul Ekosistem IMRAN AI' : 'IMRAN AI Ecosystem Modules',
      columns: ['Modul', 'Jenis Enjin', 'Status'],
      rows: [
        ['IMRAN Language', 'Statistik n-gram + TF-IDF tempatan', 'Aktif (Boleh Dilatih)'],
        ['IMRAN Reasoning', 'Penghurai matematik & logik simbolik', 'Aktif'],
        ['IMRAN Image', 'Procedural Vector Studio', 'Aktif (Bukan Difusi GPU)'],
        ['IMRAN Voice', 'Web Speech streaming serentak', 'Aktif'],
        ['IMRAN Search', 'Indeks + robots.txt + API awam', 'Aktif'],
      ],
    };
  }

  // Form widget
  if (/(borang|form|survey|soal selidik|slider|dropdown)/.test(lower)) {
    return {
      id: crypto.randomUUID(),
      type: 'form',
      title: lang === 'ms' ? 'Borang Perancangan Pantas' : 'Quick Planning Form',
      description:
        lang === 'ms'
          ? 'Isi pilihan awak dan hantar supaya saya dapat susun pelan yang sesuai.'
          : 'Complete your choices and submit to generate a tailored plan.',
      fields: [
        { name: 'matlamat', label: 'Matlamat utama', fieldType: 'input', defaultValue: '' },
        { name: 'kategori', label: 'Kategori', fieldType: 'dropdown', options: ['Pembelajaran', 'Projek Kod', 'Kandungan Kreatif', 'Perniagaan'] },
        { name: 'gaya', label: 'Gaya penerangan', fieldType: 'radio', options: ['Ringkas & padat', 'Terperinci langkah demi langkah'] },
        { name: 'tahap', label: 'Keutamaan (1–10)', fieldType: 'slider', min: 1, max: 10, defaultValue: 7 },
        { name: 'tarikh', label: 'Tarikh sasaran', fieldType: 'date' },
        { name: 'peringatan', label: 'Simpan sebagai memori projek', fieldType: 'checkbox', defaultValue: true },
        { name: 'nota', label: 'Nota tambahan', fieldType: 'textarea', defaultValue: '' },
      ],
    };
  }

  // Map widget
  if (/(peta|map|lokasi malaysia|negeri)/.test(lower)) {
    return {
      id: crypto.randomUUID(),
      type: 'map',
      title: lang === 'ms' ? 'Peta Interaktif Lokasi Utama Malaysia' : 'Interactive Malaysia Highlights Map',
      region: 'malaysia',
      pins: [
        { name: 'Kuala Lumpur', x: 31, y: 58, note: 'Ibu negara dan pusat teknologi utama.' },
        { name: 'Pulau Pinang', x: 24, y: 31, note: 'Hab semikonduktor dan warisan seni bina.' },
        { name: 'Johor Bahru', x: 38, y: 78, note: 'Gerbang selatan dan koridor digital.' },
        { name: 'Kuching', x: 64, y: 74, note: 'Bandar raya kreatif di Sarawak.' },
        { name: 'Kota Kinabalu', x: 80, y: 34, note: 'Pintu masuk Gunung Kinabalu di Sabah.' },
      ],
    };
  }

  // Multimedia control
  if (/(muzik|audio|multimedia|rentak|melodi|synth)/.test(lower)) {
    return {
      id: crypto.randomUUID(),
      type: 'media',
      title: lang === 'ms' ? 'Pemain Melodi Sintesis Web Audio' : 'Web Audio Synthesizer Player',
      trackName: 'Obsidian Ambient Loop',
      tempoBpm: 96,
      notes: [261.63, 329.63, 392.0, 493.88, 392.0, 329.63],
    };
  }

  return null;
}
