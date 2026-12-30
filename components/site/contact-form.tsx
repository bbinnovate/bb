"use client";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { fit } from "@/lib/content";
import { checks, mailto, phoneOut, send } from "@/lib/send";
import Rich from "./rich";
import { Failed, Field, focusFirst, Many, type Copy } from "./field";

const START = { name: "", company: "", phone: "", email: "", message: "" };
export default function ContactForm({ t, contact }: Copy) {
  const check = checks(t.errors);
  const [v, setV] = useState(START),
    [services, setServices] = useState<string[]>([]),
    [err, setErr] = useState<Record<string, string>>({}),
    [state, setState] = useState<"" | "busy" | "sent" | "failed">(""),
    form = useRef<HTMLFormElement>(null),
    done = useRef<HTMLHeadingElement>(null);
  const set = (k: keyof typeof START) => (x: string) => {
    setV({ ...v, [k]: x });
    setErr({ ...err, [k]: "" });
  };
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state == "busy") return;
    const x = {
      name: check.need(v.name, t.errors.name),
      company: check.need(v.company, t.errors.company),
      services: services.length ? "" : t.errors.chooseOne,
      phone: check.phone(v.phone),
      email: check.email(v.email),
      message: v.message.trim().length < 10 ? t.errors.message : "",
    };
    setErr(x);
    if (focusFirst(form.current!, x)) return;
    setState("busy");
    const r = await send("/api/contact", {
      ...v,
      phone: phoneOut(v.phone),
      services,
    });
    setState(r.ok ? "sent" : "failed");
    if (r.ok) setTimeout(() => done.current?.focus());
  }
  if (state == "sent")
    return (
      <div className="border-3 border-ink bg-paper p-7">
        <h3 ref={done} tabIndex={-1} className="mid outline-none">
          {fit(t.contact.sentTitle, { name: v.name.split(" ")[0] })}
        </h3>
        <p className="lede mt-3">
          <Rich>{fit(t.contact.sentText, { to: v.email })}</Rich>
        </p>
      </div>
    );
  return (
    <form
      ref={form}
      onSubmit={submit}
      noValidate
      className="grid content-start gap-6 sm:grid-cols-2"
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
        label={t.shared.company}
        name="company"
        autoComplete="organization"
        value={v.company}
        onChange={set("company")}
        error={err.company}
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
        long
        label={t.contact.message}
        name="message"
        value={v.message}
        onChange={set("message")}
        error={err.message}
        className="sm:col-span-2"
      />
      {state == "failed" && (
        <Failed
          t={t.shared}
          className="sm:col-span-2"
          href={mailto(contact.email, `Enquiry from ${v.company}`, [
            ["Name", v.name],
            ["Company", v.company],
            ["Needs", services.join(", ")],
            ["Phone", v.phone],
            ["Email", v.email],
            ["Message", v.message],
          ])}
        />
      )}
      <Button
        type="submit"
        size="lg"
        variant="onGold"
        disabled={state == "busy"}
        className="justify-self-start"
      >
        {state == "busy" ? t.shared.sending : t.contact.send}
      </Button>
    </form>
  );
}
