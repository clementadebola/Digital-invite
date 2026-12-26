'use client';

import { Suspense, useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';

const demoMode = process.env.NEXT_PUBLIC_DEMO_LOGIN === 'true';

function DemoForm({ callbackUrl }: { callbackUrl: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <form
      style={{ display: 'grid', gap: 8 }}
      onSubmit={async (event) => {
        event.preventDefault();
        // Read from the form (not React state) so autofill and password managers work.
        const form = new FormData(event.currentTarget);
        const email = String(form.get('email') ?? '');
        const password = String(form.get('password') ?? '');
        setBusy(true);
        setError(null);
        const res = await signIn('credentials', { email, password, callbackUrl, redirect: false });
        setBusy(false);
        if (res?.ok && !res.error) router.push(res.url ?? callbackUrl);
        else setError('Wrong email or password.');
      }}
    >
      <label htmlFor="demo-email">Email</label>
      <input id="demo-email" name="email" type="email" required autoComplete="email" />
      <label htmlFor="demo-password">Password</label>
      <input id="demo-password" name="password" type="password" required autoComplete="current-password" />
      {error ? <p role="alert" style={{ color: '#b42318', margin: 0 }}>{error}</p> : null}
      <button type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      <small>Demo account: demo@invitely.dev / demo1234</small>
    </form>
  );
}

function SignInForm() {
  const params = useSearchParams();
  const callbackUrl = params.get('callbackUrl') ?? '/dashboard';
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <main style={{ maxWidth: 380, margin: '12vh auto', padding: '0 16px', display: 'grid', gap: 16 }}>
      <h1>Sign in to Invitely</h1>
      {demoMode ? (
        <DemoForm callbackUrl={callbackUrl} />
      ) : (
        <>
          <button type="button" onClick={() => signIn('google', { callbackUrl })}>
            Continue with Google
          </button>
          {sent ? (
            <p role="status">Check your inbox for a sign-in link.</p>
          ) : (
            <form
              style={{ display: 'grid', gap: 8 }}
              onSubmit={async (event) => {
                event.preventDefault();
                await signIn('email', { email, callbackUrl, redirect: false });
                setSent(true);
              }}
            >
              <label htmlFor="email">Email</label>
              <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              <button type="submit">Email me a link</button>
            </form>
          )}
        </>
      )}
    </main>
  );
}

export default function SignInPage() {
  return (
    <Suspense>
      <SignInForm />
    </Suspense>
  );
}
