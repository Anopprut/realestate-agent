export default function LineButton({ lineId }: { lineId: string | null | undefined }) {
  if (!lineId) return null;

  const href = `https://line.me/R/ti/p/${encodeURIComponent(lineId)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-[#06C755] px-4 py-3 text-sm font-semibold text-white shadow-soft-lg transition-transform hover:scale-105"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5 flex-none fill-white" aria-hidden>
        <path d="M12 2C6.48 2 2 5.66 2 10.2c0 4.06 3.58 7.46 8.42 8.1.33.07.78.22.89.5.1.26.07.66.03.92l-.14.9c-.04.26-.2 1.03.9.56 1.1-.47 5.96-3.5 8.13-6 .1-.1 1.77-2.06 1.77-5-.02-4.52-4.52-8.18-10-8.18Z" />
      </svg>
      แชท LINE
    </a>
  );
}
