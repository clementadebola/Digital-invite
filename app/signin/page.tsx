'use client';

import { Suspense, useState } from 'react';
import { signIn } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';

function SignInForm() {
  const params = useSearchParams();
  const callbackUrl = params.get('callbackUrl') ?? '/dashboard';
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  return (
    <main style={{ maxWidth: 380, margin: '12vh auto', padding: '0 16px', display: 'grid', gap: 16 }}>
      <h1>Sign in to Invitely</h1>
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
