export default function Header() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            BriefReady
          </h1>
          <p className="text-xs text-slate-600 sm:text-sm">
            Turn vague client requests into clear, quote-checked project briefs.
          </p>
        </div>
      </div>
    </header>
  );
}
