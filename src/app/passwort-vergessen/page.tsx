import type { Metadata } from 'next';
import Link from 'next/link';
import { ForgotPasswordForm } from '@/components/auth/ForgotPasswordForm';

export const metadata: Metadata = {
  title: 'Passwort vergessen – loybazar',
};

export default function PasswortVergessenPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-bold text-foreground">Passwort vergessen</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Gib deine E-Mail-Adresse ein, wir schicken dir einen Link zum Zurücksetzen.
      </p>

      <div className="mt-6">
        <ForgotPasswordForm />
      </div>

      <p className="mt-6 text-sm text-muted-foreground">
        Zurück zur{' '}
        <Link href="/login" className="font-medium text-primary hover:underline">
          Anmeldung
        </Link>
      </p>
    </div>
  );
}
