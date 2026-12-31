// In the CMS preview every text carries its own address, written in characters that don't show.
// The preview page reads the address, removes it, and knows which field a click belongs to.
const ZERO = 0x2061; // four invisible characters, two bits each
export const MARKS = /[\u2061-\u2064]+/g;
export const plain = (s: string) => s.replace(MARKS, "");
export const encode = (s: string) =>
  [...s]
    .map((c) => {
      const n = c.charCodeAt(0);
      return [n >> 6, n >> 4, n >> 2, n]
        .map((x) => String.fromCharCode(ZERO + (x & 3)))
        .join("");
    })
    .join("");
export const decode = (m: string) =>
  (m.match(/.{4}/g) || [])
    .map((q) =>
      String.fromCharCode(
        [...q].reduce((n, c) => (n << 2) | (c.charCodeAt(0) - ZERO), 0),
      ),
    )
    .join("");

/** The address a text carries, for parts of the page that redraw their own lettering. */
export const keyOf = (s: string) => {
  const m = s.match(MARKS);
  return m ? decode(m[m.length - 1]) : undefined;
};
/** The address of a field that sits next to this text, for pictures, videos and settings shown as words. */
export const beside = (s: string, field: string) =>
  keyOf(s)?.replace(/[^.:]+$/, field);
/** For a picture beside words that already say it: no description, only its address in the preview. */
export const quiet = <T extends { alt: string }>(i: T): T => ({
  ...i,
  alt: (i.alt.match(MARKS) ?? []).join(""),
});

// Fields that are settings rather than words on the page.
const SETTING =
  /^(_.*|slug|href|src|light|props|type|service|category|team|date|video|url|estimate|inputType|mode|id|price|w|h|seo|first|lead|phoneLink|phone2Link|jobsPhoneLink|visibility|icon|amount|dependentOn)$/;
const WORDS = /^(lead|estimate)$/; // a setting on some pages, a sentence on others
export function mark<T>(id: string, data: T): T {
  const walk = (v: unknown, path: string): unknown => {
    if (typeof v == "string") return v ? v + encode(`${id}:${path}`) : v;
    if (Array.isArray(v)) return v.map((x, i) => walk(x, `${path}.${i}`));
    if (!v || typeof v != "object") return v;
    const o = v as Record<string, unknown>,
      at = (k: string) => (path ? `${path}.${k}` : k);
    // a picture is found through its description, even an empty one
    if (typeof o.src == "string")
      return { ...o, alt: String(o.alt ?? "") + encode(`${id}:${path}`) };
    return Object.fromEntries(
      Object.entries(o).map(([k, x]) => [
        k,
        SETTING.test(k) && !(WORDS.test(k) && / /.test(String(x)))
          ? x
          : walk(x, at(k)),
      ]),
    );
  };
  return walk(data, "") as T;
}
