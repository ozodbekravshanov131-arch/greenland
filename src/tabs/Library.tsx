import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Check, ListChecks, Loader2, Search, Sparkles, X } from 'lucide-react';
import Badge from '../components/Badge';
import { GUIDES, LIBRARY_CATEGORIES, type Guide, type GuideCategory } from '../data/library';
import { uz } from '../i18n/uz';
import { explainGuide, generateQuiz, type ResultSource } from '../services/aiService';

type Filter = 'all' | GuideCategory;

export default function Library() {
  const [filter, setFilter] = useState<Filter>('all');
  const [openGuide, setOpenGuide] = useState<Guide | null>(null);
  const [query, setQuery] = useState('');

  const filters = useMemo(
    () => [uz.library.filterAll, ...LIBRARY_CATEGORIES] as string[],
    [],
  );
  const visible = GUIDES.filter((guide) =>
    (filter === 'all' || guide.category === filter) &&
    `${guide.title} ${guide.content} ${guide.category}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
  );

  // Prevent body scroll while the reading sheet is open.
  useEffect(() => {
    if (!openGuide) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [openGuide]);

  return (
    <div className="flex flex-col gap-3">
      <div>
        <h1 className="text-xl font-extrabold text-forest dark:text-emerald-50">{uz.library.heading}</h1>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-emerald-200/70">{uz.library.subtitle}</p>
      </div>

      <div className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3 pb-1">
        {filters.map((f) => {
          const isActive = filter === (f === uz.library.filterAll ? 'all' : (f as GuideCategory));
          return (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f === uz.library.filterAll ? 'all' : (f as GuideCategory))}
              className={`min-h-[44px] whitespace-nowrap rounded-full px-4 py-2.5 text-xs font-bold shadow-sm transition active:scale-95 ${
                isActive
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white text-slate-600 dark:bg-emerald-900 dark:text-emerald-100'
              }`}
            >
              {f}
            </button>
          );
        })}
      </div>

      <label className="flex h-11 items-center gap-2 rounded-lg border border-emerald-800 bg-emerald-950/50 px-3 text-emerald-200">
        <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={uz.library.searchPlaceholder}
          aria-label={uz.library.searchPlaceholder}
          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-emerald-200/50"
        />
      </label>

      <div className="grid grid-cols-2 gap-2.5">
        {visible.map((guide) => (
          <GuideCard key={guide.id} guide={guide} onOpen={() => setOpenGuide(guide)} />
        ))}
        {visible.length === 0 && <p className="col-span-full py-8 text-center text-sm text-emerald-200/70">{uz.library.emptySearch}</p>}
      </div>
      <p className="text-center text-[11px] text-slate-500 dark:text-emerald-200/60">{uz.library.offlineNote}</p>

      {openGuide && (
        <GuideSheet key={openGuide.id} guide={openGuide} onClose={() => setOpenGuide(null)} />
      )}
    </div>
  );
}

function GuideCard({ guide, onOpen }: { guide: Guide; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex min-h-[150px] flex-col items-start gap-1.5 rounded-2xl bg-white p-3 text-left shadow-sm ring-1 ring-emerald-100/60 transition active:scale-[0.98] dark:bg-emerald-900 dark:ring-emerald-800"
    >
      <BookOpen className="h-5 w-5 text-emerald-400" aria-hidden="true" />
      <span className="text-sm font-bold leading-tight text-forest dark:text-emerald-50">
        {guide.title}
      </span>
      <Badge variant="gray" className="text-[10px]">
        {guide.category}
      </Badge>
      <span className="mt-auto text-[11px] font-semibold text-slate-400 dark:text-emerald-200/60">
        {guide.type} · {uz.library.pages(guide.pages)}
      </span>
    </button>
  );
}

function GuideSheet({ guide, onClose }: { guide: Guide; onClose: () => void }) {
  const [aiOpen, setAiOpen] = useState(false);
  const [summary, setSummary] = useState<string[]>([]);
  const [summarySource, setSummarySource] = useState<ResultSource>('demo');
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [quiz, setQuiz] = useState(guide.quiz);
  const [quizSource, setQuizSource] = useState<ResultSource>('demo');
  const [quizLoading, setQuizLoading] = useState(false);
  const [answers, setAnswers] = useState<(number | null)[]>([null, null, null]);

  const allAnswered = answers.every((a) => a !== null);
  const score = answers.reduce<number>(
    (sum, answer, i) => sum + (answer !== null && answer === quiz[i].correct ? 1 : 0),
    0,
  );

  function choose(questionIndex: number, optionIndex: number) {
    setAnswers((prev) => {
      if (prev[questionIndex] !== null) return prev; // locked after answering
      const next = [...prev];
      next[questionIndex] = optionIndex;
      return next;
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center lg:items-center">
      <button
        type="button"
        aria-label={uz.common.close}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60"
      />
      <div className="relative flex max-h-[88vh] w-full max-w-[520px] flex-col rounded-t-3xl bg-white shadow-2xl dark:bg-emerald-900 lg:max-h-[calc(100vh-3rem)] lg:max-w-3xl lg:rounded-lg">
        <div className="absolute right-3 top-3 z-10">
          <button
            type="button"
            onClick={onClose}
            aria-label={uz.common.close}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition active:scale-95 dark:bg-emerald-800 dark:text-emerald-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mx-auto my-2.5 h-1.5 w-10 shrink-0 rounded-full bg-slate-300 dark:bg-emerald-700 lg:hidden" />

        <div className="overflow-y-auto overscroll-contain px-4 pb-8 pt-1">
          <div className="flex items-start gap-3">
            <BookOpen className="mt-1 h-6 w-6 shrink-0 text-emerald-400" aria-hidden="true" />
            <div className="pr-10">
              <h2 className="text-lg font-extrabold leading-tight text-forest dark:text-emerald-50">
                {guide.title}
              </h2>
              <p className="mt-1 text-[11px] font-semibold text-slate-400 dark:text-emerald-200/60">
                {guide.category} · {guide.type} · {uz.library.pages(guide.pages)}
              </p>
            </div>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-emerald-100/90">
            {guide.content}
          </p>

          <button
            type="button"
            onClick={async () => {
              if (!aiOpen && summary.length === 0) {
                setSummaryLoading(true);
                const result = await explainGuide(guide);
                setSummary(result.data);
                setSummarySource(result.source);
                setSummaryLoading(false);
              }
              setAiOpen((value) => !value);
            }}
            className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-bold text-white shadow transition active:scale-[0.98]"
            disabled={summaryLoading}
          >
            {summaryLoading && <Loader2 className="h-4 w-4 animate-spin" />}
            {!summaryLoading && <Sparkles className="h-4 w-4" aria-hidden="true" />}
            {uz.library.aiBrief}
          </button>
          {aiOpen && (
            <ul className="mt-3 flex flex-col gap-2 rounded-xl bg-emerald-50 p-3 dark:bg-emerald-900/60">
              {summary.map((bullet, i) => (
                <li key={i} className="flex gap-2 text-sm leading-relaxed text-slate-700 dark:text-emerald-100/90">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  {bullet}
                </li>
              ))}
              <li className="text-[11px] text-slate-500 dark:text-emerald-200/60">{summarySource === 'gemini' ? uz.common.liveAiNote : uz.common.demoNote}</li>
            </ul>
          )}

          <div className="mt-5 flex items-center justify-between gap-3">
            <h3 className="text-sm font-extrabold text-forest dark:text-emerald-100">{uz.library.quiz}</h3>
            <button
              type="button"
              disabled={quizLoading}
              onClick={async () => {
                setQuizLoading(true);
                const result = await generateQuiz(guide);
                setQuiz(result.data);
                setQuizSource(result.source);
                setAnswers([null, null, null]);
                setQuizLoading(false);
              }}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-emerald-700 px-3 text-xs font-semibold text-emerald-200 disabled:opacity-50"
            >
              {quizLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ListChecks className="h-4 w-4" aria-hidden="true" />}{uz.library.generateQuiz}
            </button>
          </div>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-emerald-200/60">{quizSource === 'gemini' ? uz.common.liveAiNote : uz.common.demoNote}</p>
          {quiz.map((question, qi) => {
            const chosen = answers[qi];
            const locked = chosen !== null;
            return (
              <div key={qi} className="mt-3">
                <p className="text-sm font-semibold text-slate-700 dark:text-emerald-100">
                  {qi + 1}. {question.q}
                </p>
                <div className="mt-2 flex flex-col gap-1.5">
                  {question.options.map((option, oi) => {
                    const isCorrect = oi === question.correct;
                    const isChosen = oi === chosen;
                    let cls =
                      'border-slate-200 bg-white text-slate-600 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-100';
                    if (locked) {
                      if (isCorrect) {
                        cls = 'border-emerald-500 bg-emerald-100 text-emerald-800 dark:bg-emerald-800/70 dark:text-emerald-200';
                      } else if (isChosen) {
                        cls = 'border-red-400 bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300';
                      } else {
                        cls = 'border-slate-200 bg-white text-slate-400 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200/40';
                      }
                    }
                    return (
                      <button
                        key={oi}
                        type="button"
                        disabled={locked}
                        onClick={() => choose(qi, oi)}
                        className={`flex min-h-[44px] items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm font-medium transition active:scale-[0.99] disabled:cursor-default ${cls}`}
                      >
                        {locked && isCorrect && <Check className="h-4 w-4 shrink-0" />}
                        {locked && isChosen && !isCorrect && <X className="h-4 w-4 shrink-0" />}
                        <span>{option}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {allAnswered && (
            <div className="mt-5 flex flex-col items-center gap-2 rounded-2xl bg-forest p-5 text-center dark:bg-emerald-950">
              <p className="text-xl font-extrabold text-white">{uz.library.result(score)}</p>
              <p className="text-xs leading-relaxed text-emerald-100">
                {uz.library.resultMessages[score]}
              </p>
              <button
                type="button"
                onClick={() => setAnswers([null, null, null])}
                className="mt-1 min-h-[44px] rounded-xl bg-emerald-500 px-5 text-sm font-bold text-white shadow transition active:scale-95"
              >
                {uz.library.retry}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
