export interface CodeAnalysisResult {
  language: string;
  lines: number;
  issues: { severity: 'error' | 'warning' | 'info'; message: string }[];
  score: number;
  summary: string;
}

export function analyzeCode(code: string, language = 'javascript'): CodeAnalysisResult {
  const lines = code.split('\n').length;
  const issues: CodeAnalysisResult['issues'] = [];

  const pairs: Record<string, string> = { '(': ')', '{': '}', '[': ']' };
  const closers = new Set([')', '}', ']']);
  const stack: string[] = [];
  for (const ch of code) {
    if (pairs[ch]) stack.push(pairs[ch]);
    else if (closers.has(ch)) {
      if (stack.pop() !== ch) {
        issues.push({ severity: 'error', message: `Kurungan tidak sepadan dikesan berhampiran "${ch}".` });
        break;
      }
    }
  }
  if (stack.length > 0) {
    issues.push({ severity: 'error', message: `Terdapat ${stack.length} kurungan yang belum ditutup.` });
  }

  if (/\beval\s*\(/.test(code)) {
    issues.push({ severity: 'error', message: 'Elakkan `eval()` kerana berisiko tinggi untuk suntikan kod (code injection).' });
  }
  if (/new\s+Function\s*\(/.test(code)) {
    issues.push({ severity: 'error', message: 'Elakkan `new Function()` — gunakan fungsi berparameter selamat.' });
  }
  if (/innerHTML\s*=|dangerouslySetInnerHTML/.test(code)) {
    issues.push({ severity: 'warning', message: 'Penggunaan `innerHTML` / `dangerouslySetInnerHTML` berisiko XSS jika input tidak disanitasi.' });
  }
  if (/child_process|execSync/.test(code)) {
    issues.push({ severity: 'warning', message: 'Arahan sistem (`child_process`) mesti dihadkan dan divalidasi dengan ketat.' });
  }
  if (/(api[_-]?key|secret|password)\s*[:=]\s*['"][^'"]{8,}['"]/i.test(code)) {
    issues.push({ severity: 'warning', message: 'Kemungkinan kunci atau kata laluan ditulis terus dalam kod. Simpan dalam pemboleh ubah persekitaran.' });
  }
  if (/var\s+\w+/.test(code) && /javascript|typescript|js|ts/i.test(language)) {
    issues.push({ severity: 'info', message: 'Pertimbangkan menggunakan `const` atau `let` berbanding `var`.' });
  }
  if (/console\.log\(/.test(code)) {
    issues.push({ severity: 'info', message: 'Terdapat `console.log()` — buang atau ganti sebelum pelancaran produksi.' });
  }

  const penalty = issues.reduce((acc, i) => acc + (i.severity === 'error' ? 25 : i.severity === 'warning' ? 12 : 3), 0);
  const score = Math.max(10, 100 - penalty);

  return {
    language,
    lines,
    issues,
    score,
    summary:
      issues.length === 0
        ? `Kod ${language} (${lines} baris) kelihatan kemas tanpa isu sintaks atau keselamatan asas yang dikesan.`
        : `Dikesan ${issues.length} catatan pada ${lines} baris kod ${language} (skor kualiti: ${score}/100).`,
  };
}

interface ParsedTheme {
  bg: string;
  surface: string;
  accent: string;
  accentSoft: string;
  text: string;
  muted: string;
  border: string;
  labelMs: string;
}

function parseRequestedTheme(prompt: string): ParsedTheme {
  const l = prompt.toLowerCase();
  if (/(biru|blue|ocean)/.test(l)) {
    return { bg: '#070c14', surface: '#101a2b', accent: '#2563eb', accentSoft: '#93c5fd', text: '#eff6ff', muted: '#94a3b8', border: '#1e3a5f', labelMs: 'Hitam + Biru' };
  }
  if (/(hijau|green|emerald)/.test(l)) {
    return { bg: '#07110d', surface: '#0f1f18', accent: '#059669', accentSoft: '#6ee7b7', text: '#ecfdf5', muted: '#94a3b8', border: '#1e3a2f', labelMs: 'Hitam + Hijau' };
  }
  if (/(merah|red|rose|crimson)/.test(l)) {
    return { bg: '#110709', surface: '#1f1014', accent: '#e11d48', accentSoft: '#fda4af', text: '#fff1f2', muted: '#a1a1aa', border: '#4c1d2e', labelMs: 'Hitam + Merah' };
  }
  if (/(emas|gold|kuning|amber)/.test(l)) {
    return { bg: '#0e0b06', surface: '#1b160c', accent: '#d97706', accentSoft: '#fcd34d', text: '#fffbeb', muted: '#a8a29e', border: '#453517', labelMs: 'Hitam + Emas' };
  }
  if (/(putih|cerah|light theme|tema cerah)/.test(l)) {
    return { bg: '#f8fafc', surface: '#ffffff', accent: '#7c3aed', accentSoft: '#5b21b6', text: '#0f172a', muted: '#475569', border: '#e2e8f0', labelMs: 'Cerah + Ungu' };
  }
  return { bg: '#09090d', surface: '#151420', accent: '#7c3aed', accentSoft: '#c4b5fd', text: '#f2f1f7', muted: '#a19bb5', border: '#2e2745', labelMs: 'Hitam + Ungu' };
}

export function generateCodeTemplate(prompt: string, lang: 'ms' | 'en'): {
  language: 'html' | 'javascript';
  title: string;
  code: string;
  explanation: string;
  specs: string[];
} {
  const lower = prompt.toLowerCase();
  const theme = parseRequestedTheme(prompt);

  // 1. World Radio App (with automatic sleep timer & global station switcher)
  if (/(radio|stesen|fm|siaran)/.test(lower)) {
    const hasSleep = /(tidur|sleep|timer|pemasa|automatik)/.test(lower) || true;
    const specs = [
      `Tema: ${theme.labelMs}`,
      'Stesen radio dunia (Malaysia, Indonesia, UK, Jepun, AS) + enjin bunyi ambient tempatan jika strim luar disekat',
      hasSleep ? 'Pemasa tidur automatik (1, 15, 30, 60 minit) dengan kiraan detik hidup' : 'Kawalan main/jeda & kelantangan',
      'Carian & tapisan negara/genre secara langsung',
    ];
    return {
      language: 'html',
      title: lang === 'ms' ? 'Radio Dunia IMRAN (Tidur Automatik)' : 'IMRAN World Radio (Auto Sleep)',
      specs,
      explanation:
        lang === 'ms'
          ? `Saya faham keseluruhan keperluan awak dan membina **Aplikasi Radio Dunia** lengkap:\n${specs.map((s) => `- ${s}`).join('\n')}\n\n*Nota jujur: Jika pelayar/rangkaian menyekat strim audio luar (CORS), aplikasi otomatis menyediakan nada ambient santai Web Audio supaya pemain tetap boleh diuji.*`
          : `I built a complete **World Radio App** matching your specs:\n${specs.map((s) => `- ${s}`).join('\n')}\n\n*Note: If a remote radio stream is blocked by browser CORS/network rules, a local Web Audio ambient fallback keeps playback testable.*`,
      code: `<!doctype html>
<html lang="ms">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<style>
  * { box-sizing:border-box; }
  body { margin:0; font-family:system-ui,-apple-system,sans-serif; background:${theme.bg}; color:${theme.text}; padding:16px; min-height:100vh; }
  .app { max-width:560px; margin:0 auto; background:${theme.surface}; border:1px solid ${theme.border}; border-radius:20px; padding:18px; display:flex; flex-direction:column; gap:14px; }
  .top { display:flex; justify-content:space-between; align-items:center; gap:10px; }
  h1 { margin:0; font-size:18px; }
  .sub { font-size:12px; color:${theme.muted}; }
  input[type=search] { width:100%; padding:10px 12px; border-radius:12px; border:1px solid ${theme.border}; background:${theme.bg}; color:${theme.text}; font-size:13px; }
  .list { display:grid; grid-template-columns:1fr; gap:8px; max-height:210px; overflow:auto; }
  .station { display:flex; justify-content:space-between; align-items:center; padding:10px 12px; border-radius:12px; border:1px solid ${theme.border}; background:${theme.bg}; color:${theme.text}; cursor:pointer; text-align:left; }
  .station.active { border-color:${theme.accent}; background:${theme.accent}22; }
  .name { font-weight:600; font-size:13px; }
  .meta { font-size:11px; color:${theme.muted}; }
  .controls { display:flex; flex-wrap:wrap; align-items:center; gap:10px; padding-top:8px; border-top:1px solid ${theme.border}; }
  button.primary { background:${theme.accent}; color:#fff; border:0; border-radius:12px; padding:10px 16px; font-weight:600; font-size:13px; cursor:pointer; }
  select { background:${theme.bg}; color:${theme.text}; border:1px solid ${theme.border}; border-radius:10px; padding:8px; font-size:12px; }
  .sleep { margin-left:auto; font-size:12px; color:${theme.accentSoft}; font-variant-numeric:tabular-nums; }
  .vol { display:flex; align-items:center; gap:8px; width:100%; font-size:12px; color:${theme.muted}; }
  .vol input { flex:1; accent-color:${theme.accent}; }
  .status { font-size:11px; color:${theme.muted}; min-height:16px; }
</style>
</head>
<body>
<div class="app">
  <div class="top">
    <div>
      <h1>IMRAN Radio Dunia</h1>
      <div class="sub" id="nowPlaying">Pilih stesen untuk mula mendengar</div>
    </div>
    <span class="sub">${theme.labelMs}</span>
  </div>

  <input type="search" id="search" placeholder="Cari negara atau genre (cth: Malaysia, Jazz, Lo-Fi, UK)..." />
  <div class="list" id="list"></div>

  <div class="controls">
    <button class="primary" id="playBtn">Main</button>
    <select id="sleepSel" aria-label="Pemasa tidur automatik">
      <option value="0">Tidur Automatik: Mati</option>
      <option value="1">1 minit (uji pantas)</option>
      <option value="15">15 minit</option>
      <option value="30">30 minit</option>
      <option value="60">60 minit</option>
    </select>
    <span class="sleep" id="sleepDisp"></span>
  </div>

  <label class="vol">Kelantangan <input type="range" id="vol" min="0" max="1" step="0.05" value="0.7" /></label>
  <div class="status" id="status">Sedia · Tekan stesen kemudian klik Main.</div>
</div>

<script>
const STATIONS = [
  { name: 'Radio Klasik Malaysia (Ambient Sim)', region: 'Malaysia', genre: 'Nostalgia', freq: 174.6, url: '' },
  { name: 'SomaFM Groove Salad', region: 'Global / AS', genre: 'Chillout', freq: 220, url: 'https://ice1.somafm.com/groovesalad-128-mp3' },
  { name: 'SomaFM Drone Zone', region: 'Global / AS', genre: 'Ambient', freq: 130.8, url: 'https://ice1.somafm.com/dronezone-128-mp3' },
  { name: 'Radio Paradise (Mix)', region: 'Global / UK', genre: 'Indie & Eclectic', freq: 196, url: 'https://stream.radioparadise.com/mp3-128' },
  { name: 'Jazz24 Live', region: 'Global / AS', genre: 'Jazz', freq: 246.9, url: 'https://live.wostreaming.net/direct/ppm-jazz24mp3-ibc1' },
  { name: 'Lo-Fi Malam (Sintesis Tempatan)', region: 'Jepun / Asia', genre: 'Lo-Fi Fokus', freq: 164.8, url: '' }
];

let selected = STATIONS[0];
let playing = false;
let audio = new Audio();
audio.volume = 0.7;
let actx = null, osc = null, gain = null;
let sleepTimer = null, sleepLeft = 0;

const listEl = document.getElementById('list');
const nowEl = document.getElementById('nowPlaying');
const playBtn = document.getElementById('playBtn');
const statusEl = document.getElementById('status');
const sleepDisp = document.getElementById('sleepDisp');

function renderList(filter = '') {
  const q = filter.toLowerCase();
  listEl.innerHTML = '';
  STATIONS.filter(s => (s.name + ' ' + s.region + ' ' + s.genre).toLowerCase().includes(q)).forEach(s => {
    const btn = document.createElement('button');
    btn.className = 'station' + (s.name === selected.name ? ' active' : '');
    const left = document.createElement('div');
    const nm = document.createElement('div'); nm.className = 'name'; nm.textContent = s.name;
    const mt = document.createElement('div'); mt.className = 'meta'; mt.textContent = s.region + ' · ' + s.genre;
    left.append(nm, mt);
    const badge = document.createElement('span'); badge.className = 'meta'; badge.textContent = s.url ? 'Strim' : 'Lokal';
    btn.append(left, badge);
    btn.onclick = () => { selected = s; renderList(document.getElementById('search').value); if (playing) startAudio(); else nowEl.textContent = s.name; };
    listEl.appendChild(btn);
  });
}

function stopSynth() {
  if (osc) { try { osc.stop(); } catch {} osc = null; }
  if (actx) { actx.close().catch(() => {}); actx = null; }
}

function startSynthFallback() {
  stopSynth();
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  actx = new Ctx();
  osc = actx.createOscillator();
  gain = actx.createGain();
  osc.type = 'sine';
  osc.frequency.value = selected.freq || 196;
  gain.gain.value = Number(document.getElementById('vol').value) * 0.08;
  osc.connect(gain); gain.connect(actx.destination);
  osc.start();
}

function stopAll(msg) {
  playing = false;
  audio.pause();
  stopSynth();
  playBtn.textContent = 'Main';
  statusEl.textContent = msg || 'Dihentikan.';
}

async function startAudio() {
  stopSynth();
  audio.pause();
  playing = true;
  playBtn.textContent = 'Henti';
  nowEl.textContent = selected.name + ' (' + selected.region + ')';
  if (!selected.url) {
    startSynthFallback();
    statusEl.textContent = 'Memainkan audio ambient tempatan (bebas CORS).';
    return;
  }
  statusEl.textContent = 'Menyambung ke strim radio dunia...';
  audio.src = selected.url;
  try {
    await audio.play();
    statusEl.textContent = 'Strim langsung aktif.';
  } catch {
    startSynthFallback();
    statusEl.textContent = 'Strim luar disekat oleh pelayar — bertukar ke audio ambient tempatan.';
  }
}

playBtn.onclick = () => playing ? stopAll('Radio dihentikan.') : startAudio();
document.getElementById('search').oninput = e => renderList(e.target.value);
document.getElementById('vol').oninput = e => {
  const v = Number(e.target.value);
  audio.volume = v;
  if (gain) gain.gain.value = v * 0.08;
};
document.getElementById('sleepSel').onchange = e => {
  if (sleepTimer) { clearInterval(sleepTimer); sleepTimer = null; }
  const mins = Number(e.target.value);
  if (!mins) { sleepDisp.textContent = ''; return; }
  sleepLeft = mins * 60;
  const tick = () => {
    const m = Math.floor(sleepLeft / 60), s = String(sleepLeft % 60).padStart(2, '0');
    sleepDisp.textContent = 'Tutup dalam ' + m + ':' + s;
    if (sleepLeft <= 0) {
      clearInterval(sleepTimer); sleepTimer = null;
      sleepDisp.textContent = 'Mod tidur aktif';
      stopAll('Radio dimatikan automatik oleh pemasa tidur.');
    }
    sleepLeft--;
  };
  tick();
  sleepTimer = setInterval(tick, 1000);
};

renderList();
</script>
</body>
</html>`,
    };
  }

  // 2. Pomodoro / Focus Timer
  if (/(pomodoro|pemasa|timer|fokus)/.test(lower)) {
    const specs = [`Tema: ${theme.labelMs}`, 'Sesi Fokus (25 min) & Rehat (5 min)', 'Bunyi loceng Web Audio automatik', 'Kiraan sesi selesai'];
    return {
      language: 'html',
      title: lang === 'ms' ? 'Pemasa Pomodoro IMRAN' : 'IMRAN Pomodoro Timer',
      specs,
      explanation: lang === 'ms' ? 'Pemasa fokus Pomodoro siap dipakai terus dalam sandbox — lengkap dengan loceng Web Audio!' : 'Interactive Pomodoro focus timer with Web Audio completion chime.',
      code: `<!doctype html><html><head><style>
body{margin:0;background:${theme.bg};color:${theme.text};font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100vh}
.card{background:${theme.surface};border:1px solid ${theme.border};border-radius:22px;padding:28px;text-align:center;width:300px}
.time{font-size:48px;font-weight:700;font-variant-numeric:tabular-nums;margin:14px 0;color:${theme.accentSoft}}
.row{display:flex;gap:8px;justify-content:center}
button{padding:10px 16px;border:0;border-radius:12px;background:${theme.accent};color:#fff;font-weight:600;cursor:pointer}
button.alt{background:${theme.bg};border:1px solid ${theme.border};color:${theme.text}}
.sub{font-size:12px;color:${theme.muted}}
</style></head><body><div class="card">
<div class="sub" id="mode">Sesi Fokus · 25 minit</div>
<div class="time" id="t">25:00</div>
<div class="row"><button id="go">Mula</button><button class="alt" id="rst">Reset</button></div>
<p class="sub">Sesi selesai: <b id="cnt">0</b></p>
</div><script>
let sec=1500,run=false,iv=null,cnt=0,isBreak=false;
const t=document.getElementById('t'),go=document.getElementById('go'),m=document.getElementById('mode');
function draw(){t.textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');}
function beep(){try{const c=new AudioContext(),o=c.createOscillator(),g=c.createGain();o.frequency.value=660;g.gain.value=0.1;o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+0.35);}catch{}}
go.onclick=()=>{if(run){clearInterval(iv);run=false;go.textContent='Mula';return;}run=true;go.textContent='Jeda';iv=setInterval(()=>{sec--;if(sec<=0){beep();if(!isBreak){cnt++;document.getElementById('cnt').textContent=cnt;isBreak=true;sec=300;m.textContent='Masa Rehat · 5 minit';}else{isBreak=false;sec=1500;m.textContent='Sesi Fokus · 25 minit';}}draw();},1000);};
document.getElementById('rst').onclick=()=>{clearInterval(iv);run=false;isBreak=false;sec=1500;go.textContent='Mula';m.textContent='Sesi Fokus · 25 minit';draw();};
</script></body></html>`,
    };
  }

  // 3. Persistent To-Do / Task Manager
  if (/(todo|to-do|senarai tugasan|task manager|pengurus tugasan)/.test(lower)) {
    const specs = [`Tema: ${theme.labelMs}`, 'Tambah, tanda siap & padam tugasan', 'Disimpan automatik dalam localStorage'];
    return {
      language: 'html',
      title: lang === 'ms' ? 'Pengurus Tugasan IMRAN' : 'IMRAN Task Manager',
      specs,
      explanation: lang === 'ms' ? 'Aplikasi senarai tugasan moden yang menyimpan data secara automatik dalam pelayar.' : 'Modern task manager with automatic browser persistence.',
      code: `<!doctype html><html><head><style>
*{box-sizing:border-box}body{margin:0;background:${theme.bg};color:${theme.text};font-family:system-ui,sans-serif;padding:20px}
.box{max-width:460px;margin:0 auto;background:${theme.surface};border:1px solid ${theme.border};border-radius:18px;padding:18px}
form{display:flex;gap:8px;margin-bottom:12px}input{flex:1;padding:10px;border-radius:10px;border:1px solid ${theme.border};background:${theme.bg};color:${theme.text}}
button{padding:10px 14px;border:0;border-radius:10px;background:${theme.accent};color:#fff;font-weight:600;cursor:pointer}
.item{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:10px;background:${theme.bg};margin-bottom:6px;border:1px solid ${theme.border}}
.done span{text-decoration:line-through;color:${theme.muted}}.item span{flex:1;font-size:13px}.del{background:transparent;color:#fb7185;padding:2px 6px}
</style></head><body><div class="box"><h2 style="margin:0 0 12px;font-size:18px">Senarai Tugasan</h2>
<form id="f"><input id="inp" placeholder="Tambah tugasan baharu..." required /><button>Tambah</button></form>
<div id="ls"></div></div><script>
let items=JSON.parse(localStorage.getItem('imran_todos')||'[]');
const ls=document.getElementById('ls');
function save(){localStorage.setItem('imran_todos',JSON.stringify(items));draw();}
function draw(){ls.innerHTML='';items.forEach((it,i)=>{const d=document.createElement('div');d.className='item'+(it.done?' done':'');const cb=document.createElement('input');cb.type='checkbox';cb.checked=it.done;cb.onchange=()=>{items[i].done=cb.checked;save();};const sp=document.createElement('span');sp.textContent=it.text;const x=document.createElement('button');x.className='del';x.textContent='Padam';x.onclick=()=>{items.splice(i,1);save();};d.append(cb,sp,x);ls.appendChild(d);});}
document.getElementById('f').onsubmit=e=>{e.preventDefault();const v=document.getElementById('inp').value.trim();if(v){items.unshift({text:v,done:false});document.getElementById('inp').value='';save();}};
draw();
</script></body></html>`,
    };
  }

  // 4. Safe Calculator (no eval)
  if (/(kalkulator|calculator)/.test(lower)) {
    return {
      language: 'html',
      title: lang === 'ms' ? 'Kalkulator Interaktif IMRAN' : 'IMRAN Interactive Calculator',
      specs: [`Tema: ${theme.labelMs}`, 'Penghurai matematik selamat tanpa eval()'],
      explanation:
        lang === 'ms'
          ? `Ini kalkulator web lengkap bertema **${theme.labelMs}** tanpa \`eval()\` — selamat dijalankan terus dalam sandbox di bawah!`
          : `Here is a complete **${theme.labelMs}** web calculator without \`eval()\`, runnable directly in the sandbox below!`,
      code: `<!doctype html>
<html>
<head>
<style>
  body { margin:0; font-family: system-ui, sans-serif; background:${theme.bg}; color:${theme.text}; display:grid; place-items:center; min-height:100vh; }
  .calc { background:${theme.surface}; padding:18px; border-radius:18px; border:1px solid ${theme.border}; width:260px; }
  .disp { background:${theme.bg}; padding:14px; border-radius:12px; text-align:right; font-size:26px; font-variant-numeric:tabular-nums; margin-bottom:12px; overflow:hidden; }
  .grid { display:grid; grid-template-columns:repeat(4,1fr); gap:8px; }
  button { padding:14px 0; border-radius:10px; border:1px solid ${theme.border}; background:${theme.bg}; color:${theme.text}; font-size:16px; cursor:pointer; }
  button.op { background:${theme.accent}; color:#fff; border:0; }
  button:active { transform:scale(0.96); }
</style>
</head>
<body>
<div class="calc">
  <div class="disp" id="d">0</div>
  <div class="grid">
    <button onclick="clr()">C</button><button onclick="add('(')">(</button><button onclick="add(')')">)</button><button class="op" onclick="add('/')">÷</button>
    <button onclick="add('7')">7</button><button onclick="add('8')">8</button><button onclick="add('9')">9</button><button class="op" onclick="add('*')">×</button>
    <button onclick="add('4')">4</button><button onclick="add('5')">5</button><button onclick="add('6')">6</button><button class="op" onclick="add('-')">−</button>
    <button onclick="add('1')">1</button><button onclick="add('2')">2</button><button onclick="add('3')">3</button><button class="op" onclick="add('+')">+</button>
    <button onclick="add('0')">0</button><button onclick="add('.')">.</button><button onclick="del()">⌫</button><button class="op" onclick="eq()">=</button>
  </div>
</div>
<script>
  let cur = '';
  const d = document.getElementById('d');
  function render(){ d.textContent = cur || '0'; }
  function add(x){ cur += x; render(); }
  function clr(){ cur = ''; render(); }
  function del(){ cur = cur.slice(0,-1); render(); }
  function eq(){
    try {
      const safe = cur.replace(/[^0-9+\\-*/().]/g,'');
      const tokens = safe.match(/\\d+(\\.\\d+)?|[+\\-*/()]/g) || [];
      let i = 0;
      function expr(){ let v = term(); while(tokens[i]==='+'||tokens[i]==='-'){ const op=tokens[i++]; const r=term(); v=op==='+'?v+r:v-r; } return v; }
      function term(){ let v = atom(); while(tokens[i]==='*'||tokens[i]==='/'){ const op=tokens[i++]; const r=atom(); v=op==='*'?v*r:v/r; } return v; }
      function atom(){ if(tokens[i]==='('){ i++; const v=expr(); i++; return v; } return parseFloat(tokens[i++]||'0'); }
      const res = expr();
      cur = Number.isFinite(res) ? String(Number(res.toPrecision(10))) : 'Ralat';
    } catch { cur = 'Ralat'; }
    render();
  }
</script>
</body>
</html>`,
    };
  }

  // 5. Star Catcher Mini Game
  if (/(game|permainan|snake|pong|tangkap)/.test(lower)) {
    return {
      language: 'html',
      title: lang === 'ms' ? 'Permainan Tangkap Bintang IMRAN' : 'IMRAN Star Catcher Mini Game',
      specs: [`Tema: ${theme.labelMs}`, 'Permainan HTML5 Canvas dengan skor langsung'],
      explanation:
        lang === 'ms'
          ? `Permainan mini HTML5 Canvas bertema **${theme.labelMs}** yang boleh dimainkan terus dalam tetingkap sandbox selamat di bawah!`
          : `A lightweight **${theme.labelMs}** HTML5 Canvas mini game you can play right inside the sandbox below!`,
      code: `<!doctype html>
<html>
<head>
<style>
  body { margin:0; background:${theme.bg}; color:${theme.text}; font-family:system-ui,sans-serif; display:flex; flex-direction:column; align-items:center; justify-content:center; height:100vh; }
  canvas { background:${theme.surface}; border:1px solid ${theme.border}; border-radius:14px; cursor:crosshair; }
  .hud { margin-bottom:8px; font-size:14px; }
</style>
</head>
<body>
  <div class="hud">Skor: <b id="sc">0</b> · Klik sasaran sebelum hilang!</div>
  <canvas id="c" width="380" height="220"></canvas>
  <script>
    const c = document.getElementById('c'), ctx = c.getContext('2d');
    let score = 0, x = 190, y = 110, r = 20, t = 0;
    function move(){ x = 32 + Math.random()*(c.width-64); y = 32 + Math.random()*(c.height-64); r = 16 + Math.random()*12; }
    c.addEventListener('click', e => {
      const b = c.getBoundingClientRect();
      const dx = (e.clientX - b.left) - x, dy = (e.clientY - b.top) - y;
      if (Math.hypot(dx, dy) <= r + 4) { score++; document.getElementById('sc').textContent = score; move(); }
    });
    function loop(){
      ctx.clearRect(0,0,c.width,c.height);
      t += 0.08;
      ctx.beginPath(); ctx.arc(x, y, r + Math.sin(t)*2.5, 0, Math.PI*2);
      ctx.fillStyle = '${theme.accent}'; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = '${theme.accentSoft}'; ctx.stroke();
      requestAnimationFrame(loop);
    }
    move(); loop();
  </script>
</body>
</html>`,
    };
  }

  return {
    language: 'html',
    title: lang === 'ms' ? `Halaman Web IMRAN (${theme.labelMs})` : `IMRAN Starter Web Page (${theme.labelMs})`,
    specs: [`Tema: ${theme.labelMs}`, 'Reka bentuk responsif moden'],
    explanation:
      lang === 'ms'
        ? `Saya sediakan templat halaman web moden bertema **${theme.labelMs}** yang boleh terus dipratonton.`
        : `I built a sleek **${theme.labelMs}** web starter template ready for instant preview.`,
    code: `<!doctype html>
<html>
<head>
<style>
  body { margin:0; font-family:system-ui,sans-serif; background:${theme.bg}; color:${theme.text}; padding:28px; }
  .hero { max-width:520px; margin:0 auto; padding:28px; border-radius:20px; background:${theme.surface}; border:1px solid ${theme.border}; }
  h1 { margin:0 0 8px; font-size:26px; }
  p { color:${theme.muted}; line-height:1.6; }
  button { margin-top:14px; padding:10px 18px; border:0; border-radius:10px; background:${theme.accent}; color:#fff; font-weight:600; cursor:pointer; }
</style>
</head>
<body>
  <div class="hero">
    <h1>Projek Baharu Anda</h1>
    <p>Templat ini dijana oleh IMRAN Code Engine (${theme.labelMs}) tanpa kebergantungan kepada API pihak ketiga.</p>
    <button onclick="this.textContent='Berjaya diaktifkan!'">Cuba Klik</button>
  </div>
</body>
</html>`,
  };
}
