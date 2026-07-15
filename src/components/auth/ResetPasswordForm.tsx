'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { resetPasswordSchema } from '@/lib/validation/auth';
import { updatePassword } from '@/services/auth';

export function ResetPasswordForm() {
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const result = resetPasswordSchema.safeParse({ password, passwordConfirm });
    if (!result.success) {
      const errors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        errors[String(issue.path[0])] = issue.message;
      }
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    setSubmitting(true);

    try {
      await updatePassword(result.data.password);
      setSuccess(true);
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : 'Passwort konnte nicht aktualisiert werden. Bitte fordere einen neuen Link an.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <div className="rounded-lg border border-border bg-muted p-6 text-center">
        <p className="font-medium text-foreground">Passwort aktualisiert</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Dein Passwort wurde erfolgreich geändert.
        </p>
        <Link
          href="/login"
          className="mt-4 inline-block font-medium text-primary hover:underline"
        >
          Jetzt anmelden
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div>
        <label htmlFor="password" className="block text-sm font-medium text-foreground">
          Neues Passwort
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
        />
        {fieldErrors.password && <p className="mt-1 text-sm text-red-600">{fieldErrors.password}</p>}
      </div>

      <div>
        <label htmlFor="passwordConfirm" className="block text-sm font-medium text-foreground">
          Neues Passwort bestätigen
        </label>
        <input
          id="passwordConfirm"
          name="passwordConfirm"
          type="password"
          autoComplete="new-password"
          value={passwordConfirm}
          onChange={(event) => setPasswordConfirm(event.target.value)}
          className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
        />
        {fieldErrors.passwordConfirm && (
          <p className="mt-1 text-sm text-red-600">{fieldErrors.passwordConfirm}</p>
        )}
      </div>

      {formError && <p className="text-sm text-red-600">{formError}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="mt-2 rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground disabled:opacity-50"
      >
        {submitting ? 'Wird gespeichert...' : 'Passwort speichern'}
      </button>
    </form>
  );
}
