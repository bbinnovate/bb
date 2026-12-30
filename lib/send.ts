// Forms post to the same /api routes your current site uses.
export async function send(
  url: string,
  body: unknown,
): Promise<{ ok: true; data: Record<string, unknown> } | { ok: false }> {
  if (document.documentElement.dataset.draft) return { ok: true, data: {} }; // the CMS preview shows the thank-you message but sends nothing
  try {
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20000),
    });
    return r.ok
      ? { ok: true, data: await r.json().catch(() => ({})) }
      : { ok: false };
  } catch {
    return { ok: false };
  }
}
export const mailto = (
  to: string,
  subject: string,
  lines: [string, string | undefined][],
) =>
  `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    lines
      .filter(([, v]) => v)
      .map(([k, v]) => `${k}: ${v}`)
      .join("\n"),
  )}`;

const digits = (v: string) => v.replace(/\D/g, "");
// Indian mobiles go out as the 10 digits your API gets today; landlines as typed; other countries with their code.
const tidy = (v: string) => {
  const d = digits(v),
    m = d.replace(/^(91|0)(?=[6-9]\d{9}$)/, "");
  return /^[6-9]\d{9}$/.test(m)
    ? m
    : /^\s*(\+|00)/.test(v)
      ? "+" + d.replace(/^00/, "")
      : d;
};
const phone = (v: string) => {
  const t = tidy(v);
  return t[0] == "+"
    ? (/^\+[1-9]\d{7,14}$/.test(t) && !/^\+91/.test(t)) ||
        /^\+91\d{10}$/.test(t)
    : /^0?\d{10}$/.test(t);
};
type Say = {
  email: string;
  emailWrong: string;
  phone: string;
  phoneWrong: string;
};
export const phoneOut = tidy;
/** Each check returns the message to show, or nothing when the answer is fine. */
export const checks = (say: Say) => ({
  need: (v: string, message: string) => (v.trim() ? "" : message),
  email: (v: string) =>
    !v.trim()
      ? say.email
      : /^\S+@\S+\.\S{2,}$/.test(v.trim())
        ? ""
        : say.emailWrong,
  phone: (v: string) =>
    !v.trim() ? say.phone : phone(v) ? "" : say.phoneWrong,
});
