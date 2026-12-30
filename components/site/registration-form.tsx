"use client";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { fit } from "@/lib/content";
import { checks, mailto, phoneOut, send } from "@/lib/send";
import Rich from "./rich";
import {
  Err,
  Failed,
  Field,
  focusFirst,
  Many,
  type Copy,
  toTop,
} from "./field";

const START = {
  companyName: "",
  industry: "",
  gstin: "",
  contactPerson: "",
  email: "",
  phone: "",
  address: "",
  website: "",
};
export default function RegistrationForm({ t, contact }: Copy) {
  const check = checks(t.errors),
    r = t.registration;
  const [v, setV] = useState(START),
    [services, setServices] = useState<string[]>([]),
    [agree, setAgree] = useState(false),
    [step, setStep] = useState(0),
    [err, setErr] = useState<Record<string, string>>({}),
    [state, setState] = useState<"" | "busy" | "sent" | "failed">("");
  const form = useRef<HTMLFormElement>(null),
    head = useRef<HTMLHeadingElement>(null),
    set = (k: keyof typeof START) => (x: string) => {
      setV({ ...v, [k]: x });
      setErr({ ...err, [k]: "" });
    };
  const go = (n: number) => {
    setStep(n);
    setTimeout(() => {
      head.current?.focus({ preventScroll: true });
      toTop(form.current);
    });
  };
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state == "busy") return;
    const x: Record<string, string> =
      step == 0
        ? {
            companyName: check.need(v.companyName, t.errors.company),
            industry: check.need(v.industry, t.errors.industry),
            gstin:
              v.gstin.trim() &&
              !/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/i.test(v.gstin.trim())
                ? t.errors.gstin
                : "",
            services: services.length ? "" : t.errors.chooseOne,
          }
        : {
            contactPerson: check.need(v.contactPerson, t.errors.contactName),
            email: check.email(v.email),
            phone: check.phone(v.phone),
            address: check.need(v.address, t.errors.address),
            agree: agree ? "" : t.errors.agree,
          };
    setErr(x);
    if (focusFirst(form.current!, x)) return;
    if (step == 0) return go(1);
    setState("busy");
    const res = await send("/api/client-registration", {
      ...v,
      phone: phoneOut(v.phone),
      services,
      termsVersion: "v1.0",
      agreementTimestamp: new Date().toISOString(),
    });
    setState(res.ok ? "sent" : "failed");
    if (res.ok) setTimeout(() => head.current?.focus());
  }
  if (state == "sent")
    return (
      <div className="border-3 border-ink bg-gold p-7">
        <h2 ref={head} tabIndex={-1} className="mid outline-none">
          {fit(r.sentTitle, { company: v.companyName })}
        </h2>
        <p className="lede mt-3">
          <Rich>{fit(r.sentText, { to: v.email })}</Rich>
        </p>
      </div>
    );
  return (
    <form ref={form} onSubmit={submit} noValidate>
      <ol className="relative mb-10 grid grid-cols-2" aria-label="Progress">
        <span
          aria-hidden="true"
          className="absolute top-[9px] left-0 h-3 w-1/2 bg-ink"
        />
        {r.steps.map((s, i) => (
          <li
            key={s}
            aria-current={i == step ? "step" : undefined}
            className="relative"
          >
            <span
              aria-hidden="true"
              className={cn(
                "block size-7.5 rounded-full border-8 border-ink",
                i <= step ? "bg-gold" : "bg-paper",
              )}
            />
            <b className={cn("mt-2 block", i != step && "font-medium")}>{s}</b>
          </li>
        ))}
      </ol>
      <h2 ref={head} tabIndex={-1} className="mid mb-7 outline-none">
        {step ? r.title2 : r.title1}
      </h2>
      <div className="grid gap-6 sm:grid-cols-2">
        {step == 0 ? (
          <>
            <Field
              label={t.shared.company}
              name="companyName"
              autoComplete="organization"
              value={v.companyName}
              onChange={set("companyName")}
              error={err.companyName}
              className="sm:col-span-2"
            />
            <Field
              label={r.industry}
              name="industry"
              value={v.industry}
              onChange={set("industry")}
              error={err.industry}
            />
            <Field
              label={r.gstin}
              name="gstin"
              value={v.gstin}
              onChange={set("gstin")}
              error={err.gstin}
            />
            <Many
              legend={t.shared.needsTitle}
              name="services"
              options={t.shared.needs}
              value={services}
              onChange={(x) => {
                setServices(x);
                setErr({ ...err, services: "" });
              }}
              error={err.services}
              className="sm:col-span-2"
            />
          </>
        ) : (
          <>
            <Field
              label={r.contactName}
              name="contactPerson"
              autoComplete="name"
              value={v.contactPerson}
              onChange={set("contactPerson")}
              error={err.contactPerson}
              className="sm:col-span-2"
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
              label={t.shared.phone}
              name="phone"
              type="tel"
              autoComplete="tel"
              value={v.phone}
              onChange={set("phone")}
              error={err.phone}
            />
            <Field
              label={r.address}
              name="address"
              autoComplete="street-address"
              value={v.address}
              onChange={set("address")}
              error={err.address}
              className="sm:col-span-2"
            />
            <Field
              label={r.website}
              name="website"
              autoComplete="url"
              value={v.website}
              onChange={set("website")}
              className="sm:col-span-2"
            />
            <div className="sm:col-span-2" data-name="agree">
              <div className="flex items-center gap-3">
                <Checkbox
                  id="agree"
                  checked={agree}
                  aria-invalid={!!err.agree}
                  onCheckedChange={(x) => {
                    setAgree(x === true);
                    setErr({ ...err, agree: "" });
                  }}
                />
                <label htmlFor="agree">
                  <Rich newTab>{r.agree}</Rich>
                </label>
              </div>
              <Err>{err.agree}</Err>
            </div>
          </>
        )}
        {state == "failed" && (
          <Failed
            t={t.shared}
            className="sm:col-span-2"
            href={mailto(
              contact.email,
              `Client registration: ${v.companyName}`,
              [
                ["Company", v.companyName],
                ["Industry", v.industry],
                ["GSTIN", v.gstin],
                ["Needs", services.join(", ")],
                ["Contact", v.contactPerson],
                ["Email", v.email],
                ["Phone", v.phone],
                ["Address", v.address],
                ["Website", v.website],
                ["Terms", "agreed"],
              ],
            )}
          />
        )}
        <div className="flex gap-3 sm:col-span-2">
          {step == 1 && (
            <Button
              type="button"
              size="lg"
              variant="outline"
              onClick={() => go(0)}
            >
              {t.shared.back}
            </Button>
          )}
          <Button
            type="submit"
            size="lg"
            variant="ink"
            disabled={state == "busy"}
          >
            {step == 0 ? r.next : state == "busy" ? t.shared.sending : r.send}
          </Button>
        </div>
      </div>
    </form>
  );
}
