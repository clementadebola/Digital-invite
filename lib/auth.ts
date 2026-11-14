import { getServerSession } from 'next-auth';
import { authOptions } from '@/auth';

/** Returns the signed-in user's id, or null. Use in route handlers and server components. */
export async function getUserId(): Promise<string | null> {
  const session = await getServerSession(authOptions);
  return session?.user?.id ?? null;
}
