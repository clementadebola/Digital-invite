import NextAuth, { type NextAuthOptions } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import EmailProvider from 'next-auth/providers/email';
import CredentialsProvider from 'next-auth/providers/credentials';
import { timingSafeEqual } from 'node:crypto';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { prisma } from '@/lib/prisma';

const providers: NextAuthOptions['providers'] = [];

if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) {
  providers.push(
    GoogleProvider({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
  );
}

if (process.env.RESEND_API_KEY) {
  providers.push(
    EmailProvider({
      server: {
        host: 'smtp.resend.com',
        port: 465,
        secure: true,
        auth: { user: 'resend', pass: process.env.RESEND_API_KEY },
      },
      from: process.env.AUTH_RESEND_FROM,
    }),
  );
}

const safeEqual = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

// Demo-only login with a fixed email + password. Never enabled in production.
if (process.env.DEMO_LOGIN === 'true' && process.env.NODE_ENV !== 'production') {
  const demoEmail = (process.env.DEMO_EMAIL ?? 'demo@invitely.dev').toLowerCase();
  const demoPassword = process.env.DEMO_PASSWORD ?? 'demo1234';
  providers.push(
    CredentialsProvider({
      name: 'Demo',
      credentials: { email: { type: 'email' }, password: { type: 'password' } },
      async authorize(credentials) {
        const email = String(credentials?.email ?? '').trim().toLowerCase();
        const password = String(credentials?.password ?? '');
        // Evaluate both so timing does not reveal which one was wrong.
        const okEmail = safeEqual(email, demoEmail);
        const okPassword = safeEqual(password, demoPassword);
        if (!okEmail || !okPassword) return null;
        // No database: the demo user lives only in the JWT.
        return { id: 'demo-user', email: demoEmail, name: 'Demo User' };
      },
    }),
  );
}

export const authOptions: NextAuthOptions = {
  adapter: process.env.DEMO_LOGIN === 'true' ? undefined : PrismaAdapter(prisma),
  providers,
  // JWT sessions so proxy.ts can check the login without a database call.
  session: { strategy: 'jwt' },
  pages: { signIn: '/signin' },
  secret: process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET,
  callbacks: {
    jwt({ token, user }) {
      if (user) token.uid = user.id;
      return token;
    },
    session({ session, token }) {
      if (session.user && token.uid) session.user.id = token.uid as string;
      return session;
    },
  },
};

export const authHandler = NextAuth(authOptions);
