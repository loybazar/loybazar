import type { Metadata } from 'next';
import Link from 'next/link';
import { RegisterForm } from '@/components/auth/RegisterForm';

export const metadata: Metadata = {
  title: 'Registrieren – loybazar',
};

export default function RegistrierenPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  const bestaetigungFehlgeschlagen = searchParams.error === 'bestaetigung_fehlgeschlagen';

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-bold text-foreground">Konto erstellen</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Registriere dich kostenlos, um Anzeigen zu erstellen und Verkäufer zu kontaktieren.
      </p>

      {bestaetigungFehlgeschlagen && (
        <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          Die Bestätigung deiner E-Mail-Adresse ist fehlgeschlagen oder der Link ist
          abgelaufen. Bitte registriere dich erneut.
        </p>
      )}

      <div className="mt-6">
        <RegisterForm />
      </div>

      <p className="mt-6 text-sm text-muted-foreground">
        Schon ein Konto?{' '}
        <Link href="/login" className="font-medium text-primary hover:underline">
          Jetzt anmelden
        </Link>
      </p>
    </div>
  );
}
