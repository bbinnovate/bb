'use client';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { check, mailto, send } from '@/lib/send';
import { Failed, Field, focusFirst, Many, NEEDS } from './field';

const START = { name: '', company: '', phone: '', email: '', message: '' };
export default function ContactForm() {
  const [v, setV] = useState(START), [services, setServices] = useState<string[]>([]), [err, setErr] = useState<Record<string, string>>({}), [state, setState] = useState<'' | 'busy' | 'sent' | 'failed'>(''), form = useRef<HTMLFormElement>(null), done = useRef<HTMLHeadingElement>(null);
  const set = (k: keyof typeof START) => (x: string) => { setV({ ...v, [k]: x }); setErr({ ...err, [k]: '' }) };
  async function submit(e: React.FormEvent) {
    e.preventDefault(); if (state == 'busy') return;
    const x = { name: check.need('your name')(v.name), company: check.need('your company or brand')(v.company), services: services.length ? '' : 'Choose at least one.', phone: check.phone(v.phone), email: check.email(v.email), message: v.message.trim().length < 10 ? 'Tell us a little more, at least 10 characters.' : '' };
    setErr(x); if (focusFirst(form.current!, x)) return; setState('busy');
    const r = await send('/api/contact', { ...v, phone: check.phoneOut(v.phone), services }); setState(r.ok ? 'sent' : 'failed'); if (r.ok) setTimeout(() => done.current?.focus());
  }
  if (state == 'sent') return <div className="border-3 border-ink bg-paper p-7"><h3 ref={done} tabIndex={-1} className="mid outline-none">Got it, {v.name.split(' ')[0]}</h3><p className="lede mt-3">We’ll reply to {v.email}. In a hurry? Call 98330 37816.</p></div>;
  return (
    <form ref={form} onSubmit={submit} noValidate className="grid content-start gap-6 sm:grid-cols-2">
      <Field label="Your name" name="name" autoComplete="name" value={v.name} onChange={set('name')} error={err.name} />
      <Field label="Company or brand" name="company" autoComplete="organization" value={v.company} onChange={set('company')} error={err.company} />
      <Many legend="What do you need?" name="services" options={NEEDS} value={services} onChange={x => { setServices(x); setErr({ ...err, services: '' }) }} error={err.services} className="sm:col-span-2" />
      <Field label="Phone" name="phone" type="tel" autoComplete="tel" value={v.phone} onChange={set('phone')} error={err.phone} />
      <Field label="Email" name="email" type="email" autoComplete="email" value={v.email} onChange={set('email')} error={err.email} />
      <Field long label="Tell us about it" name="message" value={v.message} onChange={set('message')} error={err.message} className="sm:col-span-2" />
      {state == 'failed' && <Failed className="sm:col-span-2" href={mailto('hello@bombayblokes.com', `Enquiry from ${v.company}`, [['Name', v.name], ['Company', v.company], ['Needs', services.join(', ')], ['Phone', v.phone], ['Email', v.email], ['Message', v.message]])} />}
      <Button type="submit" size="lg" variant="onGold" disabled={state == 'busy'} className="justify-self-start">{state == 'busy' ? 'Sending' : 'Send enquiry'}</Button>
    </form>
  );
}
