import Link from 'next/link';
import { Store } from 'lucide-react';

export function Header() {
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold text-foreground">
          <Store className="h-6 w-6 text-primary" aria-hidden="true" />
          loybazar
        </Link>
        <span className="hidden text-sm text-muted-foreground sm:block">
          Kaufen &amp; verkaufen in deiner Region
        </span>
      </div>
    </header>
  );
}
