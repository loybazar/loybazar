import type { Metadata } from 'next';
import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm';

export const metadata: Metadata = {
  title: 'Neues Passwort – loybazar',
};

export default function PasswortZuruecksetzenPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-bold text-foreground">Neues Passwort vergeben</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Vergib ein neues Passwort für dein Konto.
      </p>

      <div className="mt-6">
        <ResetPasswordForm />
      </div>
    </div>
  );
}
