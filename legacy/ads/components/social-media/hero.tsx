"use client";

import { post } from "@/legacy/ads/send";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Instagram } from "@/legacy/ads/instagram";
import { getUtmParams } from "@/legacy/lib/utm";
import { plain } from "@/lib/cms/marks";
import { useSocial } from "@/legacy/ads/text";

const inputClassName =
  "h-12 w-full rounded-xl border border-border bg-background px-4 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-accent focus:ring-accent/15 disabled:cursor-not-allowed disabled:opacity-60";

export function Hero() {
  const { hero: t, form: f } = useSocial();
  const m = f.messages;
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const router = useRouter();

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const profile = String(formData.get("profile") || "").trim();
    const service = plain(String(formData.get("service") || "")).trim();
    const requirements = String(formData.get("requirements") || "").trim();
    const validationError = validateForm(
      { name, email, phone, profile, service, requirements },
      m,
    );

    if (validationError !== null) {
      setFormError(validationError);
      setFormSuccess(null);
      toast.error(m.checkTitle, { description: validationError });
      return;
    }

    const { website, instagram } = parseProfile(profile);
    setLoading(true);
    setFormError(null);
    setFormSuccess(null);

    try {
      const response = await post("/api/ads-enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          website,
          instagram,
          challenge: service,
          goals: requirements,
          source: "social-media-hero",
          ...getUtmParams(),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || m.errorText);

      form.reset();
      setFormSuccess(m.successUnderForm);
      toast.success(m.successTitle, { description: m.successText });
      form.reset();

      toast.success(m.successTitle, {
        description: m.successText,
      });

      router.push("/thank-you");
    } catch (error) {
      const message = error instanceof Error ? error.message : m.errorText;
      setFormError(message);
      toast.error(m.errorTitle, { description: message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="top"
      className="relative overflow-hidden pb-16 pt-28 lg:pb-24 lg:pt-36"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 right-[-10%] h-[520px] w-[520px] rounded-full bg-accent/25 blur-[120px]"
      />
      <div className="container relative mx-auto grid gap-12 px-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:gap-16 lg:px-8">
        <div className="lg:mt-10 mt-0 ">
          <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3.5 py-1.5 subtitle font-medium text-black">
            <Instagram className="h-3.5 w-3.5 text-foreground" />
            {t.eyebrow}
          </span>
          <span
            className="mt-6 block text-[1.9rem] font-extrabold sm:text-[2.8rem] lg:text-[3.2rem]"
            style={{
              fontFamily: '"Bricolage Grotesque", sans-serif',
              fontWeight: 800,
              lineHeight: 1.1,
            }}
          >
            {t.title}
            {"  "}
            <span className="highlight-amber">{t.titleHighlight}</span>{" "}
            {t.titleEnd}
          </span>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
            {t.items.map((item, i) => (
              <li
                key={i}
                className="flex items-center gap-2 subtitle black-text"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-10 grid grid-cols-2 gap-x-8 gap-y-6 border-t pt-8 sm:grid-cols-4">
            {t.stats.map(({ value, label }, i) => (
              <div key={i}>
                <div className="font-display text-2xl font-semibold sm:text-3xl">
                  {value}
                </div>
                <div className="mt-1 subtitle black-text">{label}</div>
              </div>
            ))}
          </div>
        </div>

        <div id="audit" className="lg:sticky lg:top-24">
          <div className="rounded-3xl bg-card p-6 shadow-soft sm:p-8">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h6>{f.title}</h6>
              </div>
              <span className="shrink-0 rounded-full bg-secondary px-3 py-1 text-[0.65rem] font-bold uppercase tracking-wide text-secondary-foreground">
                {f.badge}
              </span>
            </div>
            <form
              onSubmit={onSubmit}
              className="mt-7 space-y-4"
              noValidate
              aria-busy={loading}
            >
              <Field label={f.nameLabel}>
                <input
                  required
                  name="name"
                  placeholder={f.namePlaceholder}
                  className={inputClassName}
                  autoComplete="name"
                  disabled={loading}
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={f.emailLabel}>
                  <input
                    required
                    type="email"
                    name="email"
                    placeholder={f.emailPlaceholder}
                    className={inputClassName}
                    autoComplete="email"
                    disabled={loading}
                  />
                </Field>
                <Field label={f.phoneLabel}>
                  <input
                    required
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    placeholder={f.phonePlaceholder}
                    className={inputClassName}
                    autoComplete="tel"
                    disabled={loading}
                  />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={f.profileLabel}>
                  <input
                    required
                    name="profile"
                    placeholder={f.profilePlaceholder}
                    className={inputClassName}
                    disabled={loading}
                  />
                </Field>
                <Field label={f.helpLabel}>
                  <div className="relative">
                    <select
                      name="service"
                      className={`${inputClassName} appearance-none pr-10`}
                      defaultValue={f.helpOptions[0]}
                      disabled={loading}
                    >
                      {f.helpOptions.map((option, i) => (
                        <option key={i}>{option}</option>
                      ))}
                    </select>

                    <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  </div>
                </Field>
              </div>
              <Field label={f.requirementsLabel}>
                <textarea
                  required
                  name="requirements"
                  rows={3}
                  placeholder={f.requirementsPlaceholder}
                  className="min-h-28 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-accent focus:ring-accent/15 disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={loading}
                />
              </Field>
              <button
                type="submit"
                disabled={loading}
                className="group mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-accent px-6 text-sm font-semibold text-accent-foreground transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift disabled:cursor-not-allowed disabled:translate-y-0 disabled:opacity-70"
              >
                {loading ? f.buttonSending : f.button}
                {!loading && (
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                )}
              </button>
              <p className="text-center text-xs text-muted-foreground">
                {f.note}
              </p>
              {formError && (
                <p
                  role="alert"
                  className="rounded-lg bg-red-50 px-3 py-2 text-center text-xs text-red-700"
                >
                  {formError}
                </p>
              )}
              {formSuccess && (
                <p
                  role="status"
                  className="rounded-lg bg-accent/10 px-3 py-2 text-center text-xs text-foreground"
                >
                  {formSuccess}
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

type SocialAuditForm = {
  name: string;
  email: string;
  phone: string;
  profile: string;
  service: string;
  requirements: string;
};

function validateForm(
  values: SocialAuditForm,
  m: ReturnType<typeof useSocial>["form"]["messages"],
): string | null {
  if (!values.name) return m.nameMissing;
  if (!values.email) return m.emailMissing;
  if (!/^[\w-.+]+@[\w-]+\.[a-z]{2,}$/i.test(values.email))
    return m.emailInvalid;
  if (!values.phone) return m.phoneMissing;
  if (!/^[+()\d\s-]{7,20}$/.test(values.phone)) return m.phoneInvalid;
  if (!values.profile) return m.profileMissing;
  if (!values.service) return m.helpMissing;
  if (!values.requirements) return m.requirementsMissing;
  return null;
}

function parseProfile(profile: string) {
  const normalized = profile.trim();
  if (/instagram\.com|^@[\w.]+$/i.test(normalized))
    return { website: "", instagram: normalized };
  return {
    website: /^https?:\/\//i.test(normalized)
      ? normalized
      : `https://${normalized}`,
    instagram: "",
  };
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold tracking-[0.01em] text-foreground/80">
        {label}
      </span>
      {children}
    </label>
  );
}
