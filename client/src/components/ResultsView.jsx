import { useEffect, useRef } from 'react';
import OriginalRequestView from './OriginalRequestView.jsx';
import CopyButton from './CopyButton.jsx';
import GlowCard from './GlowCard.jsx';
import {
  formatBriefForCopy,
  formatChecklistForCopy,
  formatQuestionsForCopy,
} from '../utils/formatCopy.js';

const PRIORITY_STYLES = {
  High: 'border-rose-200 bg-rose-50 text-rose-800',
  Medium: 'border-amber-200 bg-amber-50 text-amber-800',
  Low: 'border-slate-200 bg-slate-100 text-slate-700',
};

// Never render an unverified quote as the client's words.
function QuoteBadge({ quote, verified }) {
  if (!verified) {
    return (
      <span className="mt-2 inline-flex items-center rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700">
        Quote not verified
      </span>
    );
  }

  return (
    <blockquote className="mt-2 border-l-2 border-slate-300 pl-3 text-sm italic text-slate-600">
      &ldquo;{quote}&rdquo;
    </blockquote>
  );
}

const INPUT_BASE =
  'mt-1 w-full rounded-lg border border-slate-300 bg-white/95 px-3 py-2 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f2440]';

// Auto-growing textarea so long questions and reasons never clip.
function AutoGrowTextarea({ value, onChange, placeholder, ariaLabel, className }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const resize = () => {
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [value]);

  return (
    <textarea
      ref={ref}
      rows={1}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      aria-label={ariaLabel}
      className={`${className} resize-none overflow-hidden`}
    />
  );
}

export default function ResultsView({
  result,
  brief,
  onBriefChange,
  checklist,
  onChecklistChange,
  questions,
  onQuestionsChange,
  hasEdits,
}) {
  const { originalRequest, confirmed, unclear, missing, vagueTerms, verification } = result;

  function updateBriefField(field, value) {
    onBriefChange({ ...brief, [field]: value });
  }

  function updateChecklistItem(id, patch) {
    onChecklistChange(checklist.map((entry) => (entry.id === id ? { ...entry, ...patch } : entry)));
  }

  function removeChecklistItem(id) {
    onChecklistChange(checklist.filter((entry) => entry.id !== id));
  }

  function addChecklistItem() {
    onChecklistChange([
      ...checklist,
      {
        id: crypto.randomUUID(),
        item: '',
        checked: false,
        custom: true,
        sourceQuote: '',
        quoteVerified: false,
      },
    ]);
  }

  function updateQuestion(id, patch) {
    onQuestionsChange(questions.map((entry) => (entry.id === id ? { ...entry, ...patch } : entry)));
  }

  function removeQuestion(id) {
    onQuestionsChange(questions.filter((entry) => entry.id !== id));
  }

  function addQuestion() {
    onQuestionsChange([
      ...questions,
      { id: crypto.randomUUID(), priority: 'Medium', question: '', reason: '' },
    ]);
  }

  return (
    <div className="space-y-6">
      {/* Original request stays visible with vague words highlighted */}
      <OriginalRequestView originalRequest={originalRequest} vagueTerms={vagueTerms} />

      {/* Compact summary counts */}
      <section aria-label="Analysis summary" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <GlowCard as="div" className="rounded-xl border border-emerald-200 bg-emerald-50/85 p-3 backdrop-blur-sm">
          <p className="text-xs font-medium text-emerald-800">Confirmed</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-900">
            {confirmed.length}
          </p>
        </GlowCard>
        <GlowCard as="div" className="rounded-xl border border-amber-200 bg-amber-50/85 p-3 backdrop-blur-sm">
          <p className="text-xs font-medium text-amber-800">Unclear</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-amber-900">{unclear.length}</p>
        </GlowCard>
        <GlowCard as="div" className="rounded-xl border border-rose-200 bg-rose-50/85 p-3 backdrop-blur-sm">
          <p className="text-xs font-medium text-rose-800">Missing</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-rose-900">{missing.length}</p>
        </GlowCard>
        <GlowCard as="div" className="rounded-xl border border-slate-200/90 bg-white/90 p-3 backdrop-blur-sm">
          <p className="text-xs font-medium text-slate-600">Vague Words</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
            {vagueTerms.length}
          </p>
        </GlowCard>
      </section>

      {verification?.downgradedToUnclear > 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Server quote check moved {verification.downgradedToUnclear} item
          {verification.downgradedToUnclear > 1 ? 's' : ''} from Confirmed to Unclear because the
          quote could not be verified verbatim.
        </div>
      )}

      {/* Confirmed, Unclear, Missing breakdown */}
      <section aria-label="Scope breakdown" className="grid gap-4 lg:grid-cols-3">
        <GlowCard as="div" className="rounded-xl border border-emerald-200 bg-white/90 p-4 shadow-sm backdrop-blur-sm">
          <h2 className="text-base font-semibold text-emerald-900">
            Confirmed ({confirmed.length})
          </h2>
          {confirmed.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No concrete details confirmed yet.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {confirmed.map((entry, idx) => (
                <li
                  key={idx}
                  className="rounded-lg border border-emerald-100 bg-emerald-50/40 p-3"
                >
                  <p className="text-sm font-medium text-slate-900">{entry.item}</p>
                  <QuoteBadge quote={entry.quote} verified={entry.quoteVerified} />
                </li>
              ))}
            </ul>
          )}
        </GlowCard>

        <GlowCard as="div" className="rounded-xl border border-amber-200 bg-white/90 p-4 shadow-sm backdrop-blur-sm">
          <h2 className="text-base font-semibold text-amber-900">Unclear ({unclear.length})</h2>
          {unclear.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">Nothing flagged as unclear.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {unclear.map((entry, idx) => (
                <li key={idx} className="rounded-lg border border-amber-100 bg-amber-50/40 p-3">
                  <p className="text-sm font-medium text-slate-900">{entry.item}</p>
                  <p className="mt-1 text-xs text-slate-600">{entry.reason}</p>
                  <QuoteBadge quote={entry.quote} verified={entry.quoteVerified} />
                </li>
              ))}
            </ul>
          )}
        </GlowCard>

        <GlowCard as="div" className="rounded-xl border border-rose-200 bg-white/90 p-4 shadow-sm backdrop-blur-sm">
          <h2 className="text-base font-semibold text-rose-900">Missing ({missing.length})</h2>
          {missing.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">No major missing details spotted.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {missing.map((entry, idx) => (
                <li key={idx} className="rounded-lg border border-rose-100 bg-rose-50/40 p-3">
                  <p className="text-sm font-medium text-slate-900">{entry.item}</p>
                  <p className="mt-1 text-xs text-slate-600">{entry.impact}</p>
                </li>
              ))}
            </ul>
          )}
        </GlowCard>
      </section>

      {/* Flagged Vague Words */}
      <GlowCard
        aria-labelledby="vague-terms-heading"
        className="rounded-xl border border-slate-200/90 bg-white/90 p-4 shadow-sm backdrop-blur-sm sm:p-6"
      >
        <h2 id="vague-terms-heading" className="text-base font-semibold text-slate-900">
          Flagged Vague Words ({vagueTerms.length})
        </h2>
        {vagueTerms.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">No vague words detected in this request.</p>
        ) : (
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {vagueTerms.map((entry, idx) => (
              <li
                key={idx}
                className="flex flex-col rounded-lg border border-amber-200 bg-amber-50/50 px-3 py-2"
              >
                <span className="text-sm font-semibold text-amber-900">
                  &ldquo;{entry.term}&rdquo;
                </span>
                <span className="mt-0.5 text-xs text-slate-700">{entry.whyVague}</span>
              </li>
            ))}
          </ul>
        )}
      </GlowCard>

      {/* Editable Draft Brief */}
      <GlowCard
        aria-labelledby="brief-heading"
        className="rounded-xl border border-slate-200/90 bg-white/90 p-4 shadow-sm backdrop-blur-sm sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 id="brief-heading" className="text-base font-semibold text-slate-900">
              Draft Brief
            </h2>
            {hasEdits && (
              <span className="rounded-md bg-[#e8eef5] px-2 py-0.5 text-xs font-medium text-[#0f2440]">
                Edited
              </span>
            )}
          </div>
          <CopyButton label="Copy brief" getText={() => formatBriefForCopy(brief)} />
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Edit any field below. For Features and Deliverables, put one item per line.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="brief-overview"
              className="text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Overview
            </label>
            <textarea
              id="brief-overview"
              rows={2}
              value={brief.overview}
              onChange={(e) => updateBriefField('overview', e.target.value)}
              className={`${INPUT_BASE} resize-y`}
            />
          </div>

          <div>
            <label
              htmlFor="brief-features"
              className="text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Features (one per line)
            </label>
            <textarea
              id="brief-features"
              rows={4}
              value={brief.featuresText}
              onChange={(e) => updateBriefField('featuresText', e.target.value)}
              className={`${INPUT_BASE} resize-y`}
            />
          </div>

          <div>
            <label
              htmlFor="brief-deliverables"
              className="text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Deliverables (one per line)
            </label>
            <textarea
              id="brief-deliverables"
              rows={4}
              value={brief.deliverablesText}
              onChange={(e) => updateBriefField('deliverablesText', e.target.value)}
              className={`${INPUT_BASE} resize-y`}
            />
          </div>

          <div>
            <label
              htmlFor="brief-constraints"
              className="text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Constraints
            </label>
            <textarea
              id="brief-constraints"
              rows={2}
              value={brief.constraints}
              onChange={(e) => updateBriefField('constraints', e.target.value)}
              className={`${INPUT_BASE} resize-y`}
            />
          </div>

          <div>
            <label
              htmlFor="brief-dates"
              className="text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Dates
            </label>
            <textarea
              id="brief-dates"
              rows={2}
              value={brief.dates}
              onChange={(e) => updateBriefField('dates', e.target.value)}
              className={`${INPUT_BASE} resize-y`}
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="brief-responsibilities"
              className="text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Responsibilities
            </label>
            <textarea
              id="brief-responsibilities"
              rows={2}
              value={brief.responsibilities}
              onChange={(e) => updateBriefField('responsibilities', e.target.value)}
              className={`${INPUT_BASE} resize-y`}
            />
          </div>
        </div>
      </GlowCard>

      {/* Editable Deliverables Checklist (Confirmed only) */}
      <GlowCard
        aria-labelledby="checklist-heading"
        className="rounded-xl border border-slate-200/90 bg-white/90 p-4 shadow-sm backdrop-blur-sm sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="checklist-heading" className="text-base font-semibold text-slate-900">
            Deliverables Checklist (Confirmed Only)
          </h2>
          <CopyButton label="Copy checklist" getText={() => formatChecklistForCopy(checklist)} />
        </div>

        {checklist.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            No confirmed deliverables yet. Clarify scope with the client first, or add one below.
          </p>
        ) : (
          <ul className="mt-3 space-y-2.5">
            {checklist.map((entry, idx) => (
              <li
                key={entry.id}
                className="rounded-lg border border-slate-200 bg-slate-50/50 p-3"
              >
                <div className="flex items-start gap-3">
                  <input
                    id={`checklist-check-${entry.id}`}
                    type="checkbox"
                    checked={entry.checked}
                    onChange={(e) => updateChecklistItem(entry.id, { checked: e.target.checked })}
                    aria-label={`Mark deliverable ${idx + 1} complete`}
                    className="mt-2 h-4 w-4 shrink-0 rounded border-slate-300 accent-[#0f2440] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f2440]"
                  />
                  <div className="min-w-0 flex-1">
                    <input
                      type="text"
                      value={entry.item}
                      onChange={(e) => updateChecklistItem(entry.id, { item: e.target.value })}
                      placeholder="Deliverable item"
                      aria-label={`Deliverable ${idx + 1} text`}
                      className={`w-full rounded-lg border border-slate-300 bg-white/95 px-2.5 py-1.5 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f2440] ${
                        entry.checked ? 'line-through text-slate-500' : ''
                      }`}
                    />
                    {!entry.custom && (
                      <QuoteBadge quote={entry.sourceQuote} verified={entry.quoteVerified} />
                    )}
                    {entry.custom && (
                      <span className="mt-1.5 inline-block text-xs text-slate-500">
                        Added manually
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeChecklistItem(entry.id)}
                    aria-label={`Remove deliverable ${idx + 1}`}
                    className="shrink-0 rounded-md px-2 py-1 text-xs font-medium text-slate-500 transition-colors duration-150 hover:bg-rose-50 hover:text-rose-700 active:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f2440]"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <button
          type="button"
          onClick={addChecklistItem}
          className="mt-3 rounded-lg border border-dashed border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#0f2440] transition-colors duration-150 hover:border-[#0f2440]/50 hover:bg-[#e8eef5] active:bg-[#cfdceb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f2440]"
        >
          + Add deliverable
        </button>
      </GlowCard>

      {/* Editable Client Questions ordered High, Medium, Low */}
      <GlowCard
        aria-labelledby="questions-heading"
        className="rounded-xl border border-slate-200/90 bg-white/90 p-4 shadow-sm backdrop-blur-sm sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="questions-heading" className="text-base font-semibold text-slate-900">
            Questions for the Client ({questions.length})
          </h2>
          <CopyButton label="Copy questions" getText={() => formatQuestionsForCopy(questions)} />
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Edit, reorder priority, or add questions. Copy automatically orders them High, Medium,
          Low.
        </p>

        {questions.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">No questions listed.</p>
        ) : (
          <ol className="mt-3 space-y-2.5">
            {questions.map((entry, idx) => (
              <li
                key={entry.id}
                className="rounded-lg border border-slate-200 bg-slate-50/50 p-3"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
                  <select
                    value={entry.priority}
                    onChange={(e) => updateQuestion(entry.id, { priority: e.target.value })}
                    aria-label={`Priority for question ${idx + 1}`}
                    className={`w-28 shrink-0 rounded-md border px-2 py-1.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f2440] ${
                      PRIORITY_STYLES[entry.priority] || PRIORITY_STYLES.Low
                    }`}
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                  <AutoGrowTextarea
                    value={entry.question}
                    onChange={(e) => updateQuestion(entry.id, { question: e.target.value })}
                    placeholder="Question for the client"
                    ariaLabel={`Question ${idx + 1} text`}
                    className="w-full rounded-lg border border-slate-300 bg-white/95 px-2.5 py-1.5 text-sm font-medium leading-relaxed text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f2440]"
                  />
                  <button
                    type="button"
                    onClick={() => removeQuestion(entry.id)}
                    aria-label={`Remove question ${idx + 1}`}
                    className="self-end rounded-md px-2 py-1 text-xs font-medium text-slate-500 transition-colors duration-150 hover:bg-rose-50 hover:text-rose-700 active:bg-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f2440] sm:self-start"
                  >
                    Remove
                  </button>
                </div>
                <AutoGrowTextarea
                  value={entry.reason}
                  onChange={(e) => updateQuestion(entry.id, { reason: e.target.value })}
                  placeholder="Why this question matters (optional)"
                  ariaLabel={`Reason for question ${idx + 1}`}
                  className="mt-2 w-full rounded-lg border border-slate-200 bg-white/95 px-2.5 py-1.5 text-xs leading-relaxed text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f2440]"
                />
              </li>
            ))}
          </ol>
        )}

        <button
          type="button"
          onClick={addQuestion}
          className="mt-3 rounded-lg border border-dashed border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#0f2440] transition-colors duration-150 hover:border-[#0f2440]/50 hover:bg-[#e8eef5] active:bg-[#cfdceb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f2440]"
        >
          + Add question
        </button>
      </GlowCard>
    </div>
  );
}
