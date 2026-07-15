import Link from 'next/link';
import { Store } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { UserNav } from './UserNav';

export async function Header() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold text-foreground">
          <Store className="h-6 w-6 text-primary" aria-hidden="true" />
          loybazar
        </Link>
        <div className="flex items-center gap-4">
          <span className="hidden text-sm text-muted-foreground sm:block">
            Kaufen &amp; verkaufen in deiner Region
          </span>
          <UserNav email={user?.email ?? null} />
        </div>
      </div>
    </header>
  );
}
