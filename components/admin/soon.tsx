/** What /admin and /login show while the panel is switched off in lib/cms/open.ts. */
export default function Soon() {
  return (
    <main className="grid min-h-dvh place-items-center bg-gold p-5">
      <div className="grid justify-items-center gap-6 text-center">
        <img
          src="/lp/logo-ink.svg"
          width={214}
          height={32}
          alt="Bombay Blokes"
        />
        <h1 className="text-5xl leading-none font-bold sm:text-7xl">
          Coming soon
        </h1>
        <a href="/" className="py-3 font-semibold underline">
          Back to the website
        </a>
      </div>
    </main>
  );
}
