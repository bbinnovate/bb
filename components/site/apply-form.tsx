"use client";
import { useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { fit } from "@/lib/content";
import { checks, mailto, phoneOut, send } from "@/lib/send";
import Rich from "./rich";
import { Err, Failed, Field, focusFirst, Many, One, type Copy } from "./field";

const MAX = 4 * 1024 * 1024; // a request to a Vercel function can't be larger than 4.5 MB once encoded
const START = {
  ticketName: "",
  email: "",
  phone: "",
  portfolio: "",
  message: "",
};

export default function ApplyForm({
  job,
  ads,
  t,
  contact,
}: Copy & { job: string; ads: boolean }) {
  const check = checks(t.errors),
    a = t.apply,
    OTHERS = a.others,
    PLATFORMS = [...a.platformOptions, OTHERS],
    GOALS = [...a.goalOptions, OTHERS];
  const [v, setV] = useState(START),
    [cv, setCv] = useState<File | null>(null),
    [when, setWhen] = useState(""),
    [pm, setPm] = useState({
      experience: "",
      platforms: [] as string[],
      platformsOther: "",
      objectives: [] as string[],
      objectivesOther: "",
      adBudget: "",
    });
  const [err, setErr] = useState<Record<string, string>>({}),
    [state, setState] = useState<"" | "busy" | "sent" | "failed">(""),
    form = useRef<HTMLFormElement>(null),
    done = useRef<HTMLHeadingElement>(null),
    id = useId();
  const set = (k: keyof typeof START) => (x: string) => {
    setV({ ...v, [k]: x });
    setErr({ ...err, [k]: "" });
  };
  const P =
    <K extends keyof typeof pm>(k: K) =>
    (x: (typeof pm)[K]) => {
      setPm({ ...pm, [k]: x });
      setErr({ ...err, [k]: "" });
    };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state == "busy") return;
    const x: Record<string, string> = {
      ticketName: check.need(v.ticketName, t.errors.name),
      email: check.email(v.email),
      phone: check.phone(v.phone),
      cv: !cv
        ? t.errors.cv
        : cv.size * 1.37 > MAX
          ? t.errors.cvBig
          : /\.(pdf|docx?)$/i.test(cv.name)
            ? ""
            : t.errors.cvType,
      availability: when ? "" : t.errors.start,
      portfolio: check.need(v.portfolio, t.errors.portfolio),
      message: check.need(v.message, t.errors.about),
    };
    if (ads)
      Object.assign(x, {
        experience: pm.experience ? "" : t.errors.experience,
        platforms: !pm.platforms.length ? t.errors.chooseOne : "",
        platformsOther:
          pm.platforms.includes(OTHERS) && !pm.platformsOther.trim()
            ? t.errors.otherPlatforms
            : "",
        objectives: !pm.objectives.length ? t.errors.chooseOne : "",
        objectivesOther:
          pm.objectives.includes(OTHERS) && !pm.objectivesOther.trim()
            ? t.errors.otherGoals
            : "",
        adBudget: pm.adBudget ? "" : t.errors.budget,
      });
    setErr(x);
    if (focusFirst(form.current!, x)) return;
    setState("busy");
    const data = await new Promise<string>((ok, no) => {
      const r = new FileReader();
      r.onload = () => ok(r.result as string);
      r.onerror = no;
      r.readAsDataURL(cv!);
    }).catch(() => "");
    const named = (l: string[], o: string) =>
      l.map((q) => (q == OTHERS ? `Others: ${o.trim()}` : q));
    const r = data
      ? await send("/api/career", {
          ...v,
          phone: phoneOut(v.phone),
          cv: { filename: cv!.name, data, type: cv!.type, size: cv!.size },
          jobTitle: job,
          availability: when,
          ...(ads
            ? {
                performanceMarketing: {
                  experience: pm.experience,
                  platforms: named(pm.platforms, pm.platformsOther),
                  objectives: named(pm.objectives, pm.objectivesOther),
                  adBudget: pm.adBudget,
                },
              }
            : {}),
        })
      : { ok: false };
    setState(r.ok ? "sent" : "failed");
    if (r.ok) setTimeout(() => done.current?.focus());
  }
  if (state == "sent")
    return (
      <div className="border-3 border-ink bg-paper p-7">
        <h3 ref={done} tabIndex={-1} className="mid outline-none">
          {a.sentTitle}
        </h3>
        <p className="lede mt-3">
          <Rich>{fit(a.sentText, { job, to: v.email })}</Rich>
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
        name="ticketName"
        autoComplete="name"
        value={v.ticketName}
        onChange={set("ticketName")}
        error={err.ticketName}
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
      {ads && (
        <>
          <One
            legend={a.experience}
            name="experience"
            options={a.experienceOptions}
            value={pm.experience}
            onChange={P("experience")}
            error={err.experience}
            className="sm:col-span-2"
          />
          <div className="sm:col-span-2">
            <Many
              legend={a.platforms}
              name="platforms"
              options={PLATFORMS}
              value={pm.platforms}
              onChange={P("platforms")}
              error={err.platforms}
            />
            {pm.platforms.includes(OTHERS) && (
              <Field
                label={a.whichOthers}
                name="platformsOther"
                value={pm.platformsOther}
                onChange={P("platformsOther")}
                error={err.platformsOther}
                className="mt-4"
              />
            )}
          </div>
          <div className="sm:col-span-2">
            <Many
              legend={a.goals}
              name="objectives"
              options={GOALS}
              value={pm.objectives}
              onChange={P("objectives")}
              error={err.objectives}
            />
            {pm.objectives.includes(OTHERS) && (
              <Field
                label={a.whichOthers}
                name="objectivesOther"
                value={pm.objectivesOther}
                onChange={P("objectivesOther")}
                error={err.objectivesOther}
                className="mt-4"
              />
            )}
          </div>
          <One
            legend={a.budget}
            name="adBudget"
            options={a.budgetOptions}
            value={pm.adBudget}
            onChange={P("adBudget")}
            error={err.adBudget}
            className="sm:col-span-2"
          />
        </>
      )}
      <div className="sm:col-span-2">
        <Label htmlFor={id} className="mb-1.5">
          {a.cv}
        </Label>
        <input
          id={id}
          name="cv"
          type="file"
          accept=".pdf,.doc,.docx"
          aria-invalid={!!err.cv}
          onChange={(e) => {
            setCv(e.target.files?.[0] || null);
            setErr({ ...err, cv: "" });
          }}
          className="w-full border-3 border-ink bg-paper font-semibold file:mr-4 file:min-h-12 file:cursor-pointer file:border-0 file:bg-ink file:px-5 file:pt-1 file:font-bold file:text-paper aria-invalid:border-alert"
        />
        <Err>{err.cv}</Err>
      </div>
      <One
        legend={a.start}
        name="availability"
        options={a.startOptions}
        value={when}
        onChange={(x) => {
          setWhen(x);
          setErr({ ...err, availability: "" });
        }}
        error={err.availability}
        className="sm:col-span-2"
      />
      <Field
        label={a.portfolio}
        name="portfolio"
        type="url"
        placeholder={a.portfolioHint}
        value={v.portfolio}
        onChange={set("portfolio")}
        error={err.portfolio}
        className="sm:col-span-2"
      />
      <Field
        long
        label={a.message}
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
          href={mailto(contact.jobsEmail, `Application: ${job}`, [
            ["Name", v.ticketName],
            ["Email", v.email],
            ["Phone", v.phone],
            ["Available", when],
            ["Work", v.portfolio],
            ["About me", v.message],
            ["CV", "attached (please attach it before sending)"],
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
        {state == "busy" ? t.shared.sending : a.send}
      </Button>
    </form>
  );
}
