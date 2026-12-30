import Link from "next/link";
import { Button } from "@/components/ui/button";
import { content } from "@/lib/cms";

/** The last thing before the next station: a plain way to hire us for what the page was about. */
export default async function Ask({
  title,
  est,
}: {
  title: string;
  est?: string;
}) {
  const bar = (await content()).page.site.askBar;
  return (
    <section
      data-tone="light"
      className="flex flex-wrap items-center justify-between gap-x-10 gap-y-7 border-t-3 border-ink bg-paper px-pad py-[clamp(48px,8vh,88px)]"
    >
      <h2 className="mid max-w-[13em]">{title}</h2>
      <div className="flex flex-wrap gap-3">
        <Button asChild size="lg" variant="ink">
          <Link href={bar.start.href}>{bar.start.label}</Link>
        </Button>
        {est && (
          <Button asChild size="lg" variant="outline">
            <Link href={est}>{bar.estimate}</Link>
          </Button>
        )}
      </div>
    </section>
  );
}
