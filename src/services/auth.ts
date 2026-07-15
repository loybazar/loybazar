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
