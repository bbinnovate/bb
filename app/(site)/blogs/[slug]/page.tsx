import Link from "next/link";
import { notFound } from "next/navigation";
import Blocks from "@/components/site/blocks";
import Cover from "@/components/site/cover";
import { NextStation } from "@/components/site/footer";
import Page from "@/components/site/page";
import { content, live } from "@/lib/cms";
import { beside, plain } from "@/lib/cms/marks";
import { day, topic } from "@/lib/format";

type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = async () =>
  (await live()).posts.map((p) => ({ slug: p.slug }));
export async function generateMetadata({ params }: P) {
  const { slug } = await params,
    p = (await content()).posts.find((p) => p.slug == slug);
  if (!p) return {};
  const title = plain(p.title),
    first = p.blocks.flatMap((b) =>
      b.type == "paragraph" && b.text.length > 60 ? [plain(b.text)] : [],
    )[0],
    description =
      first
        ?.replace(/<[^>]+>|&nbsp;/g, " ")
        .slice(0, 155)
        .replace(/\s+\S*$/, "") || title;
  return {
    title: `${title} | Bombay Blokes`,
    description,
    alternates: { canonical: `/blogs/${p.slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      images: [p.cover.src || "/lp/poster-d.webp"],
    },
  };
}

export default async function PostPage({ params }: P) {
  const { slug } = await params,
    { posts, page } = await content(),
    at = posts.findIndex((p) => p.slug == slug),
    p = posts[at];
  if (!p) notFound();
  const next = posts[(at + 1) % posts.length];
  return (
    <Page>
      <article>
        <header
          data-tone="light"
          className="bg-paper px-pad pt-[clamp(120px,19vh,200px)] pb-10"
        >
          <Link href="/blogs" className="text-xl font-bold underline">
            {page.blogs.back}
          </Link>
          <h1 className="big mt-5 max-w-[13em]">{p.title}</h1>
          <p data-cms={beside(p.title, "category")} className="lede mt-6">
            {topic(p.category)}, {day(p.date)}
          </p>
        </header>
        {p.cover.src && (
          <Cover
            image={p.cover}
            width={1600}
            height={800}
            priority
            sizes="100vw"
            className="max-h-[80vh] w-full border-y-3 border-ink object-cover"
          />
        )}
        <div
          data-tone="light"
          className="grid bg-paper px-pad py-gap lg:grid-cols-[1fr_2.4fr]"
        >
          <div className="lg:col-start-2">
            <Blocks blocks={p.blocks} />
          </div>
        </div>
      </article>
      {next == p ? (
        <NextStation to="contact" />
      ) : (
        <NextStation name={next.title} href={`/blogs/${next.slug}`} />
      )}
    </Page>
  );
}
