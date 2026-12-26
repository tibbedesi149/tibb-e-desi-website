'use client';

import { useState } from 'react';
import { subscribe } from '@/app/actions/store';

export function Newsletter() {
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle');
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get('email'));
    setState('busy');
    setError('');
    const result = await subscribe(email).catch(() => null);
    if (result?.ok) return setState('done');
    setError(result?.error ?? 'We could not sign you up. Please try again in a minute.');
    setState('idle');
  }

  if (state === 'done') {
    return (
      <p role="status" className="text-base">
        Shukriya. Enter <strong className="rounded bg-haldi px-2 py-0.5 text-velvet">TIBB15</strong> at
        checkout for 15% off your first order.
      </p>
    );
  }

  return (
    <form onSubmit={submit}>
      <label htmlFor="newsletter-email" className="label">Email address</label>
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <input id="newsletter-email" name="email" type="email" required autoComplete="email" className="field flex-1" />
        <button disabled={state === 'busy'} className="btn-haldi">
          {state === 'busy' ? 'Signing up…' : 'Get the code'}
        </button>
      </div>
      {error && <p role="alert" className="error-box mt-3 bg-white">{error}</p>}
    </form>
  );
}
