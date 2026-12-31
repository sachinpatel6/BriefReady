export default function Header() {
  return (
    <header className="border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-4 sm:px-6">
        <img
          src="/logo.jpg"
          alt="BriefReady logo"
          width="44"
          height="44"
          className="h-11 w-11 shrink-0 rounded-lg border border-slate-200 bg-white object-cover"
        />
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#0f2440] sm:text-2xl">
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
