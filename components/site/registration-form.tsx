'use client';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { check, mailto, send } from '@/lib/send';
import { Err, Failed, Field, focusFirst, Many, NEEDS, toTop } from './field';

const START = { companyName: '', industry: '', gstin: '', contactPerson: '', email: '', phone: '', address: '', website: '' };
const STEPS = ['Your business', 'Contact details'];
export default function RegistrationForm() {
  const [v, setV] = useState(START), [services, setServices] = useState<string[]>([]), [agree, setAgree] = useState(false), [step, setStep] = useState(0), [err, setErr] = useState<Record<string, string>>({}), [state, setState] = useState<'' | 'busy' | 'sent' | 'failed'>('');
  const form = useRef<HTMLFormElement>(null), head = useRef<HTMLHeadingElement>(null), set = (k: keyof typeof START) => (x: string) => { setV({ ...v, [k]: x }); setErr({ ...err, [k]: '' }) };
  const go = (n: number) => { setStep(n); setTimeout(() => { head.current?.focus({ preventScroll: true }); toTop(form.current) }) };
  async function submit(e: React.FormEvent) {
    e.preventDefault(); if (state == 'busy') return;
    const x: Record<string, string> = step == 0
      ? { companyName: check.need('your company or brand')(v.companyName), industry: check.need('your industry')(v.industry), gstin: v.gstin.trim() && !/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/i.test(v.gstin.trim()) ? 'A GSTIN has 15 characters. Check it, or leave it blank.' : '', services: services.length ? '' : 'Choose at least one.' }
      : { contactPerson: check.need('a contact name')(v.contactPerson), email: check.email(v.email), phone: check.phone(v.phone), address: check.need('your address')(v.address), agree: agree ? '' : 'Agree to the terms to register.' };
    setErr(x); if (focusFirst(form.current!, x)) return; if (step == 0) return go(1);
    setState('busy'); const r = await send('/api/client-registration', { ...v, phone: check.phoneOut(v.phone), services, termsVersion: 'v1.0', agreementTimestamp: new Date().toISOString() }); setState(r.ok ? 'sent' : 'failed'); if (r.ok) setTimeout(() => head.current?.focus());
  }
  if (state == 'sent') return <div className="border-3 border-ink bg-gold p-7"><h2 ref={head} tabIndex={-1} className="mid outline-none">{v.companyName} is on board</h2><p className="lede mt-3">We have your details and will write to {v.email} with what happens next.</p></div>;
  return (
    <form ref={form} onSubmit={submit} noValidate>
      <ol className="relative mb-10 grid grid-cols-2" aria-label="Progress"><span aria-hidden="true" className="absolute top-[9px] left-0 h-3 w-1/2 bg-ink" />{STEPS.map((s, i) => <li key={s} aria-current={i == step ? 'step' : undefined} className="relative"><span aria-hidden="true" className={cn('block size-7.5 rounded-full border-8 border-ink', i <= step ? 'bg-gold' : 'bg-paper')} /><b className={cn('mt-2 block', i != step && 'font-medium')}>{s}</b></li>)}</ol>
      <h2 ref={head} tabIndex={-1} className="mid mb-7 outline-none">{step ? 'Who do we talk to?' : 'Tell us about your business'}</h2>
      <div className="grid gap-6 sm:grid-cols-2">
        {step == 0 ? <>
          <Field label="Company or brand" name="companyName" autoComplete="organization" value={v.companyName} onChange={set('companyName')} error={err.companyName} className="sm:col-span-2" />
          <Field label="Industry" name="industry" value={v.industry} onChange={set('industry')} error={err.industry} />
          <Field label="GSTIN, if you have one" name="gstin" value={v.gstin} onChange={set('gstin')} error={err.gstin} />
          <Many legend="What do you need?" name="services" options={NEEDS} value={services} onChange={x => { setServices(x); setErr({ ...err, services: '' }) }} error={err.services} className="sm:col-span-2" />
        </> : <>
          <Field label="Contact name" name="contactPerson" autoComplete="name" value={v.contactPerson} onChange={set('contactPerson')} error={err.contactPerson} className="sm:col-span-2" />
          <Field label="Email" name="email" type="email" autoComplete="email" value={v.email} onChange={set('email')} error={err.email} />
          <Field label="Phone" name="phone" type="tel" autoComplete="tel" value={v.phone} onChange={set('phone')} error={err.phone} />
          <Field label="Address" name="address" autoComplete="street-address" value={v.address} onChange={set('address')} error={err.address} className="sm:col-span-2" />
          <Field label="Website, if you have one" name="website" autoComplete="url" value={v.website} onChange={set('website')} className="sm:col-span-2" />
          <div className="sm:col-span-2" data-name="agree"><div className="flex items-center gap-3"><Checkbox id="agree" checked={agree} aria-invalid={!!err.agree} onCheckedChange={x => { setAgree(x === true); setErr({ ...err, agree: '' }) }} /><label htmlFor="agree">I agree to the <Link href="/terms-of-engagement" target="_blank" className="font-bold">Terms of Engagement</Link></label></div><Err>{err.agree}</Err></div>
        </>}
        {state == 'failed' && <Failed className="sm:col-span-2" href={mailto('hello@bombayblokes.com', `Client registration: ${v.companyName}`, [['Company', v.companyName], ['Industry', v.industry], ['GSTIN', v.gstin], ['Needs', services.join(', ')], ['Contact', v.contactPerson], ['Email', v.email], ['Phone', v.phone], ['Address', v.address], ['Website', v.website], ['Terms', 'agreed']])} />}
        <div className="flex gap-3 sm:col-span-2">{step == 1 && <Button type="button" size="lg" variant="outline" onClick={() => go(0)}>Back</Button>}<Button type="submit" size="lg" variant="ink" disabled={state == 'busy'}>{step == 0 ? 'Next step' : state == 'busy' ? 'Sending' : 'Register'}</Button></div>
      </div>
    </form>
  );
}
