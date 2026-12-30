"use client";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { useRouter } from "next/navigation";
import { RadioGroup as Radio } from "radix-ui";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { Estimator as Data, Extra } from "@/lib/cms/types";
import { fit } from "@/lib/content";
import { rupees } from "@/lib/format";
import { checks, mailto, phoneOut, send } from "@/lib/send";
import { cn } from "@/lib/utils";
import { Failed, Field, focusFirst, toTop, type Copy } from "./field";

const START = { name: "", phone: "", email: "", message: "" },
  KEY = "estimateId";
const store = {
  get: () => {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  },
  set: (v: string) => {
    try {
      localStorage.setItem(KEY, v);
    } catch {}
  },
  clear: () => {
    try {
      localStorage.removeItem(KEY);
    } catch {}
  },
};
// "Higher than 10 Lac" has no price beside options that do: that job needs a person, not a smaller total.
const asks = (q: Data["questions"][number], o: number) =>
  !cost(q.options[o].price) &&
  /^(higher|more|above|over)\b/i.test(q.options[o].title) &&
  q.options.some((x) => cost(x.price));
const cost = (p: string) => Number(p) || 0;

// One question at a time on the left; the ticket on the right fills in as you answer.
export default function Estimator({
  data,
  t,
  contact,
}: Copy & {
  data: Pick<Data, "slug" | "name" | "note" | "questions" | "customFields">;
}) {
  const w = t.estimator,
    check = checks(t.errors);
  const { questions: Q, customFields } = data,
    note = data.note,
    router = useRouter();
  const [ans, setAns] = useState<Record<number, number>>({}),
    [at, setAt] = useState(0),
    [v, setV] = useState(START),
    [extra, setExtra] = useState<Record<string, string>>({}),
    [err, setErr] = useState<Record<string, string>>({}),
    [state, setState] = useState<"" | "busy" | "failed">("");
  const top = useRef<HTMLDivElement>(null),
    panel = useRef<HTMLDivElement>(null),
    total = useRef<HTMLElement>(null),
    head = useRef<HTMLHeadingElement>(null),
    form = useRef<HTMLFormElement>(null),
    was = useRef(0),
    touched = useRef(false),
    wait = useRef<ReturnType<typeof setTimeout>>(undefined);

  // a question shows once every question it depends on has one of the listed answers
  const open = (i: number, a: Record<number, number>) => {
    const q = Q[i];
    if (!q.isDependent || !q.dependentOn.length) return true;
    const need: Record<number, number[]> = {};
    q.dependentOn.forEach((d) =>
      (need[d.questionIndex] ||= []).push(d.optionIndex),
    );
    return Object.entries(need).every(([k, v]) => v.includes(a[+k]));
  };
  const path = useMemo(
    () => Q.map((_, i) => i).filter((i) => open(i, ans)),
    [ans],
  ); // eslint-disable-line react-hooks/exhaustive-deps
  const step = Math.min(at, path.length),
    qi = path[step],
    asking = step < path.length,
    byHand = path.some((i) => i in ans && asks(Q[i], ans[i])),
    sum = byHand
      ? 0
      : path.reduce(
          (n, i) => n + (i in ans ? cost(Q[i].options[ans[i]].price) : 0),
          0,
        ),
    done = path.every((i) => i in ans),
    onRequest = byHand || (done && !sum);
  const fields = customFields.filter(
    (f: Extra) =>
      f.visibility.mode == "always" ||
      (f.visibility.questionIndex !== undefined &&
        ans[f.visibility.questionIndex] === f.visibility.optionIndex),
  );
  const quote = path
    .filter((i) => i in ans)
    .map((i) => ({
      type: Q[i].type,
      label: Q[i].questionText,
      value: Q[i].options[ans[i]].title,
      price: cost(Q[i].options[ans[i]].price),
    }));

  const go = (n: number) => {
    clearTimeout(wait.current);
    touched.current = true;
    setAt(n);
  };
  const choose = (o: number) => {
    const next = { ...ans, [qi]: o };
    for (const k of Object.keys(next)) if (!open(+k, next)) delete next[+k];
    setAns(next);
    return next;
  };
  // a tap or click moves on by itself; arrow keys only choose, and leave the button to move on
  // on to the first question still open, so changing one answer doesn’t mean giving the rest again
  const onward = (a = ans) => {
    touched.current = true;
    clearTimeout(wait.current);
    const p = Q.map((_, i) => i).filter((i) => open(i, a)),
      n = p.findIndex((i) => !(i in a));
    wait.current = setTimeout(() => setAt(n < 0 ? p.length : n), 420);
  };
  useEffect(() => () => clearTimeout(wait.current), []);
  useGSAP(() => {
    const calm = matchMedia("(prefers-reduced-motion:reduce)").matches,
      n = { v: was.current };
    was.current = sum;
    gsap.to(n, {
      v: sum,
      duration: calm ? 0 : 0.6,
      ease: "power2.out",
      onUpdate: () => {
        if (total.current) total.current.textContent = rupees(Math.round(n.v));
      },
    });
  }, [sum]);
  useGSAP(() => {
    if (!touched.current) return;
    if (!matchMedia("(prefers-reduced-motion:reduce)").matches)
      gsap.from(panel.current, {
        x: 40,
        opacity: 0,
        duration: 0.32,
        ease: "power2.out",
      });
    head.current?.focus({ preventScroll: true });
    toTop(top.current);
  }, [step]);

  // your current estimator saves an anonymous draft once every question is answered; this keeps doing that
  useEffect(() => {
    if (!done || !sum || store.get()) return;
    send("/api/calculator", {
      serviceCalculator: data.slug,
      finalPrice: sum,
      quote,
      total: sum,
      name: null,
      phone: null,
      email: null,
      message: null,
    }).then((r) => {
      if (r.ok && r.data.estimateId) store.set(String(r.data.estimateId));
    });
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state == "busy") return;
    const x: Record<string, string> = {
      ...Object.fromEntries(
        fields.map((f) => {
          const a = (extra[f.id] || "").trim();
          return [
            f.id,
            f.required && !a
              ? t.errors.fillIn
              : a &&
                  f.inputType == "url" &&
                  !/^(https?:\/\/)?[\w-]+(\.[\w-]+)+|^@?[\w.]+$/i.test(a)
                ? t.errors.link
                : "",
          ];
        }),
      ),
      name: check.need(v.name, t.errors.name),
      phone: check.phone(v.phone),
      email: check.email(v.email),
      message: check.need(v.message, t.errors.project),
    };
    setErr(x);
    if (focusFirst(form.current!, x)) return;
    setState("busy");
    const r = await send("/api/calculator", {
      ...v,
      phone: phoneOut(v.phone),
      serviceCalculator: data.slug,
      finalPrice: sum,
      quote,
      total: sum,
      estimateId: store.get(),
      customFields: fields
        .map((f) => ({
          id: f.id,
          label: f.question || f.label,
          inputType: f.inputType,
          value: (extra[f.id] || "").trim(),
        }))
        .filter((f) => f.value),
    });
    if (r.ok) {
      store.clear();
      router.push("/thank-you");
    } else setState("failed");
  }
  const set = (k: keyof typeof START) => (x: string) => {
    setV({ ...v, [k]: x });
    setErr({ ...err, [k]: "" });
  };

  return (
    <div className="grid items-start gap-x-12 gap-y-8 lg:grid-cols-[1.55fr_1fr]">
      <div ref={top} className="min-h-[430px]">
        <p className="mb-4 flex items-center justify-between gap-4 text-xl font-semibold">
          <span>
            {asking
              ? fit(
                  Q.some(
                    (q) =>
                      q.isDependent &&
                      q.dependentOn.some(
                        (d) =>
                          open(d.questionIndex, ans) &&
                          !(d.questionIndex in ans),
                      ),
                  )
                    ? w.question
                    : w.questionOf,
                  { n: step + 1, total: path.length },
                )
              : w.lastStep}
          </span>
          {asking && quote.length > 0 && (
            <b aria-hidden="true" className="ml-auto lg:hidden">
              {onRequest ? w.onRequest : rupees(sum)}
            </b>
          )}
          {step > 0 && (
            <button
              type="button"
              onClick={() => go(step - 1)}
              className="min-h-11 font-bold underline decoration-2 underline-offset-4"
            >
              {t.shared.back}
            </button>
          )}
        </p>
        <div ref={panel}>
          {asking ? (
            <>
              <h2
                ref={head}
                tabIndex={-1}
                id="q"
                className="mid max-w-[16em] outline-none"
              >
                {Q[qi].questionText}
              </h2>
              {Q[qi].questionSubText && (
                <p className="lede mt-3">{Q[qi].questionSubText}</p>
              )}
              <Radio.Root
                key={qi}
                aria-labelledby="q"
                value={qi in ans ? String(ans[qi]) : ""}
                onValueChange={(x) => choose(+x)}
                className="mt-7 grid gap-3 sm:grid-cols-2"
              >
                {Q[qi].options.map((o, i) => (
                  <Radio.Item
                    key={i}
                    value={String(i)}
                    onClick={(e) => e.detail && onward(choose(i))}
                    className="group flex min-h-21 items-center justify-between gap-4 border-3 border-ink bg-paper px-5 py-4 text-left transition-colors duration-150 not-data-[state=checked]:hover:bg-gold data-[state=checked]:bg-ink data-[state=checked]:text-paper"
                  >
                    <span>
                      <b className="block text-[1.35rem] leading-tight font-extrabold condensed">
                        {o.title}
                      </b>
                      {o.subtitle && (
                        <span className="mt-1 block leading-snug first-letter:uppercase">
                          {o.subtitle}
                        </span>
                      )}
                    </span>
                    {cost(o.price) > 0 && (
                      <span className="shrink-0 text-xl font-bold">
                        {step ? "+" : ""}
                        {rupees(cost(o.price))}
                      </span>
                    )}
                  </Radio.Item>
                ))}
              </Radio.Root>
              {qi in ans && (
                <Button
                  type="button"
                  variant="onGold"
                  className="mt-6"
                  onClick={() => onward()}
                >
                  {path.every((i) => i in ans) ? w.done : w.next}
                </Button>
              )}
            </>
          ) : (
            <form ref={form} onSubmit={submit} noValidate>
              <p className="mb-6 flex items-end justify-between gap-4 border-b-3 border-dashed border-ink pb-5 lg:hidden">
                <span className="font-bold">{w.yourEstimate}</span>
                <b
                  className={
                    sum
                      ? "text-[3.2rem] leading-[.8] font-extrabold tight"
                      : "mid"
                  }
                >
                  {sum ? rupees(sum) : w.onRequest}
                </b>
              </p>
              {note && sum > 0 && (
                <p className="-mt-3 mb-6 font-semibold lg:hidden">{note}</p>
              )}
              <h2 ref={head} tabIndex={-1} className="mid outline-none">
                {w.whereTo}
              </h2>
              <p className="lede mt-3 max-w-[28em]">{w.whereToText}</p>
              <div className="mt-7 grid gap-5 sm:grid-cols-2">
                {fields.map((f) => (
                  <Field
                    key={f.id}
                    label={f.question || f.label}
                    name={f.id}
                    placeholder={f.inputType == "url" ? w.linkHint : ""}
                    value={extra[f.id] || ""}
                    onChange={(x) => {
                      setExtra({ ...extra, [f.id]: x });
                      setErr({ ...err, [f.id]: "" });
                    }}
                    error={err[f.id]}
                    className="sm:col-span-2"
                  />
                ))}
                <Field
                  label={t.shared.name}
                  name="name"
                  autoComplete="name"
                  value={v.name}
                  onChange={set("name")}
                  error={err.name}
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
                  label={w.message}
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
                    href={mailto(contact.email, `${data.name} estimate`, [
                      ...quote.map(
                        (q) => [q.label, q.value] as [string, string],
                      ),
                      [
                        "Estimate",
                        sum
                          ? rupees(sum) +
                            (note &&
                              ` ${note.toLowerCase().replace("gst", "GST")}`)
                          : "On request",
                      ],
                      ...fields.map(
                        (f) => [f.question, extra[f.id]] as [string, string],
                      ),
                      ["Name", v.name],
                      ["Phone", v.phone],
                      ["Email", v.email],
                      ["About", v.message],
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
                  {state == "busy" ? t.shared.sending : w.send}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
      <aside
        aria-label={w.yourEstimate}
        className="ticket relative bg-paper px-6 pt-8 pb-9 lg:sticky lg:top-24"
      >
        <p className="flex items-baseline justify-between gap-4 border-b-3 border-ink pb-3">
          <b className="small-h">{data.name}</b>
          <span className="font-semibold whitespace-nowrap">{w.rough}</span>
        </p>
        <dl className="min-h-[9.5rem] py-4">
          {quote.length ? (
            path.map((i, k) => (
              <div
                key={i}
                className={cn(
                  "grid grid-cols-[1fr_auto] items-baseline gap-x-4 py-1.5",
                  !(i in ans) && "hidden",
                )}
              >
                <dt className="sr-only">{Q[i].questionText}</dt>
                <dd>
                  <button
                    type="button"
                    onClick={() => go(k)}
                    className="text-left leading-snug font-medium hover:underline"
                    aria-label={`Change: ${i in ans ? Q[i].options[ans[i]].title : ""}`}
                  >
                    {i in ans && Q[i].options[ans[i]].title}
                  </button>
                </dd>
                <dd className="font-bold">
                  {i in ans &&
                    cost(Q[i].options[ans[i]].price) > 0 &&
                    rupees(cost(Q[i].options[ans[i]].price))}
                </dd>
              </div>
            ))
          ) : (
            <p className="max-w-[17em] leading-snug">{w.empty}</p>
          )}
        </dl>
        <p className="flex items-end justify-between gap-4 border-t-3 border-dashed border-ink pt-5">
          <span className="font-bold">{w.total}</span>
          <b
            ref={total}
            className={cn(
              "text-[clamp(2.8rem,5vw,4.6rem)] leading-[.8] font-extrabold tight",
              onRequest && "hidden",
            )}
          >
            ₹0
          </b>
          {onRequest && <b className="mid">{w.onRequest}</b>}
        </p>
        {note && !onRequest && <p className="mt-4 font-semibold">{note}</p>}
        <p className="sr-only" role="status">
          {quote.length
            ? onRequest
              ? "Estimate on request"
              : `Estimate so far: ${rupees(sum)}${note && `, ${note}`}`
            : ""}
        </p>
      </aside>
    </div>
  );
}
