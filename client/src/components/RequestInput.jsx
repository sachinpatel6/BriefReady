import { MAX_REQUEST_LENGTH } from '../data/exampleRequest.js';

export default function RequestInput({
  value,
  onChange,
  onSubmit,
  onTryExample,
  onClear,
  loading,
  error,
  overwritePrompt,
  onConfirmOverwrite,
  onCancelOverwrite,
}) {
  const charCount = value.length;
  const isOverLimit = charCount > MAX_REQUEST_LENGTH;

  return (
    <section
      aria-labelledby="request-heading"
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <label
          id="request-heading"
          htmlFor="client-request"
          className="text-base font-semibold text-slate-900"
        >
          Paste the client&apos;s project request
        </label>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onTryExample}
            disabled={loading}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Try an example
          </button>
          {value.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              disabled={loading}
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <form onSubmit={onSubmit} className="mt-3 space-y-3">
        <textarea
          id="client-request"
          name="request"
          rows={6}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={loading}
          placeholder="Example: Hi, I need a modern simple website for my clinic ASAP..."
          className={`w-full resize-y rounded-lg border px-3 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-600 sm:text-base ${
            isOverLimit ? 'border-rose-400 bg-rose-50/40' : 'border-slate-300'
          }`}
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-600">
            <span className="font-semibold text-slate-700">Privacy note:</span> Do not paste
            confidential or sensitive client data.
          </p>
          <span
            className={`text-xs font-medium tabular-nums ${
              isOverLimit ? 'text-rose-700' : 'text-slate-500'
            }`}
          >
            {charCount.toLocaleString()} / {MAX_REQUEST_LENGTH.toLocaleString()} characters
          </span>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800"
          >
            {error}
          </div>
        )}

        {overwritePrompt && (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-lg border border-amber-300 bg-amber-50 p-3.5 sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="text-sm text-amber-950">
              {overwritePrompt === 'clear'
                ? 'You have edited the draft below. Clearing will discard your edits.'
                : 'You have edited the draft below. Running a new analysis will overwrite your edits.'}
            </p>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={onCancelOverwrite}
                className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                Keep editing
              </button>
              <button
                type="button"
                onClick={onConfirmOverwrite}
                className="rounded-lg bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                {overwritePrompt === 'clear' ? 'Discard & clear' : 'Overwrite & analyse'}
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:bg-indigo-400 sm:w-auto"
          >
            {loading && (
              <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
              />
            )}
            {loading ? 'Analysing...' : 'Analyse'}
          </button>

          {loading && (
            <p role="status" aria-live="polite" className="text-sm text-slate-600">
              Analysing your request and verifying quotes… This usually takes about 8 seconds.
            </p>
          )}
        </div>
      </form>
    </section>
  );
}
