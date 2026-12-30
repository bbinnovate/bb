"use client";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { fit } from "@/lib/content";
import { checks, mailto, phoneOut, send } from "@/lib/send";
import Rich from "./rich";
import { Failed, Field, focusFirst, type Copy } from "./field";

const START = { name: "", phone: "", email: "", brand: "" };
// One box takes a brand name, a website or an Instagram handle, and works out which it is.
const split = (s: string) => {
  const t = s.trim();
  return /instagram\.com|^@[\w.]+/i.test(t)
    ? { brand: t.replace(/^@/, ""), website: "", instagram: t }
    : /^https?:\/\/|\w\.\w/i.test(t)
      ? {
          brand: t,
          website: /^http/i.test(t) ? t : `https://${t}`,
          instagram: "",
        }
      : { brand: t, website: "", instagram: "" };
};

const UTM = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
];
/** Campaign tags, kept for the visit under the same key your current site uses. */
function utm() {
  let kept: Record<string, string> = {};
  try {
    kept = JSON.parse(sessionStorage.getItem("ads_utm_params") || "{}");
  } catch {}
  const q = new URLSearchParams(location.search),
    now = Object.fromEntries(
      UTM.map((k) => [k, (q.get(k) ?? kept[k] ?? "").trim()]),
    );
  if (Object.values(now).some(Boolean))
    try {
      sessionStorage.setItem("ads_utm_params", JSON.stringify(now));
    } catch {}
  return now;
}

export default function AuditForm({
  about,
  t,
  contact,
}: Copy & { about: string }) {
  const check = checks(t.errors);
  const [v, setV] = useState(START),
    [err, setErr] = useState<Record<string, string>>({}),
    [state, setState] = useState<"" | "busy" | "sent" | "failed">(""),
    form = useRef<HTMLFormElement>(null),
    done = useRef<HTMLHeadingElement>(null);
  const set = (k: keyof typeof START) => (x: string) => {
    setV({ ...v, [k]: x });
    setErr({ ...err, [k]: "" });
  };
  useEffect(() => {
    utm();
  }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state == "busy") return;
    const x = {
      name: check.need(v.name, t.errors.name),
      phone: check.phone(v.phone),
      email: check.email(v.email),
    };
    setErr(x);
    if (focusFirst(form.current!, x)) return;
    setState("busy");
    const now = new Date();
    const r = await send("/api/ads-enquiry", {
      name: v.name.trim(),
      phone: phoneOut(v.phone),
      email: v.email.trim(),
      ...split(v.brand),
      date: now.toLocaleDateString("en-IN", { dateStyle: "medium" }),
      time: now.toLocaleTimeString("en-IN", { timeStyle: "short" }),
      source: "audit",
      service: about,
      ...utm(),
    });
    setState(r.ok ? "sent" : "failed");
    if (r.ok) setTimeout(() => done.current?.focus());
  }
  if (state == "sent")
    return (
      <div className="border-3 border-ink bg-gold p-7 text-ink">
        <h3 ref={done} tabIndex={-1} className="mid outline-none">
          {t.audit.sentTitle}
        </h3>
        <p className="lede mt-3">
          <Rich>{fit(t.audit.sentText, { to: v.email })}</Rich>
        </p>
      </div>
    );
  return (
    <form
      ref={form}
      onSubmit={submit}
      noValidate
      className="grid content-start gap-5 sm:grid-cols-2"
    >
      <Field
        label={t.shared.name}
        name="name"
        autoComplete="name"
        value={v.name}
        onChange={set("name")}
        error={err.name}
      />
      <Field
        label={t.shared.phone}
        name="phone"
        type="tel"
        autoComplete="tel"
        value={v.phone}
        onChange={set("phone")}
        error={err.phone}
      />
      <Field
        label={t.shared.email}
        name="email"
        type="email"
        autoComplete="email"
        value={v.email}
        onChange={set("email")}
        error={err.email}
      />
      <Field
        label={t.audit.brand}
        name="brand"
        value={v.brand}
        onChange={set("brand")}
      />
      {state == "failed" && (
        <Failed
          t={t.shared}
          className="sm:col-span-2"
          href={mailto(contact.email, `Free ${about} audit`, [
            ["Name", v.name],
            ["Phone", v.phone],
            ["Email", v.email],
            ["Brand", v.brand],
          ])}
        />
      )}
      <Button
        type="submit"
        size="lg"
        disabled={state == "busy"}
        className="justify-self-start"
      >
        {state == "busy" ? t.shared.sending : t.audit.send}
      </Button>
    </form>
  );
}
