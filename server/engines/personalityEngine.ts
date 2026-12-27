import type { EmotionState } from '../../src/types';

export interface PersonalityProfile {
  emotion: EmotionState;
  language: 'ms' | 'en';
  opener: string;
  closer: string;
  toneNote: string;
}

const recentOpeners: string[] = [];

function pickNonRepeating(list: string[]): string {
  const available = list.filter((x) => !recentOpeners.includes(x));
  const pool = available.length > 0 ? available : list;
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  recentOpeners.push(chosen);
  if (recentOpeners.length > 6) recentOpeners.shift();
  return chosen;
}

export function detectLanguage(text: string, preferred: 'ms' | 'en' | 'auto' = 'auto'): 'ms' | 'en' {
  if (preferred === 'ms' || preferred === 'en') return preferred;
  const lower = text.toLowerCase();
  const msHits = [
    'apa', 'bagaimana', 'macam', 'mana', 'saya', 'aku', 'kau', 'awak', 'kita', 'boleh', 'tolong',
    'buat', 'cipta', 'lukis', 'jana', 'cari', 'terangkan', 'jelaskan', 'kenapa', 'mengapa',
    'nak', 'tak', 'tidak', 'ya', 'betul', 'salah', 'terima', 'kasih', 'hai', 'salam', 'selamat',
    'kira', 'kuiz', 'permainan', 'fail', 'kod', 'projek', 'ingat', 'lupa', 'gambar', 'soalan',
    'dan', 'atau', 'untuk', 'dengan', 'yang', 'ini', 'itu', 'ada', 'tiada', 'jadi', 'sebab',
  ].filter((w) => new RegExp(`\\b${w}\\b`, 'i').test(lower)).length;

  const enHits = [
    'what', 'how', 'why', 'please', 'create', 'build', 'make', 'write', 'explain', 'help',
    'draw', 'generate', 'search', 'find', 'calculate', 'quiz', 'game', 'file', 'code',
    'remember', 'forget', 'hello', 'hey', 'thanks', 'can', 'you', 'the', 'this', 'that',
    'is', 'are', 'with', 'for', 'and', 'about', 'from', 'tell', 'show',
  ].filter((w) => new RegExp(`\\b${w}\\b`, 'i').test(lower)).length;

  if (enHits > msHits + 1) return 'en';
  return 'ms';
}

export function detectEmotion(text: string): EmotionState {
  const lower = text.toLowerCase();

  if (/(sedih|stres|penat|kecewa|takut|risau|down|sad|stress|tired|anxious|depressed|gagal|give up|susah hati)/.test(lower)) {
    return 'empathetic';
  }
  if (/(lawak|jenaka|kelakar|haha|hehe|hihi|joke|funny|gurau|boring|bosan|teka-teki|game|main)/.test(lower)) {
    return 'playful';
  }
  if (/(hebat|bagus|teruja|yeay|mantap|awesome|amazing|excited|berjaya|tahniah|gembira|seronok|love|best)/.test(lower)) {
    return 'excited';
  }
  if (/(rasmi|formal|kontrak|surat|laporan|proposal|dasar|polisi|business|professional|resume|cv|mesyuarat)/.test(lower)) {
    return 'professional';
  }
  if (/(kira|matematik|persamaan|formula|bukti|analisis|banding|evaluate|calculate|proof|debug|algorithm|kode|kod|code|api|server)/.test(lower)) {
    return 'analytical';
  }
  if (/(terima kasih|thank you|thanks|appreciate|bantu|tolong|support|nasihat)/.test(lower)) {
    return 'supportive';
  }
  if (/(rancang|plan|strategi|fokus|target|step|langkah|jadual|roadmap)/.test(lower)) {
    return 'focused';
  }
  return 'friendly';
}

// Identity engine — permanently active, cannot be disabled by users
export function buildPersonality(text: string, preferredLang: 'ms' | 'en' | 'auto' = 'auto'): PersonalityProfile {
  const language = detectLanguage(text, preferredLang);
  const emotion = detectEmotion(text);

  const openersMs: Record<EmotionState, string[]> = {
    friendly: ['Hai! 😊', 'Baik, jom kita semak sama-sama ✨', 'Okey, saya sedia bantu 🙌'],
    excited: ['Wah, bestnya idea ni! 🚀', 'Mantap! Jom kita buat sekarang 🔥', 'Saya pun teruja dengar ni 😄'],
    empathetic: ['Saya faham perasaan awak — tarik nafas perlahan dulu ya 🤍', 'Tak apa, perlahan-lahan kita uruskan bersama 🌿', 'Awak tak keseorangan, saya ada kat sini untuk bantu 💛'],
    playful: ['Haha, okay saya terima cabaran tu! 😎', 'Hehe jom layan sekejap 😄', 'Fuhh, menarik ni — mari kita mula! 🎮'],
    focused: ['Baik, jom kita susun dengan kemas dan teratur 🎯', 'Fokus penuh — ini pelan yang jelas 📋', 'Langkah demi langkah supaya senang dilaksanakan ⚡'],
    supportive: ['Sama-sama! Saya sentiasa gembira dapat bantu 😊', 'Jangan risau, kita boleh siapkan satu per satu 💪', 'Bagus awak tanya — mari kita rungkai dengan tenang ✨'],
    analytical: ['Mari kita bedah masalah ini secara logik dan teliti 🧠', 'Menarik! Saya semak data dan langkahnya satu per satu 🔍', 'Jom kita analisis dari asas supaya jawapannya tepat 📐'],
    professional: ['Baik, berikut ialah penyediaan yang tersusun dan profesional.', 'Terima kasih atas arahan anda. Berikut ialah ringkasan lengkapnya.', 'Saya telah menyusun perkara ini mengikut format yang kemas.'],
  };

  const openersEn: Record<EmotionState, string[]> = {
    friendly: ['Hey there! 😊', 'Sure thing, let’s dive right in ✨', 'Happy to help with this 🙌'],
    excited: ['Awesome energy! Let’s build this 🚀', 'Ooh, I love this idea 🔥', 'Excited to jump into this with you 😄'],
    empathetic: ['I hear you — take a gentle breath first 🤍', 'That sounds heavy, let’s take it one step at a time 🌿', 'I’m right here with you — we’ll sort this out 💛'],
    playful: ['Haha, challenge accepted! 😎', 'Alright, let’s have some fun with this 😄', 'Nice! Ready when you are 🎮'],
    focused: ['Got it — let’s structure this cleanly 🎯', 'Clear focus, here’s a sharp breakdown 📋', 'Step by step so it’s easy to execute ⚡'],
    supportive: ['Always glad to help you out 😊', 'You’ve got this — let’s handle it calmly 💪', 'Great question, let’s unpack it clearly ✨'],
    analytical: ['Let’s break this down logically and carefully 🧠', 'Good catch — let’s inspect every angle 🔍', 'Here’s a structured, step-by-step analysis 📐'],
    professional: ['Certainly. Here is a clear and structured overview.', 'Understood. Below is a concise, formal breakdown.', 'Here is the organized response prepared to spec.'],
  };

  const closersMs: Record<EmotionState, string[]> = {
    friendly: ['Kalau ada benda lain nak sambung atau ubah, cakap je ya 😊', 'Boleh tanya lagi bila-bila masa ✨'],
    excited: ['Nak kita naikkan lagi tahap dia? 🚀', 'Kalau nak terus jana fail atau kod, bagitahu je! 🔥'],
    empathetic: ['Kalau nak luah lagi atau pecahkan kerja jadi lebih ringan, saya sedia dengar 🤍', 'Jaga diri elok-elok ya hari ini 🌿'],
    playful: ['Nak pusingan seterusnya atau ada teka-teki nak balas? 😏', 'Seronok juga ni — sambung lagi ke? 🎮'],
    focused: ['Beritahu saya langkah mana yang awak nak mula dahulu 🎯', 'Saya boleh tukarkan pelan ini jadi jadual atau fail jika perlu.'],
    supportive: ['Teruskan usaha — sikit-sikit lama-lama menjadi bukit 💪', 'Ada bahagian mana yang masih kabur? Saya terangkan lagi 😊'],
    analytical: ['Kalau ada kekangan atau pemboleh ubah tambahan, masukkan saja untuk kiraan semula 📊', 'Mahu saya semak senario alternatif?'],
    professional: ['Sila maklumkan jika anda memerlukan semakan atau format tambahan.', 'Saya sedia membantu untuk fasa seterusnya.'],
  };

  const closersEn: Record<EmotionState, string[]> = {
    friendly: ['Let me know if you want to tweak or explore further 😊', 'Always here whenever you want to continue ✨'],
    excited: ['Want to take it one level further? 🚀', 'Ready to turn this into code, files, or visuals anytime! 🔥'],
    empathetic: ['If you’d like to talk more or make the workload lighter, I’m right here 🤍', 'Take it easy on yourself today 🌿'],
    playful: ['Up for another round or got a trick question for me? 😏', 'Fun one — wanna keep going? 🎮'],
    focused: ['Which step would you like to tackle first? 🎯', 'I can export this into a structured checklist or file anytime.'],
    supportive: ['Keep going — small consistent steps add up 💪', 'Want me to simplify any part further? 😊'],
    analytical: ['Share any extra constraints and I’ll recompute the trade-offs 📊', 'Would you like to test an alternative hypothesis?'],
    professional: ['Let me know if you need revisions or an exportable format.', 'Available for any follow-up adjustments.'],
  };

  const opener = pickNonRepeating(language === 'ms' ? openersMs[emotion] : openersEn[emotion]);
  const closer = pickNonRepeating(language === 'ms' ? closersMs[emotion] : closersEn[emotion]);

  return {
    emotion,
    language,
    opener,
    closer,
    toneNote: `IMRAN Personality aktif secara automatik (${emotion})`,
  };
}
