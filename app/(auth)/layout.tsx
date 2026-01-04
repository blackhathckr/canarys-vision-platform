/**
 * Auth Layout
 *
 * Layout wrapper for authentication pages (login, register, etc.)
 * Provides a clean, centered layout for auth forms.
 */

import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth/auth-options';

interface AuthLayoutProps {
  children: React.ReactNode;
}

export default async function AuthLayout({ children }: AuthLayoutProps) {
  // Check if user is already authenticated
  const session = await auth();

  // If authenticated, redirect to dashboard
  if (session?.user) {
    redirect('/dashboard');
  }

  return <>{children}</>;
}
