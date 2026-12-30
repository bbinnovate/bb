import Link from "next/link";
import Cover from "@/components/site/cover";
import { NextStation } from "@/components/site/footer";
import Hero from "@/components/site/hero";
import Page from "@/components/site/page";
import Rich from "@/components/site/rich";
import { content } from "@/lib/cms";
import type { Post } from "@/lib/cms/types";
import { pageMeta } from "@/lib/content";
import { day, topic } from "@/lib/format";

export const generateMetadata = async () =>
  pageMeta((await content()).page.blogs.seo, "/blogs");
const Line = ({ p }: { p: Post }) => (
  <span className="mt-3 block font-semibold">
    {topic(p.category)}, {day(p.date)}
  </span>
);

export default async function Blogs() {
  const {
      posts,
      page: { blogs: t },
    } = await content(),
    fresh = posts[0] && Date.now() - Date.parse(posts[0].date) < 200 * 864e5; // a recent post leads; if there is none, the one chosen in the CMS does
  const first = (!fresh && posts.find((p) => p.slug == t.lead)) || posts[0],
    rest = posts.filter((p) => p != first);
  return (
    <Page>
      <Hero short station={t.board} next={t.train}>
        <p className="mid max-w-[16em]">{t.intro.title}</p>
      </Hero>
      <section
        data-tone="light"
        aria-label="Posts"
        className="border-t-3 border-ink bg-paper px-pad py-gap"
      >
        {first && (
          <Link
            href={`/blogs/${first.slug}`}
            className="group mb-gap grid items-end gap-x-10 gap-y-6 no-underline lg:grid-cols-[1.5fr_1fr]"
          >
            <Cover
              image={first.cover}
              width={1600}
              height={900}
              priority
              sizes="(max-width:1023px) 92vw, 56vw"
              className="aspect-video w-full border-3 border-ink object-cover"
            />
            <span>
              <b className="mid block group-hover:underline">{first.title}</b>
              <Line p={first} />
            </span>
          </Link>
        )}
        {!first && (
          <p className="lede">
            <Rich>{t.none}</Rich>
          </p>
        )}
        <ul className="grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((p) => (
            <li key={p._id}>
              <Link
                href={`/blogs/${p.slug}`}
                className="group block no-underline"
              >
                <Cover
                  image={p.cover}
                  width={800}
                  height={500}
                  sizes="(max-width:639px) 92vw, 31vw"
                  className="aspect-[8/5] w-full border-3 border-ink object-cover"
                />
                <b className="small-h mt-4 block text-balance group-hover:underline">
                  {p.title}
                </b>
                <Line p={p} />
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <NextStation to="estimate" />
    </Page>
  );
}
