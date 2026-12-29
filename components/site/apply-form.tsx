'use client';
import { useId, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { check, mailto, send } from '@/lib/send';
import { Err, Failed, Field, focusFirst, Many, One } from './field';

const EXP = ['Fresher', 'Less than 1 year', '1–3 years', '3–5 years', '5+ years'], PLATFORMS = ['Meta Ads', 'Google Ads', 'Others'], GOALS = ['Conversions / Sales', 'Lead Generation', 'Brand Awareness / Reach', 'App Installs', 'Others'], BUDGET = ['Below ₹1 lakh', '₹1–5 lakh', '₹5–10 lakh', '₹10–50 lakh', '₹50 lakh+'];
const MAX = 4 * 1024 * 1024; // a request to a Vercel function can't be larger than 4.5 MB once encoded
const START = { ticketName: '', email: '', phone: '', portfolio: '', message: '' };

export default function ApplyForm({ job, ads }: { job: string; ads: boolean }) {
  const [v, setV] = useState(START), [cv, setCv] = useState<File | null>(null), [when, setWhen] = useState(''), [pm, setPm] = useState({ experience: '', platforms: [] as string[], platformsOther: '', objectives: [] as string[], objectivesOther: '', adBudget: '' });
  const [err, setErr] = useState<Record<string, string>>({}), [state, setState] = useState<'' | 'busy' | 'sent' | 'failed'>(''), form = useRef<HTMLFormElement>(null), done = useRef<HTMLHeadingElement>(null), id = useId();
  const set = (k: keyof typeof START) => (x: string) => { setV({ ...v, [k]: x }); setErr({ ...err, [k]: '' }) };
  const P = <K extends keyof typeof pm>(k: K) => (x: (typeof pm)[K]) => { setPm({ ...pm, [k]: x }); setErr({ ...err, [k]: '' }) };

  async function submit(e: React.FormEvent) {
    e.preventDefault(); if (state == 'busy') return;
    const x: Record<string, string> = {
      ticketName: check.need('your name')(v.ticketName), email: check.email(v.email), phone: check.phone(v.phone),
      cv: !cv ? 'Attach your CV.' : cv.size * 1.37 > MAX ? 'This file is too big. Keep it under 3 MB.' : /\.(pdf|docx?)$/i.test(cv.name) ? '' : 'Attach a PDF or Word file.',
      availability: when ? '' : 'Tell us when you can start.', portfolio: check.need('a link to your work')(v.portfolio), message: check.need('a few lines about you')(v.message)
    };
    if (ads) Object.assign(x, { experience: pm.experience ? '' : 'Choose your experience.', platforms: !pm.platforms.length ? 'Choose at least one.' : '', platformsOther: pm.platforms.includes('Others') && !pm.platformsOther.trim() ? 'Name the other platforms.' : '', objectives: !pm.objectives.length ? 'Choose at least one.' : '', objectivesOther: pm.objectives.includes('Others') && !pm.objectivesOther.trim() ? 'Name the other objectives.' : '', adBudget: pm.adBudget ? '' : 'Choose a range.' });
    setErr(x); if (focusFirst(form.current!, x)) return;
    setState('busy');
    const data = await new Promise<string>((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result as string); r.onerror = no; r.readAsDataURL(cv!) }).catch(() => '');
    const named = (l: string[], o: string) => l.map(q => q == 'Others' ? `Others: ${o.trim()}` : q);
    const r = data ? await send('/api/career', { ...v, phone: check.phoneOut(v.phone), cv: { filename: cv!.name, data, type: cv!.type, size: cv!.size }, jobTitle: job, availability: when, ...(ads ? { performanceMarketing: { experience: pm.experience, platforms: named(pm.platforms, pm.platformsOther), objectives: named(pm.objectives, pm.objectivesOther), adBudget: pm.adBudget } } : {}) }) : { ok: false };
    setState(r.ok ? 'sent' : 'failed'); if (r.ok) setTimeout(() => done.current?.focus());
  }
  if (state == 'sent') return <div className="border-3 border-ink bg-paper p-7"><h3 ref={done} tabIndex={-1} className="mid outline-none">You’re on the list</h3><p className="lede mt-3">We have your application for {job}. If it’s a fit, we’ll write to {v.email}.</p></div>;
  return (
    <form ref={form} onSubmit={submit} noValidate className="grid content-start gap-6 sm:grid-cols-2">
      <Field label="Your name" name="ticketName" autoComplete="name" value={v.ticketName} onChange={set('ticketName')} error={err.ticketName} className="sm:col-span-2" />
      <Field label="Email" name="email" type="email" autoComplete="email" value={v.email} onChange={set('email')} error={err.email} />
      <Field label="Phone" name="phone" type="tel" autoComplete="tel" value={v.phone} onChange={set('phone')} error={err.phone} />
      {ads && <>
        <One legend="Years in performance marketing" name="experience" options={EXP} value={pm.experience} onChange={P('experience')} error={err.experience} className="sm:col-span-2" />
        <div className="sm:col-span-2"><Many legend="Platforms you’ve worked on" name="platforms" options={PLATFORMS} value={pm.platforms} onChange={P('platforms')} error={err.platforms} />{pm.platforms.includes('Others') && <Field label="Which others?" name="platformsOther" value={pm.platformsOther} onChange={P('platformsOther')} error={err.platformsOther} className="mt-4" />}</div>
        <div className="sm:col-span-2"><Many legend="Campaign objectives you’ve worked on" name="objectives" options={GOALS} value={pm.objectives} onChange={P('objectives')} error={err.objectives} />{pm.objectives.includes('Others') && <Field label="Which others?" name="objectivesOther" value={pm.objectivesOther} onChange={P('objectivesOther')} error={err.objectivesOther} className="mt-4" />}</div>
        <One legend="Largest monthly ad budget you’ve handled" name="adBudget" options={BUDGET} value={pm.adBudget} onChange={P('adBudget')} error={err.adBudget} className="sm:col-span-2" />
      </>}
      <div className="sm:col-span-2">
        <Label htmlFor={id} className="mb-1.5">Your CV, PDF or Word</Label>
        <input id={id} name="cv" type="file" accept=".pdf,.doc,.docx" aria-invalid={!!err.cv} onChange={e => { setCv(e.target.files?.[0] || null); setErr({ ...err, cv: '' }) }} className="w-full border-3 border-ink bg-paper font-semibold file:mr-4 file:min-h-12 file:cursor-pointer file:border-0 file:bg-ink file:px-5 file:pt-1 file:font-bold file:text-paper aria-invalid:border-alert" /><Err>{err.cv}</Err>
      </div>
      <One legend="When can you start?" name="availability" options={['Immediate', '0–2 Months']} value={when} onChange={x => { setWhen(x); setErr({ ...err, availability: '' }) }} error={err.availability} className="sm:col-span-2" />
      <Field label="Link to your work" name="portfolio" type="url" placeholder="Portfolio, Behance, LinkedIn" value={v.portfolio} onChange={set('portfolio')} error={err.portfolio} className="sm:col-span-2" />
      <Field long label="Why should we hire you?" name="message" value={v.message} onChange={set('message')} error={err.message} className="sm:col-span-2" />
      {state == 'failed' && <Failed className="sm:col-span-2" href={mailto('careers@bombayblokes.com', `Application: ${job}`, [['Name', v.ticketName], ['Email', v.email], ['Phone', v.phone], ['Available', when], ['Work', v.portfolio], ['About me', v.message], ['CV', 'attached (please attach it before sending)']])} />}
      <Button type="submit" size="lg" variant="onGold" disabled={state == 'busy'} className="justify-self-start">{state == 'busy' ? 'Sending' : 'Apply now'}</Button>
    </form>
  );
}
