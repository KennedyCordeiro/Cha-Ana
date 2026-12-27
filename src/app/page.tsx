export default function Home() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-12">
      {/* Subtle decorative background blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#c86d51]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full bg-[#5c7457]/10 blur-3xl"
      />

      <div className="relative z-10 flex w-full max-w-xl flex-col items-center rounded-3xl border border-[#e7dfd5] bg-[#fffdf9]/90 px-8 py-14 text-center shadow-sm backdrop-blur-sm sm:px-14 sm:py-16">
        {/* Minimalist house icon */}
        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#faf7f2] ring-1 ring-[#e7dfd5]">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-8 w-8 text-[#c86d51]"
            aria-hidden="true"
          >
            <path d="M3 10.5L12 3l9 7.5" />
            <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
            <path d="M9.5 21v-6.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V21" />
          </svg>
        </div>

        <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#e7dfd5] bg-[#faf7f2] px-4 py-1 text-xs font-medium tracking-widest text-[#5c7457] uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-[#c86d51]" />
          Chá de Casa Nova
        </span>

        <h1 className="font-serif text-4xl font-semibold tracking-tight text-[#2d2a26] sm:text-5xl">
          Site em andamento
        </h1>

        <p className="mt-5 max-w-md text-base leading-relaxed text-[#78716c] sm:text-lg">
          Estamos arrumando cada cantinho com carinho. Em breve você poderá
          conferir os detalhes do nosso encontro e a lista de presentes por aqui.
        </p>

        <div className="mt-10 flex items-center gap-3 text-xs font-medium tracking-wide text-[#78716c]/80">
          <span className="h-px w-8 bg-[#e7dfd5]" />
          <span>Em breve novidades</span>
          <span className="h-px w-8 bg-[#e7dfd5]" />
        </div>
      </div>
    </main>
  );
}
