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
      className="rounded-xl border border-white/75 bg-white/72 p-4 shadow-sm ring-1 ring-slate-900/5 backdrop-blur-md sm:p-6"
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
            className="rounded-lg border border-slate-300 bg-white/90 px-3 py-1.5 text-sm font-medium text-[#0f2440] transition-colors duration-150 hover:border-[#0f2440]/40 hover:bg-[#e8eef5] active:bg-[#cfdceb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f2440] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Try an example
          </button>
          {value.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              disabled={loading}
              className="rounded-lg border border-transparent px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-200/80 hover:text-[#0f2440] active:bg-slate-300/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f2440] disabled:cursor-not-allowed disabled:opacity-50"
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
          className={`w-full resize-y rounded-lg border bg-white/95 px-3 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f2440] disabled:cursor-not-allowed disabled:bg-slate-100/90 disabled:text-slate-600 sm:text-base ${
            isOverLimit ? 'border-rose-400 bg-rose-50/70' : 'border-slate-300'
          }`}
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-700">
            <span className="font-semibold text-slate-900">Privacy note:</span> Do not paste
            confidential or sensitive client data. Text is sent to Google Gemini, whose free tier
            may use and review it.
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
                className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 transition-colors duration-150 hover:bg-amber-100 active:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f2440]"
              >
                Keep editing
              </button>
              <button
                type="button"
                onClick={onConfirmOverwrite}
                className="rounded-lg bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-amber-800 active:bg-amber-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f2440]"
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
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#0f2440] bg-[#0f2440] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:border-[#1a3a63] hover:bg-[#1a3a63] active:border-[#09172a] active:bg-[#09172a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f2440] disabled:cursor-not-allowed disabled:border-[#0f2440]/55 disabled:bg-[#0f2440]/55 sm:w-auto"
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
