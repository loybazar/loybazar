import type { Metadata } from 'next';
import Link from 'next/link';
import { LoginForm } from '@/components/auth/LoginForm';

export const metadata: Metadata = {
  title: 'Anmelden – loybazar',
};

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-bold text-foreground">Anmelden</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Melde dich an, um Anzeigen zu erstellen und Verkäufer zu kontaktieren.
      </p>

      <div className="mt-6">
        <LoginForm />
      </div>

      <p className="mt-6 text-sm text-muted-foreground">
        Noch kein Konto?{' '}
        <Link href="/registrieren" className="font-medium text-primary hover:underline">
          Jetzt registrieren
        </Link>
      </p>
    </div>
  );
}
