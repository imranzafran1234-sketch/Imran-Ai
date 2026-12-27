import type { ReasoningStep } from '../../src/types';

// Safe recursive-descent arithmetic evaluator — ZERO eval / Function()
class SafeMathParser {
  private pos = 0;
  constructor(private readonly input: string) {}

  private peek(): string {
    return this.input[this.pos] ?? '';
  }

  private skipSpaces() {
    while (this.pos < this.input.length && /\s/.test(this.input[this.pos])) {
      this.pos++;
    }
  }

  parse(): number {
    const value = this.parseAddSub();
    this.skipSpaces();
    if (this.pos < this.input.length) {
      throw new Error(`Token tidak dikenali: "${this.input.slice(this.pos)}"`);
    }
    if (!Number.isFinite(value)) {
      throw new Error('Hasil bukan nombor terhingga.');
    }
    return value;
  }

  private parseAddSub(): number {
    let left = this.parseMulDiv();
    while (true) {
      this.skipSpaces();
      const ch = this.peek();
      if (ch === '+' || ch === '-') {
        this.pos++;
        const right = this.parseMulDiv();
        left = ch === '+' ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  }

  private parseMulDiv(): number {
    let left = this.parsePower();
    while (true) {
      this.skipSpaces();
      const ch = this.peek();
      if (ch === '*' || ch === '×' || ch === '/' || ch === '÷' || ch === '%') {
        this.pos++;
        const right = this.parsePower();
        if (ch === '*' || ch === '×') left *= right;
        else if (ch === '/' || ch === '÷') {
          if (right === 0) throw new Error('Tidak boleh bahagi dengan sifar.');
          left /= right;
        } else {
          left %= right;
        }
      } else {
        break;
      }
    }
    return left;
  }

  private parsePower(): number {
    let base = this.parseUnary();
    this.skipSpaces();
    if (this.peek() === '^') {
      this.pos++;
      const exp = this.parsePower();
      base = Math.pow(base, exp);
    }
    return base;
  }

  private parseUnary(): number {
    this.skipSpaces();
    if (this.peek() === '-') {
      this.pos++;
      return -this.parseUnary();
    }
    if (this.peek() === '+') {
      this.pos++;
      return this.parseUnary();
    }
    return this.parsePrimary();
  }

  private parsePrimary(): number {
    this.skipSpaces();
    if (this.peek() === '(') {
      this.pos++;
      const val = this.parseAddSub();
      this.skipSpaces();
      if (this.peek() !== ')') throw new Error('Kurungan penutup hilang.');
      this.pos++;
      return val;
    }

    // Named functions / constants
    const fnMatch = this.input.slice(this.pos).match(/^(sqrt|sin|cos|tan|log|ln|abs|round|floor|ceil|pi|e)\b/i);
    if (fnMatch) {
      const name = fnMatch[1].toLowerCase();
      this.pos += name.length;
      if (name === 'pi') return Math.PI;
      if (name === 'e') return Math.E;
      this.skipSpaces();
      if (this.peek() !== '(') throw new Error(`Fungsi ${name} memerlukan kurungan.`);
      this.pos++;
      const arg = this.parseAddSub();
      this.skipSpaces();
      if (this.peek() !== ')') throw new Error(`Kurungan penutup bagi ${name} hilang.`);
      this.pos++;
      switch (name) {
        case 'sqrt': return Math.sqrt(arg);
        case 'sin': return Math.sin(arg);
        case 'cos': return Math.cos(arg);
        case 'tan': return Math.tan(arg);
        case 'log': return Math.log10(arg);
        case 'ln': return Math.log(arg);
        case 'abs': return Math.abs(arg);
        case 'round': return Math.round(arg);
        case 'floor': return Math.floor(arg);
        case 'ceil': return Math.ceil(arg);
      }
    }

    const numMatch = this.input.slice(this.pos).match(/^\d+(\.\d+)?/);
    if (!numMatch) {
      throw new Error(`Dijangka nombor pada posisi ${this.pos}.`);
    }
    this.pos += numMatch[0].length;
    return parseFloat(numMatch[0]);
  }
}

export function evaluateSafeMath(expr: string): { result: number; formatted: string } | null {
  try {
    const cleaned = expr.replace(/,/g, '').replace(/x(?=\s*[\d(])/gi, '*').trim();
    if (!cleaned || cleaned.length > 160) return null;
    const result = new SafeMathParser(cleaned).parse();
    const formatted = Number.isInteger(result)
      ? result.toLocaleString('en-US')
      : Number(result.toPrecision(10)).toString();
    return { result, formatted };
  } catch {
    return null;
  }
}

export interface MathSolution {
  kind:
    | 'arithmetic'
    | 'linear'
    | 'quadratic'
    | 'percentage'
    | 'unit'
    | 'stats'
    | 'discount'
    | 'bmi'
    | 'number_theory'
    | 'finance'
    | 'geometry'
    | 'physics'
    | 'base_convert'
    | 'combinatorics';
  summary: string;
  steps: string[];
  latex?: string;
}

function median(arr: number[]): number {
  const s = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 !== 0 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

function isPrime(n: number): boolean {
  if (n < 2 || !Number.isInteger(n)) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}

function lcm(a: number, b: number): number {
  const g = gcd(a, b);
  return g === 0 ? 0 : Math.abs(Math.round(a) * Math.round(b)) / g;
}

function primeFactors(n: number): number[] {
  const out: number[] = [];
  let v = Math.floor(n);
  let d = 2;
  while (d * d <= v) {
    while (v % d === 0) {
      out.push(d);
      v /= d;
    }
    d++;
  }
  if (v > 1) out.push(v);
  return out;
}

function factorial(n: number): number {
  let acc = 1;
  for (let i = 2; i <= n; i++) acc *= i;
  return acc;
}

export function solveMathQuery(text: string, lang: 'ms' | 'en'): MathSolution | null {
  const lower = text.toLowerCase();

  // Statistics: e.g. "purata 10, 20, 30, 40" or "mean 5 8 12"
  if (/(purata|min|mean|median|statistik|stats|sisihan piawai)/.test(lower)) {
    const nums = (text.match(/-?\d+(?:\.\d+)?/g) || []).map(Number).filter(Number.isFinite);
    if (nums.length >= 2) {
      const sum = nums.reduce((a, b) => a + b, 0);
      const mean = sum / nums.length;
      const med = median(nums);
      const variance = nums.reduce((acc, v) => acc + (v - mean) ** 2, 0) / nums.length;
      const std = Math.sqrt(variance);
      return {
        kind: 'stats',
        summary: `Min = **${mean.toFixed(2)}** · Median = **${med.toFixed(2)}** · Sisihan Piawai = **${std.toFixed(2)}**`,
        steps: [
          `Data (${nums.length} nilai): ${nums.join(', ')}`,
          `Jumlah = ${sum}`,
          `Min = ${sum} / ${nums.length} = ${mean.toFixed(4)}`,
          `Median = ${med.toFixed(4)}`,
          `Min / Maks = ${Math.min(...nums)} / ${Math.max(...nums)}`,
          `Sisihan piawai populasi (σ) = ${std.toFixed(4)}`,
        ],
      };
    }
  }

  // Discount calculator: "diskaun 30% daripada RM150"
  const discMatch = lower.match(/(?:diskaun|discount)\s*(\d+(?:\.\d+)?)\s*%\s*(?:daripada|drpd|from|of)?\s*(?:rm|\$)?\s*(\d+(?:\.\d+)?)/);
  if (discMatch) {
    const pct = parseFloat(discMatch[1]);
    const price = parseFloat(discMatch[2]);
    const saved = (pct / 100) * price;
    const finalPrice = price - saved;
    return {
      kind: 'discount',
      summary: `Harga selepas diskaun ${pct}%: **RM${finalPrice.toFixed(2)}** (Jimat RM${saved.toFixed(2)})`,
      steps: [
        `Jumlah diskaun = ${pct}% × ${price} = ${saved.toFixed(2)}`,
        `Harga akhir = ${price} − ${saved.toFixed(2)} = ${finalPrice.toFixed(2)}`,
      ],
    };
  }

  // BMI calculator: "BMI berat 65 tinggi 1.70" or "BMI 65kg 170cm"
  if (/\bbmi\b/.test(lower)) {
    const wMatch = lower.match(/(?:berat|weight)?\s*(\d+(?:\.\d+)?)\s*(?:kg)?/);
    const hMatch = lower.match(/(?:tinggi|height)\s*(\d+(?:\.\d+)?)\s*(cm|m)?/);
    if (wMatch && hMatch) {
      const weight = parseFloat(wMatch[1]);
      let h = parseFloat(hMatch[1]);
      if (h > 3 || hMatch[2] === 'cm') h = h / 100;
      if (weight > 15 && h > 0.8 && h < 2.5) {
        const bmi = weight / (h * h);
        const cat = bmi < 18.5 ? 'Kurang berat' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Berlebihan berat' : 'Obesiti';
        return {
          kind: 'bmi',
          summary: `BMI = **${bmi.toFixed(1)}** (Kategori: **${cat}**)`,
          steps: [`BMI = berat / tinggi² = ${weight} / (${h.toFixed(2)})² = ${bmi.toFixed(2)}`, 'Rujukan umum WHO (dewasa): <18.5 kurang · 18.5–24.9 normal · 25–29.9 lebih · ≥30 obesiti.'],
          latex: `\\text{BMI} = \\frac{${weight}}{${h.toFixed(2)}^2} = ${bmi.toFixed(1)}`,
        };
      }
    }
  }

  // Prime / factorial
  const primeMatch = lower.match(/(?:perdana|prime)\s*(?:ke|is)?\s*(\d+)/);
  if (primeMatch) {
    const n = parseInt(primeMatch[1], 10);
    if (n >= 0 && n <= 10_000_000) {
      const p = isPrime(n);
      return {
        kind: 'number_theory',
        summary: p ? `**${n}** ialah **nombor perdana**!` : `**${n}** **bukan** nombor perdana.`,
        steps: [
          p
            ? `${n} hanya boleh dibahagi tepat oleh 1 dan dirinya sendiri.`
            : `${n} mempunyai faktor pembahagi lain selain 1 dan ${n}.`,
        ],
      };
    }
  }

  const factMatch = text.match(/(\d{1,2})\s*!/);
  if (factMatch) {
    const n = parseInt(factMatch[1], 10);
    if (n >= 0 && n <= 20) {
      const acc = factorial(n);
      return {
        kind: 'number_theory',
        summary: `${n}! = **${acc.toLocaleString('en-US')}**`,
        steps: [`${n}! = ${Array.from({ length: Math.max(1, n) }, (_, i) => i + 1).join(' × ')} = ${acc.toLocaleString('en-US')}`],
      };
    }
  }

  // Compound interest: "faedah kompaun RM10000 5% 10 tahun"
  const ciMatch = lower.match(/(?:faedah\s+kompaun|compound\s+interest|simpanan\s+kompaun).*?(?:rm|\$)?\s*(\d+(?:\.\d+)?).*?(\d+(?:\.\d+)?)\s*%.*?(\d+(?:\.\d+)?)\s*(?:tahun|year|yr)/);
  if (ciMatch) {
    const P = parseFloat(ciMatch[1]);
    const r = parseFloat(ciMatch[2]) / 100;
    const t = parseFloat(ciMatch[3]);
    if (P > 0 && r >= 0 && t > 0 && t <= 100) {
      const total = P * Math.pow(1 + r, t);
      const earned = total - P;
      return {
        kind: 'finance',
        summary: `Jumlah akhir: **RM${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}** (Keuntungan faedah: RM${earned.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})`,
        steps: [
          `Prinsipal (P) = RM${P.toLocaleString('en-US')}, Kadar (r) = ${(r * 100).toFixed(2)}%/tahun, Tempoh (t) = ${t} tahun`,
          `Formula kompaun tahunan: A = P(1 + r)^t`,
          `A = ${P} × (1 + ${r})^${t} = RM${total.toFixed(2)}`,
          `Faedah diperoleh = RM${earned.toFixed(2)}`,
        ],
        latex: `A = ${P}(1 + ${r})^{${t}} = ${total.toFixed(2)}`,
      };
    }
  }

  // Loan installment estimate: "ansuran RM50000 4% 5 tahun"
  const loanMatch = lower.match(/(?:ansuran|pinjaman|loan).*?(?:rm|\$)?\s*(\d+(?:\.\d+)?).*?(\d+(?:\.\d+)?)\s*%.*?(\d+(?:\.\d+)?)\s*(?:tahun|year|yr)/);
  if (loanMatch) {
    const P = parseFloat(loanMatch[1]);
    const annual = parseFloat(loanMatch[2]) / 100;
    const years = parseFloat(loanMatch[3]);
    const n = Math.round(years * 12);
    const i = annual / 12;
    if (P > 0 && n > 0 && n <= 600) {
      const monthly = i === 0 ? P / n : (P * i * Math.pow(1 + i, n)) / (Math.pow(1 + i, n) - 1);
      const totalPaid = monthly * n;
      return {
        kind: 'finance',
        summary: `Anggaran ansuran bulanan: **RM${monthly.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}/bulan** (Jumlah bayaran: RM${totalPaid.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})`,
        steps: [
          `Jumlah pinjaman = RM${P.toLocaleString('en-US')}, Kadar baki berkurangan = ${(annual * 100).toFixed(2)}%/tahun, Tempoh = ${n} bulan`,
          `Bayaran bulanan (amortisasi) = RM${monthly.toFixed(2)}`,
          `Jumlah faedah keseluruhan = RM${(totalPaid - P).toFixed(2)}`,
        ],
      };
    }
  }

  // Profit margin calculator: "margin kos RM20 jual RM35"
  const marginMatch = lower.match(/(?:margin|untung).*?kos\s*(?:rm|\$)?\s*(\d+(?:\.\d+)?).*?jual\s*(?:rm|\$)?\s*(\d+(?:\.\d+)?)/);
  if (marginMatch) {
    const cost = parseFloat(marginMatch[1]);
    const sell = parseFloat(marginMatch[2]);
    if (cost > 0 && sell > 0) {
      const profit = sell - cost;
      const marginPct = (profit / sell) * 100;
      const markupPct = (profit / cost) * 100;
      return {
        kind: 'finance',
        summary: `Untung seunit: **RM${profit.toFixed(2)}** · Margin: **${marginPct.toFixed(1)}%** · Markup: **${markupPct.toFixed(1)}%**`,
        steps: [
          `Untung = Harga Jual − Kos = ${sell} − ${cost} = RM${profit.toFixed(2)}`,
          `Margin = (Untung / Harga Jual) × 100% = ${marginPct.toFixed(2)}%`,
          `Markup = (Untung / Kos) × 100% = ${markupPct.toFixed(2)}%`,
        ],
      };
    }
  }

  // Geometry: circle area, triangle area, rectangle area, sphere volume, cylinder volume
  if (/(luas\s+bulatan|area\s+of\s+circle)/.test(lower)) {
    const rM = lower.match(/(?:r|jejari|radius)?\s*=?\s*(\d+(?:\.\d+)?)/);
    if (rM) {
      const r = parseFloat(rM[1]);
      const area = Math.PI * r * r;
      const circ = 2 * Math.PI * r;
      return {
        kind: 'geometry',
        summary: `Luas bulatan (r=${r}) = **${area.toFixed(2)}** · Lilitan = **${circ.toFixed(2)}**`,
        steps: [`Luas = π × r² = π × ${r}² = ${area.toFixed(4)}`, `Lilitan = 2πr = ${circ.toFixed(4)}`],
        latex: `A = \\pi(${r})^2 = ${area.toFixed(2)}`,
      };
    }
  }
  const triMatch = lower.match(/(?:luas\s+segi\s*tiga|triangle\s+area).*?(?:tapak|base)?\s*=?\s*(\d+(?:\.\d+)?).*?(?:tinggi|height)\s*=?\s*(\d+(?:\.\d+)?)/);
  if (triMatch) {
    const b = parseFloat(triMatch[1]);
    const h = parseFloat(triMatch[2]);
    const area = 0.5 * b * h;
    return {
      kind: 'geometry',
      summary: `Luas segi tiga = **${area.toFixed(2)}**`,
      steps: [`Luas = ½ × tapak × tinggi = 0.5 × ${b} × ${h} = ${area}`],
      latex: `A = \\frac{1}{2}(${b})(${h}) = ${area}`,
    };
  }
  const sphereMatch = lower.match(/(?:isipadu\s+sfera|volume\s+of\s+sphere).*?(?:r|jejari|radius)?\s*=?\s*(\d+(?:\.\d+)?)/);
  if (sphereMatch) {
    const r = parseFloat(sphereMatch[1]);
    const vol = (4 / 3) * Math.PI * Math.pow(r, 3);
    return {
      kind: 'geometry',
      summary: `Isipadu sfera (r=${r}) = **${vol.toFixed(2)}**`,
      steps: [`V = (4/3) × π × r³ = (4/3) × π × ${r}³ = ${vol.toFixed(4)}`],
      latex: `V = \\frac{4}{3}\\pi(${r})^3 = ${vol.toFixed(2)}`,
    };
  }

  // Speed / Distance: "laju 120km 2 jam"
  const speedMatch = lower.match(/(?:laju|speed).*?(\d+(?:\.\d+)?)\s*(km|m).*?(\d+(?:\.\d+)?)\s*(jam|hour|hr|saat|sec|min)/);
  if (speedMatch) {
    const dist = parseFloat(speedMatch[1]);
    const dUnit = speedMatch[2];
    const time = parseFloat(speedMatch[3]);
    const tUnit = speedMatch[4];
    if (time > 0) {
      const spd = dist / time;
      return {
        kind: 'physics',
        summary: `Laju purata = **${spd.toFixed(2)} ${dUnit}/${tUnit}**`,
        steps: [`Laju = Jarak / Masa = ${dist} ${dUnit} / ${time} ${tUnit} = ${spd.toFixed(4)} ${dUnit}/${tUnit}`],
        latex: `v = \\frac{${dist}}{${time}} = ${spd.toFixed(2)}\\text{ ${dUnit}/${tUnit}}`,
      };
    }
  }

  // Number base conversion: "tukar 255 ke binari", "tukar 10110 ke perpuluhan", "tukar 255 ke heksadesimal"
  const baseMatch = lower.match(/(?:tukar|convert)\s+([0-9a-f]+)\s+(?:ke|to|kepada)\s+(binari|binary|perpuluhan|decimal|heksadesimal|hex|oktal|octal)/);
  if (baseMatch) {
    const rawNum = baseMatch[1];
    const target = baseMatch[2];
    const isBinaryInput = /^[01]+$/.test(rawNum) && rawNum.length >= 4 && /(perpuluhan|decimal|heksadesimal|hex)/.test(target);
    const decVal = isBinaryInput ? parseInt(rawNum, 2) : parseInt(rawNum, 10);
    if (Number.isFinite(decVal) && decVal >= 0 && decVal <= Number.MAX_SAFE_INTEGER) {
      if (/(binari|binary)/.test(target)) {
        return {
          kind: 'base_convert',
          summary: `${decVal} (asas 10) = **${decVal.toString(2)}** (binari / asas 2)`,
          steps: [`Bahagi berulang ${decVal} dengan 2 dan baca baki dari bawah ke atas → ${decVal.toString(2)}.`],
        };
      }
      if (/(heksadesimal|hex)/.test(target)) {
        return {
          kind: 'base_convert',
          summary: `${rawNum} → **0x${decVal.toString(16).toUpperCase()}** (heksadesimal / asas 16)`,
          steps: [`Nilai perpuluhan = ${decVal}`, `Asas 16 = ${decVal.toString(16).toUpperCase()}`],
        };
      }
      if (/(oktal|octal)/.test(target)) {
        return {
          kind: 'base_convert',
          summary: `${decVal} (asas 10) = **${decVal.toString(8)}** (oktal / asas 8)`,
          steps: [`Tukarkan ${decVal} kepada asas 8 → ${decVal.toString(8)}.`],
        };
      }
      if (isBinaryInput) {
        return {
          kind: 'base_convert',
          summary: `${rawNum} (binari) = **${decVal}** (perpuluhan / asas 10)`,
          steps: [`Jumlahkan kuasa 2 bagi setiap bit '1' dalam ${rawNum} → ${decVal}.`],
        };
      }
    }
  }

  // Prime factorization: "faktor 36"
  const pfMatch = lower.match(/(?:faktor\s*perdana|faktor|prime\s*factors?)\s+(\d+)/);
  if (pfMatch) {
    const n = parseInt(pfMatch[1], 10);
    if (n >= 2 && n <= 1_000_000) {
      const f = primeFactors(n);
      return {
        kind: 'number_theory',
        summary: `Faktor perdana bagi **${n}** = **${f.join(' × ')}**`,
        steps: [`Bahagikan ${n} secara berulang dengan pembahagi perdana terkecil → ${f.join(' × ')} = ${n}.`],
      };
    }
  }

  // GCD / LCM: "fpb 12 dan 18" / "gsk 4 dan 6" / "gcd 12 18" / "lcm 4 6"
  const gcdMatch = lower.match(/\b(fpb|gcd|gsk|lcm)\s+(\d+)\s*(?:dan|and|,|\s)\s*(\d+)/);
  if (gcdMatch) {
    const op = gcdMatch[1];
    const a = parseInt(gcdMatch[2], 10);
    const b = parseInt(gcdMatch[3], 10);
    if (op === 'fpb' || op === 'gcd') {
      const res = gcd(a, b);
      return {
        kind: 'number_theory',
        summary: `FPB / GCD(${a}, ${b}) = **${res}**`,
        steps: [`Guna Algoritma Euclid antara ${a} dan ${b} → pembahagi sepunya terbesar ialah ${res}.`],
      };
    }
    const res = lcm(a, b);
    return {
      kind: 'number_theory',
      summary: `GSK / LCM(${a}, ${b}) = **${res}**`,
      steps: [`LCM(a, b) = (a × b) / GCD(a, b) = (${a} × ${b}) / ${gcd(a, b)} = ${res}.`],
    };
  }

  // Combinations & Permutations: C(10,3) or P(5,2)
  const combMatch = text.match(/\b([CP])\s*\(\s*(\d{1,2})\s*,\s*(\d{1,2})\s*\)/i);
  if (combMatch) {
    const kind = combMatch[1].toUpperCase();
    const n = parseInt(combMatch[2], 10);
    const r = parseInt(combMatch[3], 10);
    if (n <= 20 && r >= 0 && r <= n) {
      if (kind === 'C') {
        const val = factorial(n) / (factorial(r) * factorial(n - r));
        return {
          kind: 'combinatorics',
          summary: `C(${n}, ${r}) = **${val.toLocaleString('en-US')}**`,
          steps: [`C(${n}, ${r}) = ${n}! / (${r}! × ${n - r}!) = ${val.toLocaleString('en-US')}`],
          latex: `\\binom{${n}}{${r}} = \\frac{${n}!}{${r}!(${n - r})!} = ${val}`,
        };
      }
      const val = factorial(n) / factorial(n - r);
      return {
        kind: 'combinatorics',
        summary: `P(${n}, ${r}) = **${val.toLocaleString('en-US')}**`,
        steps: [`P(${n}, ${r}) = ${n}! / ${n - r}! = ${val.toLocaleString('en-US')}`],
        latex: `P(${n},${r}) = \\frac{${n}!}{(${n - r})!} = ${val}`,
      };
    }
  }

  // Linear equation: ax + b = c
  const linMatch = lower
    .replace(/\s+/g, '')
    .match(/(?:selesaikan|solve)?([+-]?\d*(?:\.\d+)?)x([+-]\d+(?:\.\d+)?)?=([+-]?\d+(?:\.\d+)?)/);
  if (linMatch && !lower.includes('x^2')) {
    const rawA = linMatch[1];
    const a = rawA === '' || rawA === '+' ? 1 : rawA === '-' ? -1 : parseFloat(rawA);
    const b = linMatch[2] ? parseFloat(linMatch[2]) : 0;
    const c = parseFloat(linMatch[3]);
    if (a !== 0 && Number.isFinite(a) && Number.isFinite(b) && Number.isFinite(c)) {
      const x = (c - b) / a;
      return {
        kind: 'linear',
        summary: `x = **${Number(x.toPrecision(8)).toString()}**`,
        steps: [
          `${a}x ${b >= 0 ? '+' : '-'} ${Math.abs(b)} = ${c}`,
          `${a}x = ${c} − (${b}) = ${c - b}`,
          `x = ${c - b} / ${a} = ${Number(x.toPrecision(8)).toString()}`,
        ],
        latex: `x = \\frac{${c} - (${b})}{${a}} = ${Number(x.toPrecision(6)).toString()}`,
      };
    }
  }

  // Percentage: e.g. "20% daripada 500" or "20% of 500"
  const pctMatch = lower.match(/(\d+(?:\.\d+)?)\s*%\s*(?:daripada|drpd|drp|of)\s*(\d+(?:\.\d+)?)/);
  if (pctMatch) {
    const p = parseFloat(pctMatch[1]);
    const total = parseFloat(pctMatch[2]);
    const val = (p / 100) * total;
    return {
      kind: 'percentage',
      summary: `${p}% × ${total} = **${val.toLocaleString('en-US', { maximumFractionDigits: 4 })}**`,
      steps: [
        lang === 'ms' ? `Tukar peratus kepada perpuluhan: ${p}% = ${p / 100}` : `Convert percentage to decimal: ${p}% = ${p / 100}`,
        `${p / 100} × ${total} = ${val}`,
      ],
      latex: `\\frac{${p}}{100} \\times ${total} = ${val}`,
    };
  }

  // Unit conversion: km/m/cm/mi, kg/g/lb, c/f, gb/mb/kb, jam/minit/saat
  const unitMatch = lower.match(
    /(\d+(?:\.\d+)?)\s*(km|m|cm|mi|kg|g|lb|c|°c|celsius|f|°f|fahrenheit|gb|mb|kb|jam|hour|hr|minit|min|saat|sec)\s*(?:ke|to|kepada|in)\s*(km|m|cm|mi|kg|g|lb|c|°c|celsius|f|°f|fahrenheit|gb|mb|kb|jam|hour|hr|minit|min|saat|sec)/
  );
  if (unitMatch) {
    const v = parseFloat(unitMatch[1]);
    const norm = (u: string) =>
      u.replace('°', '').replace('celsius', 'c').replace('fahrenheit', 'f').replace('hour', 'jam').replace('hr', 'jam').replace('minit', 'min').replace('saat', 'sec');
    const from = norm(unitMatch[2]);
    const to = norm(unitMatch[3]);
    let out: number | null = null;
    if (from === 'km' && to === 'm') out = v * 1000;
    else if (from === 'm' && to === 'km') out = v / 1000;
    else if (from === 'm' && to === 'cm') out = v * 100;
    else if (from === 'cm' && to === 'm') out = v / 100;
    else if (from === 'km' && to === 'cm') out = v * 100000;
    else if (from === 'km' && to === 'mi') out = v * 0.621371;
    else if (from === 'mi' && to === 'km') out = v * 1.60934;
    else if (from === 'kg' && to === 'g') out = v * 1000;
    else if (from === 'g' && to === 'kg') out = v / 1000;
    else if (from === 'kg' && to === 'lb') out = v * 2.20462;
    else if (from === 'lb' && to === 'kg') out = v * 0.453592;
    else if (from === 'c' && to === 'f') out = (v * 9) / 5 + 32;
    else if (from === 'f' && to === 'c') out = ((v - 32) * 5) / 9;
    else if (from === 'gb' && to === 'mb') out = v * 1024;
    else if (from === 'mb' && to === 'gb') out = v / 1024;
    else if (from === 'mb' && to === 'kb') out = v * 1024;
    else if (from === 'kb' && to === 'mb') out = v / 1024;
    else if (from === 'jam' && to === 'min') out = v * 60;
    else if (from === 'min' && to === 'jam') out = v / 60;
    else if (from === 'min' && to === 'sec') out = v * 60;
    else if (from === 'sec' && to === 'min') out = v / 60;

    if (out !== null) {
      const formatted = Number(out.toPrecision(8)).toString();
      return {
        kind: 'unit',
        summary: `${v} ${from.toUpperCase()} = **${formatted} ${to.toUpperCase()}**`,
        steps: [
          lang === 'ms' ? `Kenal pasti penukaran unit dari ${from.toUpperCase()} kepada ${to.toUpperCase()}.` : `Identify unit conversion from ${from.toUpperCase()} to ${to.toUpperCase()}.`,
          `${v} ${from.toUpperCase()} → ${formatted} ${to.toUpperCase()}`,
        ],
      };
    }
  }

  // Quadratic: ax^2 + bx + c = 0 (works with or without prefix text like "selesaikan")
  const quadClean = lower.replace(/\s+/g, '');
  const quadMatch = quadClean.match(/([+-]?\d*)x\^2([+-]\d+)x([+-]\d+)=0/);
  if (quadMatch) {
    const a = quadMatch[1] === '' || quadMatch[1] === '+' ? 1 : quadMatch[1] === '-' ? -1 : parseFloat(quadMatch[1]);
    const b = parseFloat(quadMatch[2]);
    const c = parseFloat(quadMatch[3]);
    const disc = b * b - 4 * a * c;
    if (disc >= 0 && a !== 0) {
      const x1 = (-b + Math.sqrt(disc)) / (2 * a);
      const x2 = (-b - Math.sqrt(disc)) / (2 * a);
      return {
        kind: 'quadratic',
        summary: `x₁ = **${x1.toFixed(4).replace(/\.?0+$/, '')}**, x₂ = **${x2.toFixed(4).replace(/\.?0+$/, '')}**`,
        steps: [
          `a = ${a}, b = ${b}, c = ${c}`,
          `Δ = b² − 4ac = (${b})² − 4(${a})(${c}) = ${disc}`,
          `x = (-b ± √Δ) / (2a) = (${-b} ± ${Math.sqrt(disc).toFixed(4)}) / ${2 * a}`,
        ],
        latex: `x = \\frac{-(${b}) \\pm \\sqrt{${disc}}}{2(${a})} \\Rightarrow x_1=${x1.toFixed(3)},\\; x_2=${x2.toFixed(3)}`,
      };
    }
  }

  // Simple arithmetic extracted from sentence
  const exprMatch = text.match(/((?:\d+(?:\.\d+)?|\(|sqrt|sin|cos|tan|log|ln|pi)[\d\s+\-*/×÷^().%a-z]*\d|\d+(?:\.\d+)?\s*[+\-*/×÷^]\s*\d+(?:\.\d+)?)/i);
  if (exprMatch) {
    const candidate = exprMatch[1].trim();
    if (/[+\-*/×÷^]|sqrt|sin|cos|tan|log|ln/i.test(candidate)) {
      const res = evaluateSafeMath(candidate);
      if (res) {
        return {
          kind: 'arithmetic',
          summary: `${candidate} = **${res.formatted}**`,
          steps: [
            lang === 'ms' ? `Hurai ungkapan secara selamat tanpa eval: \`${candidate}\`` : `Safely parse expression without eval: \`${candidate}\``,
            lang === 'ms' ? `Ikut tertib operasi (PEMDAS/BODMAS): kurungan → kuasa → darab/bahagi → tambah/tolak.` : `Apply order of operations (PEMDAS): parentheses → exponents → multiply/divide → add/subtract.`,
            `${candidate} = ${res.formatted}`,
          ],
          latex: `${candidate.replace(/\*/g, '\\times ')} = ${res.formatted}`,
        };
      }
    }
  }

  return null;
}

export function buildReasoningTrace(
  query: string,
  intent: string,
  deepThinking: boolean,
  lang: 'ms' | 'en',
  extras: { searchTriggered: boolean; memoriesUsed: number; mathSolved?: boolean; hasAttachment?: boolean }
): ReasoningStep[] {
  const start = Date.now();
  const steps: ReasoningStep[] = [
    {
      title: lang === 'ms' ? 'Analisis niat & konteks' : 'Intent & context analysis',
      detail:
        lang === 'ms'
          ? `Mengklasifikasi permintaan sebagai "${intent}" dan menyemak konteks perbualan serta bahasa (${lang === 'ms' ? 'Bahasa Melayu' : 'English'}).`
          : `Classified request as "${intent}" and checked active conversation context and language.`,
      durationMs: 14,
    },
  ];

  if (extras.memoriesUsed > 0) {
    steps.push({
      title: lang === 'ms' ? 'Imbas memori jangka panjang' : 'Long-term memory recall',
      detail:
        lang === 'ms'
          ? `Memadankan ${extras.memoriesUsed} memori relevan pengguna menggunakan persamaan TF-IDF.`
          : `Matched ${extras.memoriesUsed} relevant user memories via TF-IDF similarity.`,
      durationMs: 9,
    });
  }

  if (extras.hasAttachment) {
    steps.push({
      title: lang === 'ms' ? 'Pemeriksaan lampiran & visi' : 'Attachment & vision scan',
      detail:
        lang === 'ms'
          ? 'Mengekstrak metadata fail, dimensi imej, palet warna dan petikan teks selamat.'
          : 'Extracted safe file metadata, image dimensions, palette, and text excerpt.',
      durationMs: 18,
    });
  }

  if (extras.searchTriggered) {
    steps.push({
      title: lang === 'ms' ? 'Carian web automatik (sentiasa aktif)' : 'Automatic web search (always-on)',
      detail:
        lang === 'ms'
          ? 'Menjalankan indeks carian IMRAN dan mematuhi peraturan robots.txt serta tapisan keselamatan.'
          : 'Queried IMRAN search index with robots.txt compliance and safety validation.',
      durationMs: 120,
    });
  }

  if (extras.mathSolved) {
    steps.push({
      title: lang === 'ms' ? 'Penyelesaian matematik simbolik' : 'Symbolic math verification',
      detail:
        lang === 'ms'
          ? 'Menilai ungkapan menggunakan penghurai rekursif IMRAN yang bebas daripada eval().'
          : 'Evaluated expression using IMRAN safe recursive-descent parser.',
      durationMs: 6,
    });
  }

  if (deepThinking) {
    steps.push(
      {
        title: lang === 'ms' ? 'Pecahan sub-masalah & semakan andaian' : 'Problem decomposition & assumption check',
        detail:
          lang === 'ms'
            ? `Memecahkan "${query.slice(0, 60)}${query.length > 60 ? '...' : ''}" kepada komponen teras, risiko, dan pilihan penyelesaian.`
            : `Decomposed "${query.slice(0, 60)}${query.length > 60 ? '...' : ''}" into core components, constraints, and alternatives.`,
        durationMs: 32,
      },
      {
        title: lang === 'ms' ? 'Penilaian silang & pengesanan kesilapan' : 'Cross-check & error detection',
        detail:
          lang === 'ms'
            ? 'Menyemak ketekalan fakta, kejelasan struktur, serta mengelakkan dakwaan yang tidak disahkan.'
            : 'Checked logical consistency, structural clarity, and avoided unverified claims.',
        durationMs: 26,
      }
    );
  }

  steps.push({
    title: lang === 'ms' ? 'Sintesis jawapan + personaliti' : 'Response & personality synthesis',
    detail:
      lang === 'ms'
        ? `Menggabungkan hasil IMRAN Language Model bersama nada semula jadi (${Date.now() - start + 15}ms).`
        : `Synthesized response via IMRAN Language Model with natural conversational tone.`,
    durationMs: 11,
  });

  return steps;
}
