'use client';

import { useState } from 'react';
import { sendMessage } from '@/app/actions/store';

export function ContactForm() {
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle');
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setState('busy');
    setError('');
    const result = await sendMessage({
      name: form.name, phone: form.phone, email: form.email, message: form.message,
    }).catch(() => null);
    if (result?.ok) return setState('done');
    setError(result?.error ?? 'Your message was not sent. Please try again in a minute.');
    setState('idle');
  }

  if (state === 'done') {
    return (
      <div role="status" className="rounded-2xl bg-leaf p-5 md:p-8">
        <h2 className="font-display text-xl md:text-2xl">Shukriya, we have your message</h2>
        <p className="mt-2 text-lg">We will reply on the phone number or email you gave.</p>
        <button type="button" onClick={() => setState('idle')} className="link mt-5">Send another message</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3.5 md:space-y-5">
      <div>
        <label htmlFor="name" className="label">Your name</label>
        <input id="name" name="name" required maxLength={120} autoComplete="name" className="field" />
      </div>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <div>
          <label htmlFor="phone" className="label">Phone or WhatsApp</label>
          <input id="phone" name="phone" type="tel" maxLength={20} autoComplete="tel" className="field" />
        </div>
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" name="email" type="email" maxLength={200} autoComplete="email" className="field" />
        </div>
      </div>
      <p className="-mt-2 text-[13px] md:text-[15px] text-ash">Give at least one so we can reply.</p>
      <div>
        <label htmlFor="message" className="label">How can we help?</label>
        <textarea id="message" name="message" required rows={4} maxLength={3000} className="field" />
        <p className="mt-1 text-[13px] md:text-[15px] text-ash">Include any medicines you already take.</p>
      </div>
      {error && <p role="alert" className="error-box">{error}</p>}
      <button disabled={state === 'busy'} className="btn-green w-full sm:w-auto">
        {state === 'busy' ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}
