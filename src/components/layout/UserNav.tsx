'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { logoutUser } from '@/services/auth';

export function UserNav({ email }: { email: string | null }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  if (!email) {
    return (
      <div className="flex items-center gap-3 text-sm">
        <Link href="/login" className="font-medium text-foreground hover:underline">
          Anmelden
        </Link>
        <Link
          href="/registrieren"
          className="rounded-md bg-primary px-3 py-1.5 font-medium text-primary-foreground hover:opacity-90"
        >
          Registrieren
        </Link>
      </div>
    );
  }

  async function handleLogout() {
    setLoading(true);
    await logoutUser();
    router.push('/');
    router.refresh();
  }

  return (
    <div className="flex items-center gap-3 text-sm">
      <Link href="/profil" className="hidden font-medium text-foreground hover:underline sm:inline">
        {email}
      </Link>
      <button
        type="button"
        onClick={handleLogout}
        disabled={loading}
        className="rounded-md border border-border px-3 py-1.5 font-medium text-foreground hover:bg-muted disabled:opacity-50"
      >
        {loading ? 'Wird abgemeldet...' : 'Abmelden'}
      </button>
    </div>
  );
}
