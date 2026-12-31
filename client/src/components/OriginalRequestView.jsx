import GlowCard from './GlowCard.jsx';

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Safely highlights exact flagged vague terms inside the original text using React JSX.
function renderHighlightedText(text, vagueTerms) {
  const uniqueTerms = [...new Set(vagueTerms.map((v) => v.term.trim()).filter(Boolean))];
  if (uniqueTerms.length === 0) return text;

  // Match longer phrases first so "really nice" highlights together before "nice".
  uniqueTerms.sort((a, b) => b.length - a.length);
  const pattern = uniqueTerms
    .map((term) => {
      const escaped = escapeRegex(term);
      const startBoundary = /^\w/.test(term) ? '\\b' : '';
      const endBoundary = /\w$/.test(term) ? '\\b' : '';
      return `${startBoundary}${escaped}${endBoundary}`;
    })
    .join('|');

  const regex = new RegExp(`(${pattern})`, 'gi');
  const termSet = new Set(uniqueTerms.map((t) => t.toLowerCase()));
  const parts = text.split(regex);

  return parts.map((part, index) => {
    if (termSet.has(part.toLowerCase())) {
      return (
        <mark
          key={`${part}-${index}`}
          className="rounded bg-amber-200/80 px-1 py-0.5 text-slate-900"
        >
          {part}
        </mark>
      );
    }
    return <span key={index}>{part}</span>;
  });
}

export default function OriginalRequestView({ originalRequest, vagueTerms }) {
  return (
    <GlowCard
      aria-labelledby="original-request-heading"
      className="rounded-xl border border-slate-200/90 bg-white/90 p-4 shadow-sm backdrop-blur-sm sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="original-request-heading" className="text-base font-semibold text-slate-900">
          Original Request
        </h2>
        {vagueTerms.length > 0 && (
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-600">
            <span className="inline-block h-3 w-3 rounded bg-amber-200/90" aria-hidden="true" />
            Highlighted words are vague terms
          </span>
        )}
      </div>
      <p className="mt-3 whitespace-pre-wrap rounded-lg bg-slate-50/95 p-3.5 text-sm leading-relaxed text-slate-800 sm:text-base">
        {renderHighlightedText(originalRequest, vagueTerms)}
      </p>
    </GlowCard>
  );
}
