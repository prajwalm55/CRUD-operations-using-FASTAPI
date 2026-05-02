export default function Header() {
  return (
    <header className="mb-8">
      <div className="flex items-center gap-3 mb-2">
        <span
          className="inline-flex h-10 w-10 items-center justify-center
                     rounded-2xl bg-white/85 backdrop-blur-md
                     shadow-[0_8px_20px_-8px_rgba(15,23,42,.4)]
                     text-xl"
          aria-hidden="true"
        >
          📦
        </span>
        <h1 className="title-shimmer text-4xl sm:text-5xl font-extrabold tracking-tight m-0">
          Products
        </h1>
      </div>
      <p className="text-white/85 text-sm drop-shadow max-w-prose">
        Manage your catalog. Add, edit, and remove products in real time.
      </p>
    </header>
  );
}
