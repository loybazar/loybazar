import { createClient } from '@/lib/supabase/client';

function mapAuthError(message: string): string {
  if (message.includes('already registered')) {
    return 'Diese E-Mail-Adresse ist bereits registriert.';
  }
  if (message.toLowerCase().includes('password should be at least')) {
    return 'Das Passwort ist zu kurz.';
  }
  if (message.toLowerCase().includes('unable to validate email address')) {
    return 'Diese E-Mail-Adresse ist ungültig.';
  }
  return 'Registrierung fehlgeschlagen. Bitte versuche es später erneut.';
}

export async function registerUser(email: string, password: string) {
  const supabase = createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${window.location.origin}/auth/callback`,
    },
  });

  if (error) {
    throw new Error(mapAuthError(error.message));
  }

  return data;
}

function mapLoginError(message: string): string {
  if (message.toLowerCase().includes('invalid login credentials')) {
    return 'E-Mail-Adresse oder Passwort ist falsch.';
  }
  if (message.toLowerCase().includes('email not confirmed')) {
    return 'Bitte bestätige zuerst deine E-Mail-Adresse. Wir haben dir einen Link geschickt.';
  }
  return 'Anmeldung fehlgeschlagen. Bitte versuche es später erneut.';
}

export async function loginUser(email: string, password: string) {
  const supabase = createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    throw new Error(mapLoginError(error.message));
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('deleted_at')
    .eq('id', data.user.id)
    .single();

  if (profile?.deleted_at) {
    await supabase.auth.signOut();
    throw new Error('Dieses Konto wurde gelöscht.');
  }

  return data;
}

export async function logoutUser() {
  const supabase = createClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error('Abmelden fehlgeschlagen. Bitte versuche es erneut.');
  }
}

export async function requestPasswordReset(email: string) {
  const supabase = createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/auth/callback?next=/passwort-zuruecksetzen`,
  });

  if (error) {
    throw new Error('Anfrage fehlgeschlagen. Bitte versuche es später erneut.');
  }
}

export async function updatePassword(newPassword: string) {
  const supabase = createClient();
  const { error } = await supabase.auth.updateUser({ password: newPassword });

  if (error) {
    throw new Error(
      'Passwort konnte nicht aktualisiert werden. Bitte fordere einen neuen Link an.',
    );
  }
}
