"use client";
import { post } from "@/legacy/ads/send";
import { useState } from "react";
import { ArrowRight, Check, Star, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { ChevronDown } from "lucide-react";
import { getUtmParams } from "@/legacy/lib/utm";
import { plain } from "@/lib/cms/marks";
import { usePaid } from "@/legacy/ads/text";

export function Hero() {
  const { hero: t, form: f } = usePaid();
  const [sending, setSending] = useState(false);
  const [hasDoneAds, setHasDoneAds] = useState<string>("");

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);

    const hasDoneAdsVal = (
      hasDoneAds || String(formData.get("hasDoneAds") || "")
    ).trim();
    const last3MonthsSpendVal = String(
      formData.get("last3MonthsSpend") || "",
    ).trim();

    // the options' words come from the CMS, whose preview adds invisible characters to them
    const option = (name: string) => {
      const value = formData.get(name);
      return typeof value === "string" ? plain(value) : value;
    };

    setSending(true);
    try {
      const response = await post("/api/ads-enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          phone: formData.get("phone"),
          email: formData.get("email"),
          brand: formData.get("brand"),
          hasDoneAds: hasDoneAdsVal,
          last3MonthsSpend: last3MonthsSpendVal,
          doneAdsBefore: hasDoneAdsVal,
          last_3_months_spend: last3MonthsSpendVal,
          "Have you done ADS before?": hasDoneAdsVal,
          "Last 3 Months Spend": last3MonthsSpendVal,
          budget: option("budget"),
          challenge: option("challenge"),
          goals: formData.get("goals"),
          source: "paid-marketing-hero",
          ...getUtmParams(),
        }),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || f.messages.errorText);

      // Redirect only after successful submission
      window.location.href = "/thank-you";
    } catch (error) {
      toast.error(f.messages.errorTitle, {
        description:
          error instanceof Error ? error.message : f.messages.errorUnknown,
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <section
      id="top"
      className=" relative overflow-hidden  lg:pb-16 md:pb-24 pb-6 md:pt-36 pt-28"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 -right-40 size-[38rem] rounded-full bg-secondary/25 blur-[120px]"
      />
      <div
        aria-hidden
        className=" py-10 sm:py-[60px] lg:py-20 pointer-events-none absolute -bottom-52 -left-40 size-[32rem] rounded-full bg-muted blur-[110px]"
      />

      <div className="container relative grid items-start gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div className="animate-rise lg:mt-10 mt-0">
          <div className="border-border bg-surface inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 subtitle font-semibold shadow-soft">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-secondary opacity-70" />
              <span className="relative inline-flex size-2 rounded-full bg-secondary" />
            </span>
            {t.eyebrow}
          </div>

          <span
            className="mt-6 block text-[1.9rem] font-extrabold sm:text-[2.8rem] lg:text-[3.2rem]"
            style={{
              fontFamily: '"Bricolage Grotesque", sans-serif',
              fontWeight: 800,
              lineHeight: 1.1,
            }}
          >
            {t.title}{" "}
            <span className="highlight-amber">{t.titleHighlight}</span>
            {t.titleEnd}
          </span>
          <p className=" subtitle text-black mt-6 max-w-xl">{t.text}</p>

          <ul className="mt-7 grid gap-2.5 sm:grid-cols-2">
            {t.items.map((item, i) => (
              <li
                key={i}
                className="flex items-start gap-2.5 subtitle font-medium"
              >
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-secondary">
                  <Check
                    className="size-3 text-secondary-foreground"
                    strokeWidth={3}
                  />
                </span>
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
            <div className="flex items-center gap-2">
              <div className="flex">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="size-4 fill-secondary text-secondary"
                  />
                ))}
              </div>
              <span className="text-muted-foreground subtitle">
                <strong className="text-foreground">{t.rating}</strong>{" "}
                {t.ratingText}
              </span>
            </div>
            <div className="flex items-center gap-2 subtitle">
              <TrendingUp className="size-4 text-secondary" />
              <span className="text-muted-foreground">
                <strong className="text-foreground">{t.projects}</strong>{" "}
                {t.projectsText}
              </span>
            </div>
          </div>

          <div className="lg:flex hidden gap-4 sm:gap-5 mt-10">
            {t.badges.map((badge, i) => (
              <div
                key={i}
                className="
      flex
      flex-shrink-0
      items-center
      justify-center
      overflow-hidden
      rounded-[20px]
      border
      border-[#e8e8e8]
      bg-white

      w-[120px]
      h-[70px]

      sm:w-[150px]
      sm:h-[80px]

      md:w-[170px]
      md:h-[90px]

      lg:w-[190px]
      lg:h-[100px]
    "
              >
                <img
                  src={badge.src}
                  alt={badge.alt}
                  className="h-full w-full object-contain"
                />
              </div>
            ))}
          </div>

          <a
            href={t.button.href}
            className="lg:hidden group bg-ink text-background mt-5 w-full inline-flex items-center justify-center gap-2 rounded-full px-7 py-4 text-sm font-bold transition-transform hover:-translate-y-0.5"
          >
            {t.button.label}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </a>
        </div>

        {/* Lead form */}
        <div id="audit" className="lg:sticky lg:top-20">
          <form
            onSubmit={onSubmit}
            className="card-soft animate-rise p-6 shadow-lift sm:p-8"
            style={{ animationDelay: "120ms" }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h6>{f.title}</h6>
              </div>
              <span className="shrink-0 rounded-full bg-secondary px-3 py-1 text-[0.65rem] font-bold tracking-wide text-secondary-foreground uppercase">
                {f.badge}
              </span>
            </div>

            <div className="mt-6 grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={f.nameLabel}>
                  <input
                    required
                    name="name"
                    placeholder={f.namePlaceholder}
                    className={`${inputCls} `}
                  />
                </Field>

                <Field label={f.phoneLabel}>
                  <input
                    required
                    name="phone"
                    type="tel"
                    placeholder={f.phonePlaceholder}
                    className={`${inputCls} `}
                  />
                </Field>
              </div>

              <Field label={f.emailLabel}>
                <input
                  required
                  name="email"
                  type="email"
                  placeholder={f.emailPlaceholder}
                  className={`${inputCls} `}
                />
              </Field>

              <Field label={f.brandLabel}>
                <input
                  required
                  name="brand"
                  placeholder={f.brandPlaceholder}
                  className={`${inputCls} `}
                />
              </Field>

              <div
                className={`grid gap-4 ${hasDoneAds === "Yes" ? "sm:grid-cols-2" : "sm:grid-cols-1"}`}
              >
                <Field label={f.adsBeforeLabel}>
                  <div className="relative">
                    <select
                      required
                      name="hasDoneAds"
                      value={hasDoneAds}
                      onChange={(e) => setHasDoneAds(e.target.value)}
                      className={`${inputCls} appearance-none pr-11`}
                    >
                      <option value="" disabled>
                        {f.adsBeforePlaceholder}
                      </option>
                      <option value="Yes">{f.adsBeforeYes}</option>
                      <option value="No">{f.adsBeforeNo}</option>
                    </select>

                    <ChevronDown
                      className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-black"
                      strokeWidth={2}
                    />
                  </div>
                </Field>

                {hasDoneAds === "Yes" && (
                  <Field label={f.spendLabel}>
                    <input
                      required
                      name="last3MonthsSpend"
                      placeholder={f.spendPlaceholder}
                      className={`${inputCls} `}
                    />
                  </Field>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={f.budgetLabel}>
                  <div className="relative">
                    <select
                      required
                      name="budget"
                      defaultValue=""
                      className={`${inputCls} appearance-none pr-11`}
                    >
                      <option value="" disabled>
                        {f.budgetPlaceholder}
                      </option>
                      {f.budgetOptions.map((o, i) => (
                        <option key={i}>{o}</option>
                      ))}
                    </select>

                    <ChevronDown
                      className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-black"
                      strokeWidth={2}
                    />
                  </div>
                </Field>

                <Field label={f.challengeLabel}>
                  <div className="relative">
                    <select
                      required
                      name="challenge"
                      defaultValue=""
                      className={`${inputCls} appearance-none pr-11`}
                    >
                      <option value="" disabled>
                        {f.challengePlaceholder}
                      </option>
                      {f.challengeOptions.map((o, i) => (
                        <option key={i}>{o}</option>
                      ))}
                    </select>

                    <ChevronDown
                      className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-black"
                      strokeWidth={2}
                    />
                  </div>
                </Field>
              </div>

              <Field label={f.goalsLabel}>
                <textarea
                  name="goals"
                  rows={3}
                  placeholder={f.goalsPlaceholder}
                  className={`${inputCls} resize-none`}
                />
              </Field>
            </div>

            <button
              type="submit"
              disabled={sending}
              className="group mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-secondary px-6 py-4 text-sm font-bold text-secondary-foreground transition-all hover:-translate-y-0.5 hover:shadow-amber disabled:opacity-70"
            >
              {sending ? f.buttonSending : f.button}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </button>

            <p className="text-muted-foreground mt-4 text-center subtitle">
              {f.note}
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}

const inputCls =
  "w-full rounded-xl border border-border bg-background px-4 py-3 outline-none transition-all !placeholder:text-[14px] placeholder:font-normal placeholder:font-[inherit] placeholder:text-muted-foreground focus:border-secondary focus:ring-4 focus:ring-secondary/20";
function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-muted-foreground mb-1.5 block subtitle">
        {label}
      </span>
      {children}
    </label>
  );
}
