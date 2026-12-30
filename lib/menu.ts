import type { PAGES } from "@/content/pages";
import { quiet } from "@/lib/cms/marks";
import { PATH } from "@/lib/cms/paths";
import type { Board } from "@/lib/cms/types";
import { size } from "@/lib/content";

export type MenuStop = {
  label: string;
  href: string;
  board?: Board;
  image?: ReturnType<typeof size>;
};

/** Each menu link with what its station shows: the board of the page it opens, or a picture for BB Studios and Bomb.AI. */
export function menuStops(page: typeof PAGES): MenuStop[] {
  const { studios, ai } = page.home,
    all = page as unknown as Record<string, { board?: Board }>;
  return page.site.menu.map(({ label, href }) => {
    const id = Object.keys(PATH).find((k) => PATH[k] == href),
      image =
        href == studios.button.href
          ? studios.poster
          : href == ai.button.href
            ? ai.images[0]
            : undefined;
    return {
      label,
      href,
      board: id ? all[id]?.board : undefined,
      image: image && size(quiet(image)),
    };
  });
}
