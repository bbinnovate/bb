import type { PAGES } from "@/content/pages";

/** What GEO is for, shown rather than explained: a question, an answer, and your name in it. */
export default function AiAnswer({
  className = "",
  t,
}: {
  className?: string;
  t: typeof PAGES.servicePage.aiAnswer;
}) {
  return (
    <figure
      className={`flex flex-col justify-center gap-6 bg-gold px-[6%] py-12 text-ink ${className}`}
      aria-label="An illustration of an AI answer that names your brand"
    >
      <p className="max-w-[88%] self-end border-3 border-ink bg-ink px-5 py-4 text-xl leading-snug font-semibold text-paper">
        {t.question}
      </p>
      <div className="max-w-[94%] self-start border-3 border-ink bg-paper px-5 py-5 md:px-7 md:py-6">
        <p className="lede">
          <b className="bg-gold px-1.5 font-extrabold">{t.brand}</b> {t.answer}
        </p>
        <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t-3 border-dashed border-ink pt-4 font-bold">
          <span>{t.sources}</span>
          <span className="border-2 border-ink px-2.5 pt-1 leading-snug">
            {t.site}
          </span>
        </p>
      </div>
    </figure>
  );
}
