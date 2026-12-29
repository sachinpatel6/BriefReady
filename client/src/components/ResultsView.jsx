import OriginalRequestView from './OriginalRequestView.jsx';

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

function BriefTextField({ label, value }) {
  const isTbc = value.trim().toLowerCase() === 'to be confirmed';
  return (
    <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</dt>
      <dd
        className={`mt-1 text-sm leading-relaxed ${
          isTbc ? 'italic text-slate-500' : 'text-slate-900'
        }`}
      >
        {value}
      </dd>
    </div>
  );
}

function BriefListField({ label, items }) {
  return (
    <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-1">
        <ul className="list-disc space-y-1 pl-5 text-sm text-slate-900">
          {items.map((item, idx) => {
            const isTbc = item.trim().toLowerCase() === 'to be confirmed';
            return (
              <li key={idx} className={isTbc ? 'italic text-slate-500' : undefined}>
                {item}
              </li>
            );
          })}
        </ul>
      </dd>
    </div>
  );
}

export default function ResultsView({ result }) {
  const {
    originalRequest,
    confirmed,
    unclear,
    missing,
    vagueTerms,
    brief,
    deliverablesChecklist,
    questions,
    verification,
  } = result;

  return (
    <div className="space-y-6">
      {/* Original request stays visible with vague words highlighted */}
      <OriginalRequestView originalRequest={originalRequest} vagueTerms={vagueTerms} />

      {/* Compact summary counts */}
      <section aria-label="Analysis summary" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
          <p className="text-xs font-medium text-emerald-800">Confirmed</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-900">
            {confirmed.length}
          </p>
        </div>
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
          <p className="text-xs font-medium text-amber-800">Unclear</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-amber-900">
            {unclear.length}
          </p>
        </div>
        <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3">
          <p className="text-xs font-medium text-rose-800">Missing</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-rose-900">{missing.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-3">
          <p className="text-xs font-medium text-slate-600">Vague Words</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
            {vagueTerms.length}
          </p>
        </div>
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
        {/* Confirmed */}
        <div className="rounded-xl border border-emerald-200 bg-white p-4 shadow-sm">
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
        </div>

        {/* Unclear */}
        <div className="rounded-xl border border-amber-200 bg-white p-4 shadow-sm">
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
        </div>

        {/* Missing */}
        <div className="rounded-xl border border-rose-200 bg-white p-4 shadow-sm">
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
        </div>
      </section>

      {/* Flagged Vague Words */}
      <section
        aria-labelledby="vague-terms-heading"
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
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
                <span className="text-sm font-semibold text-amber-900">&ldquo;{entry.term}&rdquo;</span>
                <span className="mt-0.5 text-xs text-slate-700">{entry.whyVague}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Draft Brief */}
      <section
        aria-labelledby="brief-heading"
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
      >
        <h2 id="brief-heading" className="text-base font-semibold text-slate-900">
          Draft Brief
        </h2>
        <dl className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <BriefTextField label="Overview" value={brief.overview} />
          </div>
          <BriefListField label="Features" items={brief.features} />
          <BriefListField label="Deliverables" items={brief.deliverables} />
          <BriefTextField label="Constraints" value={brief.constraints} />
          <BriefTextField label="Dates" value={brief.dates} />
          <div className="sm:col-span-2">
            <BriefTextField label="Responsibilities" value={brief.responsibilities} />
          </div>
        </dl>
      </section>

      {/* Deliverables Checklist (Confirmed only) */}
      <section
        aria-labelledby="checklist-heading"
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
      >
        <h2 id="checklist-heading" className="text-base font-semibold text-slate-900">
          Deliverables Checklist (Confirmed Only)
        </h2>
        {deliverablesChecklist.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">
            No confirmed deliverables yet. Clarify scope with the client first.
          </p>
        ) : (
          <ul className="mt-3 space-y-2.5">
            {deliverablesChecklist.map((entry, idx) => (
              <li
                key={idx}
                className="flex items-start gap-3 rounded-lg border border-slate-200 bg-slate-50/50 p-3"
              >
                <span
                  aria-hidden="true"
                  className="mt-0.5 inline-block h-4 w-4 shrink-0 rounded border border-emerald-500 bg-emerald-50"
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900">{entry.item}</p>
                  <QuoteBadge quote={entry.sourceQuote} verified={entry.quoteVerified} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Client Questions ordered High, Medium, Low */}
      <section
        aria-labelledby="questions-heading"
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
      >
        <h2 id="questions-heading" className="text-base font-semibold text-slate-900">
          Questions for the Client ({questions.length})
        </h2>
        {questions.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">No questions generated.</p>
        ) : (
          <ol className="mt-3 space-y-2.5">
            {questions.map((entry, idx) => (
              <li
                key={idx}
                className="rounded-lg border border-slate-200 bg-slate-50/50 p-3"
              >
                <div className="flex flex-wrap items-start gap-2">
                  <span
                    className={`inline-flex shrink-0 items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${
                      PRIORITY_STYLES[entry.priority] || PRIORITY_STYLES.Low
                    }`}
                  >
                    {entry.priority}
                  </span>
                  <p className="text-sm font-medium text-slate-900">{entry.question}</p>
                </div>
                <p className="mt-1.5 text-xs text-slate-600">{entry.reason}</p>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
