'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { profileSchema, MAX_AVATAR_SIZE_BYTES, ALLOWED_AVATAR_TYPES } from '@/lib/validation/profile';
import { updateProfile, uploadAvatar } from '@/services/profiles';

type Props = {
  userId: string;
  email: string;
  initial: {
    username: string;
    fullName: string;
    phone: string;
    location: string;
    bio: string;
    avatarUrl: string | null;
  };
};

export function ProfileForm({ userId, email, initial }: Props) {
  const router = useRouter();
  const [username, setUsername] = useState(initial.username);
  const [fullName, setFullName] = useState(initial.fullName);
  const [phone, setPhone] = useState(initial.phone);
  const [location, setLocation] = useState(initial.location);
  const [bio, setBio] = useState(initial.bio);
  const [avatarPreview, setAvatarPreview] = useState(initial.avatarUrl);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    setAvatarError(null);
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
      setAvatarError('Nur JPG, PNG oder WEBP erlaubt.');
      return;
    }
    if (file.size > MAX_AVATAR_SIZE_BYTES) {
      setAvatarError('Das Bild darf höchstens 5 MB groß sein.');
      return;
    }

    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSuccessMessage(null);

    const result = profileSchema.safeParse({ username, fullName, phone, location, bio });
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
      if (avatarFile) {
        await uploadAvatar(userId, avatarFile);
      }
      await updateProfile(userId, result.data);
      setSuccessMessage('Profil wurde gespeichert.');
      router.refresh();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Profil konnte nicht gespeichert werden. Bitte versuche es später erneut.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full bg-muted">
          {avatarPreview && (
            // eslint-disable-next-line @next/next/no-img-element -- externe/blob-URL, next/image bräuchte Domain-Konfiguration
            <img src={avatarPreview} alt="Profilbild" className="h-full w-full object-cover" />
          )}
        </div>
        <div>
          <label htmlFor="avatar" className="block text-sm font-medium text-foreground">
            Profilbild
          </label>
          <input
            id="avatar"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleAvatarChange}
            className="mt-1 text-sm text-muted-foreground"
          />
          {avatarError && <p className="mt-1 text-sm text-red-600">{avatarError}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-foreground">
          E-Mail-Adresse
        </label>
        <input
          id="email"
          type="email"
          value={email}
          disabled
          className="mt-1 w-full rounded-md border border-border bg-muted px-3 py-2 text-muted-foreground"
        />
      </div>

      <div>
        <label htmlFor="username" className="block text-sm font-medium text-foreground">
          Benutzername
        </label>
        <input
          id="username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
        />
        {fieldErrors.username && <p className="mt-1 text-sm text-red-600">{fieldErrors.username}</p>}
      </div>

      <div>
        <label htmlFor="fullName" className="block text-sm font-medium text-foreground">
          Vollständiger Name
        </label>
        <input
          id="fullName"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
        />
        {fieldErrors.fullName && <p className="mt-1 text-sm text-red-600">{fieldErrors.fullName}</p>}
      </div>

      <div>
        <label htmlFor="phone" className="block text-sm font-medium text-foreground">
          Telefonnummer
        </label>
        <input
          id="phone"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
        />
        {fieldErrors.phone && <p className="mt-1 text-sm text-red-600">{fieldErrors.phone}</p>}
      </div>

      <div>
        <label htmlFor="location" className="block text-sm font-medium text-foreground">
          Ort
        </label>
        <input
          id="location"
          value={location}
          onChange={(event) => setLocation(event.target.value)}
          className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
        />
        {fieldErrors.location && <p className="mt-1 text-sm text-red-600">{fieldErrors.location}</p>}
      </div>

      <div>
        <label htmlFor="bio" className="block text-sm font-medium text-foreground">
          Über mich
        </label>
        <textarea
          id="bio"
          value={bio}
          onChange={(event) => setBio(event.target.value)}
          rows={4}
          className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-foreground"
        />
        {fieldErrors.bio && <p className="mt-1 text-sm text-red-600">{fieldErrors.bio}</p>}
      </div>

      {formError && <p className="text-sm text-red-600">{formError}</p>}
      {successMessage && <p className="text-sm text-green-700">{successMessage}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="mt-2 self-start rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground disabled:opacity-50"
      >
        {submitting ? 'Wird gespeichert...' : 'Speichern'}
      </button>
    </form>
  );
}
