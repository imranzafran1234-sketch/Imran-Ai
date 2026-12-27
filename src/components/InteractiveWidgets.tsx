import {
  CheckCircle2,
  Download,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Search,
  Send,
  XCircle,
} from 'lucide-react';
import React, { useMemo, useRef, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { apiFetch, triggerBase64Download } from '../lib/api';
import type { InteractiveWidget } from '../types';

interface WidgetProps {
  widget: InteractiveWidget;
  onSendPrompt: (text: string) => void;
  onNotify: (msg: string) => void;
}

const CHART_COLORS = ['#7c3aed', '#a78bfa', '#6366f1', '#c084fc', '#818cf8'];

export const InteractiveWidgetCard: React.FC<WidgetProps> = ({ widget, onSendPrompt, onNotify }) => {
  return (
    <div className="my-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h4 className="font-display text-sm font-semibold text-[var(--text-primary)]">{widget.title}</h4>
        <span className="text-xs text-[var(--text-secondary)]">Interaktif</span>
      </div>
      {widget.type === 'true_false' && <TrueFalseWidget widget={widget} />}
      {widget.type === 'open_question' && <OpenQuestionWidget widget={widget} />}
      {widget.type === 'quiz' && <QuizWidget widget={widget} />}
      {widget.type === 'form' && <FormWidget widget={widget} onSendPrompt={onSendPrompt} />}
      {widget.type === 'table' && <TableWidget widget={widget} />}
      {widget.type === 'chart' && <ChartWidget widget={widget} />}
      {widget.type === 'info_card' && <InfoCardWidget widget={widget} onSendPrompt={onSendPrompt} />}
      {widget.type === 'buttons' && <ButtonsWidget widget={widget} onSendPrompt={onSendPrompt} />}
      {widget.type === 'game' && <GameWidget widget={widget} />}
      {widget.type === 'map' && <MapWidget widget={widget} />}
      {widget.type === 'media' && <MediaSynthWidget widget={widget} />}
      {widget.type === 'file_download' && <FileDownloadWidget widget={widget} onNotify={onNotify} />}
      {widget.type === 'code_sandbox' && <CodeSandboxWidget widget={widget} />}
    </div>
  );
};

const TrueFalseWidget: React.FC<{ widget: Extract<InteractiveWidget, { type: 'true_false' }> }> = ({ widget }) => {
  const [selected, setSelected] = useState<boolean | null>(widget.userAnswer ?? null);
  const [submitted, setSubmitted] = useState(Boolean(widget.submitted));
  const isCorrect = submitted && selected === widget.correctAnswer;

  return (
    <div className="space-y-3">
      <p className="text-sm text-[var(--text-primary)] leading-relaxed">{widget.question}</p>
      <div className="grid grid-cols-2 gap-2.5">
        {[
          { label: 'Betul', val: true },
          { label: 'Salah', val: false },
        ].map((opt) => (
          <button
            key={opt.label}
            type="button"
            disabled={submitted}
            onClick={() => setSelected(opt.val)}
            className={`min-h-[44px] rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
              selected === opt.val
                ? 'border-violet-500 bg-violet-600/20 text-[var(--text-primary)]'
                : 'border-[var(--border-subtle)] hover:border-violet-400/50 text-[var(--text-secondary)]'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
      {!submitted ? (
        <button
          type="button"
          disabled={selected === null}
          onClick={() => setSubmitted(true)}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-40 hover:bg-violet-500 transition-colors cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          Hantar Jawapan
        </button>
      ) : (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-sm space-y-1">
          <div className="flex items-center gap-2 font-medium">
            {isCorrect ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-400">Jawapan Tepat!</span>
              </>
            ) : (
              <>
                <XCircle className="w-4 h-4 text-rose-400" />
                <span className="text-rose-400">Belum Tepat — jawapan betul ialah {widget.correctAnswer ? 'Betul' : 'Salah'}.</span>
              </>
            )}
          </div>
          <p className="text-[var(--text-secondary)] leading-relaxed">{widget.explanation}</p>
        </div>
      )}
    </div>
  );
};

const OpenQuestionWidget: React.FC<{ widget: Extract<InteractiveWidget, { type: 'open_question' }> }> = ({ widget }) => {
  const [answer, setAnswer] = useState(widget.submittedAnswer || '');
  const [result, setResult] = useState<{ score: number; feedback: string } | null>(null);

  const evaluate = () => {
    const lower = answer.toLowerCase();
    const hits = widget.keywords.filter((k) => lower.includes(k.toLowerCase()));
    const lengthBonus = answer.trim().split(/\s+/).length >= 8 ? 25 : 10;
    const score = Math.min(100, Math.round(lengthBonus + (hits.length / Math.max(1, Math.min(4, widget.keywords.length))) * 75));
    const feedback =
      score >= 70
        ? `Bagus sekali! Jawapan awak menyentuh poin penting (${hits.slice(0, 4).join(', ')}). ${widget.sampleRubric}`
        : `Permulaan yang baik! Cuba kembangkan sedikit lagi. Petunjuk: ${widget.sampleRubric}`;
    setResult({ score, feedback });
  };

  return (
    <div className="space-y-3">
      <p className="text-sm text-[var(--text-primary)] leading-relaxed">{widget.question}</p>
      <textarea
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        rows={3}
        placeholder="Tulis jawapan awak di sini..."
        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 focus:border-violet-500 focus:outline-none"
      />
      <button
        type="button"
        disabled={answer.trim().length < 4}
        onClick={evaluate}
        className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-40 hover:bg-violet-500 transition-colors cursor-pointer"
      >
        <Send className="w-3.5 h-3.5" />
        Hantar & Semak
      </button>
      {result && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-sm space-y-1">
          <div className="font-medium text-violet-300 tabular-nums">Penilaian: {result.score}/100</div>
          <p className="text-[var(--text-secondary)] leading-relaxed">{result.feedback}</p>
        </div>
      )}
    </div>
  );
};

const QuizWidget: React.FC<{ widget: Extract<InteractiveWidget, { type: 'quiz' }> }> = ({ widget }) => {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const score = widget.questions.reduce(
    (acc, q, idx) => acc + (answers[idx] === q.correctIndex ? 1 : 0),
    0
  );

  return (
    <div className="space-y-4">
      {widget.questions.map((q, qIdx) => (
        <div key={qIdx} className="space-y-2 border-b border-[var(--border-subtle)] pb-4 last:border-0 last:pb-0">
          <p className="text-sm font-medium text-[var(--text-primary)]">
            {qIdx + 1}. {q.question}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {q.options.map((opt, oIdx) => {
              const chosen = answers[qIdx] === oIdx;
              const isRight = submitted && oIdx === q.correctIndex;
              const isWrong = submitted && chosen && oIdx !== q.correctIndex;
              return (
                <button
                  key={oIdx}
                  type="button"
                  disabled={submitted}
                  onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                  className={`min-h-[42px] rounded-xl border px-3 py-2 text-left text-sm transition-colors cursor-pointer ${
                    isRight
                      ? 'border-emerald-500/70 bg-emerald-500/15 text-emerald-300'
                      : isWrong
                      ? 'border-rose-500/70 bg-rose-500/15 text-rose-300'
                      : chosen
                      ? 'border-violet-500 bg-violet-600/20 text-[var(--text-primary)]'
                      : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-violet-400/50'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {submitted && <p className="text-xs text-[var(--text-secondary)]">{q.explanation}</p>}
        </div>
      ))}
      <div className="flex items-center justify-between gap-3 pt-1">
        {!submitted ? (
          <button
            type="button"
            disabled={Object.keys(answers).length < widget.questions.length}
            onClick={() => setSubmitted(true)}
            className="min-h-[40px] rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-40 hover:bg-violet-500 transition-colors cursor-pointer"
          >
            Semak Kuiz
          </button>
        ) : (
          <div className="flex w-full items-center justify-between">
            <span className="text-sm font-semibold text-violet-300 tabular-nums">
              Skor: {score} / {widget.questions.length}
            </span>
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setSubmitted(false);
              }}
              className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Ulang
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const FormWidget: React.FC<{
  widget: Extract<InteractiveWidget, { type: 'form' }>;
  onSendPrompt: (text: string) => void;
}> = ({ widget, onSendPrompt }) => {
  const initial: Record<string, string | number | boolean> = {};
  for (const f of widget.fields) {
    initial[f.name] =
      f.defaultValue !== undefined
        ? f.defaultValue
        : f.fieldType === 'checkbox'
        ? false
        : f.fieldType === 'slider'
        ? f.min ?? 1
        : f.options?.[0] ?? '';
  }
  const [values, setValues] = useState(initial);
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    const summary = widget.fields.map((f) => `${f.label}: ${values[f.name]}`).join('; ');
    onSendPrompt(`Borang dihantar (${widget.title}): ${summary}`);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {widget.description && <p className="text-xs text-[var(--text-secondary)]">{widget.description}</p>}
      {widget.fields.map((f) => (
        <div key={f.name} className="space-y-1.5">
          <label className="block text-xs font-medium text-[var(--text-primary)]">{f.label}</label>
          {f.fieldType === 'input' && (
            <input
              type="text"
              value={String(values[f.name] ?? '')}
              onChange={(e) => setValues((p) => ({ ...p, [f.name]: e.target.value }))}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
            />
          )}
          {f.fieldType === 'textarea' && (
            <textarea
              rows={2}
              value={String(values[f.name] ?? '')}
              onChange={(e) => setValues((p) => ({ ...p, [f.name]: e.target.value }))}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
            />
          )}
          {f.fieldType === 'date' && (
            <input
              type="date"
              value={String(values[f.name] ?? '')}
              onChange={(e) => setValues((p) => ({ ...p, [f.name]: e.target.value }))}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
            />
          )}
          {f.fieldType === 'dropdown' && (
            <select
              value={String(values[f.name] ?? '')}
              onChange={(e) => setValues((p) => ({ ...p, [f.name]: e.target.value }))}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
            >
              {f.options?.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          )}
          {f.fieldType === 'radio' && (
            <div className="flex flex-wrap gap-3">
              {f.options?.map((o) => (
                <label key={o} className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
                  <input
                    type="radio"
                    name={`${widget.id}-${f.name}`}
                    checked={values[f.name] === o}
                    onChange={() => setValues((p) => ({ ...p, [f.name]: o }))}
                    className="accent-violet-500"
                  />
                  <span>{o}</span>
                </label>
              ))}
            </div>
          )}
          {f.fieldType === 'checkbox' && (
            <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(values[f.name])}
                onChange={(e) => setValues((p) => ({ ...p, [f.name]: e.target.checked }))}
                className="accent-violet-500"
              />
              <span>Aktifkan pilihan ini</span>
            </label>
          )}
          {f.fieldType === 'slider' && (
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={f.min ?? 1}
                max={f.max ?? 10}
                value={Number(values[f.name] ?? 5)}
                onChange={(e) => setValues((p) => ({ ...p, [f.name]: Number(e.target.value) }))}
                className="flex-1 accent-violet-500"
              />
              <span className="w-7 text-right text-xs font-mono tabular-nums text-violet-300">
                {String(values[f.name])}
              </span>
            </div>
          )}
        </div>
      ))}
      <button
        type="submit"
        disabled={sent}
        className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 hover:bg-violet-500 transition-colors cursor-pointer"
      >
        <Send className="w-3.5 h-3.5" />
        {sent ? 'Borang Dihantar' : 'Hantar Borang'}
      </button>
    </form>
  );
};

const TableWidget: React.FC<{ widget: Extract<InteractiveWidget, { type: 'table' }> }> = ({ widget }) => {
  const [query, setQuery] = useState('');
  const [sortCol, setSortCol] = useState<number | null>(null);
  const [asc, setAsc] = useState(true);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = widget.rows.filter((r) => !q || r.some((c) => String(c).toLowerCase().includes(q)));
    if (sortCol !== null) {
      return [...list].sort((a, b) => {
        const av = String(a[sortCol] ?? '');
        const bv = String(b[sortCol] ?? '');
        return asc ? av.localeCompare(bv) : bv.localeCompare(av);
      });
    }
    return list;
  }, [widget.rows, query, sortCol, asc]);

  return (
    <div className="space-y-2.5">
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tapis jadual..."
          className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 pl-8 pr-3 text-xs focus:border-violet-500 focus:outline-none"
        />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse tabular-nums">
          <thead>
            <tr className="border-b border-[var(--border-subtle)]">
              {widget.columns.map((c, idx) => (
                <th
                  key={c}
                  onClick={() => {
                    if (sortCol === idx) setAsc(!asc);
                    else {
                      setSortCol(idx);
                      setAsc(true);
                    }
                  }}
                  className="py-2 px-2.5 text-left text-xs font-semibold text-[var(--text-secondary)] cursor-pointer hover:text-[var(--text-primary)] whitespace-nowrap"
                >
                  {c} {sortCol === idx ? (asc ? '↑' : '↓') : ''}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((row, rIdx) => (
              <tr key={rIdx} className="border-b border-[var(--border-subtle)] last:border-0 hover:bg-[var(--bg-elevated)]/60">
                {row.map((cell, cIdx) => (
                  <td key={cIdx} className="py-2.5 px-2.5 text-xs text-[var(--text-primary)]">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const ChartWidget: React.FC<{ widget: Extract<InteractiveWidget, { type: 'chart' }> }> = ({ widget }) => {
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        {widget.chartType === 'line' ? (
          <LineChart data={widget.data}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(196,181,253,0.12)" />
            <XAxis dataKey="name" stroke="#9b97ad" fontSize={12} />
            <YAxis stroke="#9b97ad" fontSize={12} />
            <Tooltip contentStyle={{ background: '#13121b', border: '1px solid rgba(196,181,253,0.2)', borderRadius: 10, fontSize: 12 }} />
            <Line type="monotone" dataKey="value" stroke="#8b5cf6" strokeWidth={2.5} dot={{ fill: '#c4b5fd', r: 4 }} />
          </LineChart>
        ) : widget.chartType === 'pie' ? (
          <PieChart>
            <Pie data={widget.data} dataKey="value" nameKey="name" outerRadius={78} label>
              {widget.data.map((_d, i) => (
                <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ background: '#13121b', border: '1px solid rgba(196,181,253,0.2)', borderRadius: 10, fontSize: 12 }} />
          </PieChart>
        ) : (
          <BarChart data={widget.data}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(196,181,253,0.12)" />
            <XAxis dataKey="name" stroke="#9b97ad" fontSize={12} />
            <YAxis stroke="#9b97ad" fontSize={12} />
            <Tooltip contentStyle={{ background: '#13121b', border: '1px solid rgba(196,181,253,0.2)', borderRadius: 10, fontSize: 12 }} />
            <Bar dataKey="value" fill="#7c3aed" radius={[6, 6, 0, 0]} />
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
};

const InfoCardWidget: React.FC<{
  widget: Extract<InteractiveWidget, { type: 'info_card' }>;
  onSendPrompt: (text: string) => void;
}> = ({ widget, onSendPrompt }) => (
  <div className="space-y-3">
    {widget.subtitle && <p className="text-xs text-[var(--text-secondary)]">{widget.subtitle}</p>}
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
      {widget.items.map((it) => (
        <div key={it.label} className="rounded-xl bg-[var(--bg-elevated)] px-3 py-2">
          <div className="text-[11px] text-[var(--text-secondary)]">{it.label}</div>
          <div className="text-sm font-medium text-[var(--text-primary)]">{it.value}</div>
        </div>
      ))}
    </div>
    {widget.actions && (
      <div className="flex flex-wrap gap-2">
        {widget.actions.map((a) => (
          <button
            key={a.label}
            type="button"
            onClick={() => onSendPrompt(a.prompt)}
            className="rounded-xl border border-[var(--border-subtle)] px-3 py-1.5 text-xs hover:border-violet-500 transition-colors cursor-pointer"
          >
            {a.label}
          </button>
        ))}
      </div>
    )}
  </div>
);

const ButtonsWidget: React.FC<{
  widget: Extract<InteractiveWidget, { type: 'buttons' }>;
  onSendPrompt: (text: string) => void;
}> = ({ widget, onSendPrompt }) => (
  <div className="flex flex-wrap gap-2">
    {widget.buttons.map((b) => (
      <button
        key={b.label}
        type="button"
        onClick={() => onSendPrompt(b.prompt)}
        className={`min-h-[40px] rounded-xl px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
          b.variant === 'primary'
            ? 'bg-violet-600 text-white hover:bg-violet-500'
            : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-violet-500'
        }`}
      >
        {b.label}
      </button>
    ))}
  </div>
);

const GameWidget: React.FC<{ widget: Extract<InteractiveWidget, { type: 'game' }> }> = ({ widget }) => {
  if (widget.gameKind === 'riddle') {
    const payload = widget.payload as { q: string; a: string; alt: string[]; hint: string };
    return <RiddleGame q={payload.q} a={payload.a} alt={payload.alt || []} hint={payload.hint} />;
  }
  if (widget.gameKind === 'word') {
    const payload = widget.payload as { word: string; shuffled: string; clue: string };
    return <WordGame word={payload.word} shuffled={payload.shuffled} clue={payload.clue} />;
  }
  if (widget.gameKind === 'math') {
    return <MathSprintGame />;
  }
  const story = widget.payload as {
    start: string;
    nodes: Record<string, { text: string; choices: { label: string; next: string }[] }>;
  };
  return <StoryGame start={story.start} nodes={story.nodes} />;
};

const RiddleGame: React.FC<{ q: string; a: string; alt: string[]; hint: string }> = ({ q, a, alt, hint }) => {
  const [guess, setGuess] = useState('');
  const [status, setStatus] = useState<'idle' | 'right' | 'wrong'>('idle');
  const [showHint, setShowHint] = useState(false);
  const check = () => {
    const g = guess.trim().toLowerCase();
    const valid = [a, ...alt].map((x) => x.toLowerCase());
    setStatus(valid.some((v) => g.includes(v)) ? 'right' : 'wrong');
  };
  return (
    <div className="space-y-3">
      <p className="text-sm text-[var(--text-primary)] leading-relaxed">{q}</p>
      <div className="flex gap-2">
        <input
          value={guess}
          onChange={(e) => setGuess(e.target.value)}
          placeholder="Teka jawapan..."
          className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm focus:border-violet-500 focus:outline-none"
        />
        <button
          type="button"
          onClick={check}
          className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500 cursor-pointer"
        >
          Semak
        </button>
      </div>
      <div className="flex items-center justify-between text-xs">
        <button type="button" onClick={() => setShowHint(!showHint)} className="text-violet-400 hover:underline cursor-pointer">
          {showHint ? 'Sembunyi petunjuk' : 'Perlukan petunjuk?'}
        </button>
        {status === 'right' && <span className="text-emerald-400 font-medium">Tepat sekali! 🎉</span>}
        {status === 'wrong' && <span className="text-rose-400">Hampir! Cuba lagi.</span>}
      </div>
      {showHint && <p className="text-xs text-[var(--text-secondary)]">Petunjuk: {hint}</p>}
    </div>
  );
};

const WordGame: React.FC<{ word: string; shuffled: string; clue: string }> = ({ word, shuffled, clue }) => {
  const [guess, setGuess] = useState('');
  const [done, setDone] = useState(false);
  return (
    <div className="space-y-3">
      <div className="rounded-xl bg-[var(--bg-elevated)] py-3 text-center font-mono text-xl tracking-[0.28em] font-semibold text-violet-300">
        {shuffled}
      </div>
      <p className="text-xs text-[var(--text-secondary)]">Petunjuk: {clue}</p>
      <div className="flex gap-2">
        <input
          value={guess}
          onChange={(e) => setGuess(e.target.value.toUpperCase())}
          placeholder="Susun huruf..."
          className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm uppercase font-mono focus:border-violet-500 focus:outline-none"
        />
        <button
          type="button"
          onClick={() => setDone(guess.trim() === word)}
          className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500 cursor-pointer"
        >
          Jawab
        </button>
      </div>
      {done && <p className="text-sm text-emerald-400 font-medium">Hebat! Jawapan sebenar ialah {word} 🎯</p>}
    </div>
  );
};

const MathSprintGame: React.FC = () => {
  const makeQ = () => {
    const a = 3 + Math.floor(Math.random() * 14);
    const b = 2 + Math.floor(Math.random() * 12);
    return { a, b, ans: a * b };
  };
  const [q, setQ] = useState(makeQ);
  const [val, setVal] = useState('');
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (Number(val) === q.ans) {
      setScore((s) => s + 1);
      setFeedback('Tepat! +1 mata');
      setQ(makeQ());
    } else {
      setFeedback(`Salah — jawapan ${q.ans}`);
      setQ(makeQ());
    }
    setVal('');
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="flex items-center justify-between text-sm">
        <span className="font-mono text-lg font-semibold text-violet-300 tabular-nums">
          {q.a} × {q.b} = ?
        </span>
        <span className="text-xs text-[var(--text-secondary)] tabular-nums">Skor: {score}</span>
      </div>
      <div className="flex gap-2">
        <input
          type="number"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          placeholder="Jawapan"
          className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm tabular-nums focus:border-violet-500 focus:outline-none"
        />
        <button type="submit" className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white cursor-pointer">
          Hantar
        </button>
      </div>
      {feedback && <p className="text-xs text-[var(--text-secondary)]">{feedback}</p>}
    </form>
  );
};

const StoryGame: React.FC<{
  start: string;
  nodes: Record<string, { text: string; choices: { label: string; next: string }[] }>;
}> = ({ start, nodes }) => {
  const [nodeId, setNodeId] = useState(start);
  const node = nodes[nodeId] || nodes[start];
  return (
    <div className="space-y-3">
      <p className="text-sm text-[var(--text-primary)] leading-relaxed">{node.text}</p>
      <div className="flex flex-wrap gap-2">
        {node.choices.map((c) => (
          <button
            key={c.label}
            type="button"
            onClick={() => setNodeId(c.next)}
            className="min-h-[40px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-violet-500 transition-colors cursor-pointer"
          >
            {c.label}
          </button>
        ))}
      </div>
    </div>
  );
};

const MapWidget: React.FC<{ widget: Extract<InteractiveWidget, { type: 'map' }> }> = ({ widget }) => {
  const [active, setActive] = useState(widget.pins[0]);
  return (
    <div className="space-y-3">
      <div className="relative h-52 w-full overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[#0c0a15]">
        <svg viewBox="0 0 100 100" className="h-full w-full" preserveAspectRatio="none">
          {/* Stylized Peninsula + Borneo silhouettes */}
          <path d="M18,22 Q29,18 33,38 Q39,58 42,81 Q33,83 28,67 Q22,50 18,22 Z" fill="rgba(124,58,237,0.22)" stroke="rgba(196,181,253,0.45)" strokeWidth="0.6" />
          <path d="M55,70 Q68,62 76,42 Q85,24 91,34 Q86,58 75,78 Q62,84 55,70 Z" fill="rgba(124,58,237,0.22)" stroke="rgba(196,181,253,0.45)" strokeWidth="0.6" />
        </svg>
        {widget.pins.map((pin) => (
          <button
            key={pin.name}
            type="button"
            onClick={() => setActive(pin)}
            style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium transition-transform cursor-pointer ${
              active?.name === pin.name
                ? 'bg-violet-600 text-white scale-105'
                : 'bg-[#1a1826] text-violet-200 border border-violet-400/35 hover:scale-105'
            }`}
          >
            <MapPin className="w-3 h-3" />
            <span className="hidden sm:inline whitespace-nowrap">{pin.name}</span>
          </button>
        ))}
      </div>
      {active && (
        <div className="text-xs text-[var(--text-secondary)]">
          <span className="font-semibold text-[var(--text-primary)]">{active.name}:</span> {active.note}
        </div>
      )}
    </div>
  );
};

const MediaSynthWidget: React.FC<{ widget: Extract<InteractiveWidget, { type: 'media' }> }> = ({ widget }) => {
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.25);
  const timerRef = useRef<number | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);

  const togglePlay = () => {
    if (playing) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      ctxRef.current?.close();
      ctxRef.current = null;
      setPlaying(false);
      return;
    }
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    ctxRef.current = ctx;
    let i = 0;
    const playNote = () => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = widget.notes[i % widget.notes.length];
      gain.gain.setValueAtTime(volume * 0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.48);
      i++;
    };
    playNote();
    timerRef.current = window.setInterval(playNote, Math.round((60 / widget.tempoBpm) * 1000));
    setPlaying(true);
  };

  return (
    <div className="flex flex-wrap items-center gap-4">
      <button
        type="button"
        onClick={togglePlay}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-violet-600 text-white hover:bg-violet-500 transition-colors cursor-pointer"
        aria-label={playing ? 'Henti audio' : 'Main audio'}
      >
        {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
      </button>
      <div className="flex-1 min-w-[140px]">
        <div className="text-sm font-medium text-[var(--text-primary)]">{widget.trackName}</div>
        <div className="text-xs text-[var(--text-secondary)] tabular-nums">{widget.tempoBpm} BPM · Sintesis Web Audio tempatan</div>
      </div>
      <input
        type="range"
        min={0.05}
        max={0.8}
        step={0.05}
        value={volume}
        onChange={(e) => setVolume(Number(e.target.value))}
        className="w-24 accent-violet-500"
        aria-label="Kelantangan audio"
      />
    </div>
  );
};

const FileDownloadWidget: React.FC<{
  widget: Extract<InteractiveWidget, { type: 'file_download' }>;
  onNotify: (msg: string) => void;
}> = ({ widget, onNotify }) => {
  const [loading, setLoading] = useState(false);

  const handleDownload = async () => {
    setLoading(true);
    try {
      const res = await apiFetch<{ file: { filename: string; mimeType: string; base64: string } }>('/api/files/create', {
        method: 'POST',
        body: JSON.stringify({
          filename: widget.filename,
          format: widget.format,
          content: widget.content,
          title: widget.title,
          saveToLibrary: true,
        }),
      });
      triggerBase64Download(res.file.filename, res.file.mimeType, res.file.base64);
      onNotify(`Fail ${res.file.filename} dimuat turun dan disimpan ke Pustaka.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal menjana fail.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--bg-elevated)] p-3.5">
      <div>
        <div className="text-sm font-medium text-[var(--text-primary)]">{widget.filename}</div>
        <div className="text-xs text-[var(--text-secondary)] uppercase">Format {widget.format} · Disokong penuh</div>
      </div>
      <button
        type="button"
        disabled={loading}
        onClick={handleDownload}
        className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500 disabled:opacity-50 cursor-pointer"
      >
        <Download className="w-4 h-4" />
        {loading ? 'Menyediakan...' : 'Muat Turun'}
      </button>
    </div>
  );
};

const CodeSandboxWidget: React.FC<{ widget: Extract<InteractiveWidget, { type: 'code_sandbox' }> }> = ({ widget }) => {
  const [view, setView] = useState<'preview' | 'code'>('preview');
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-1 rounded-lg bg-[var(--bg-elevated)] p-1 w-fit">
        <button
          type="button"
          onClick={() => setView('preview')}
          className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer ${
            view === 'preview' ? 'bg-violet-600 text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          Pratonton Sandbox
        </button>
        <button
          type="button"
          onClick={() => setView('code')}
          className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer ${
            view === 'code' ? 'bg-violet-600 text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          Kod Sumber
        </button>
      </div>
      {view === 'preview' ? (
        <iframe
          title={widget.title}
          sandbox="allow-scripts"
          srcDoc={widget.code}
          className="h-72 w-full rounded-xl border border-[var(--border-subtle)] bg-[#09090d]"
        />
      ) : (
        <pre className="max-h-72 overflow-auto rounded-xl border border-[var(--border-subtle)] bg-[#0c0b13] p-3.5 text-xs text-violet-100 font-mono">
          <code>{widget.code}</code>
        </pre>
      )}
    </div>
  );
};
