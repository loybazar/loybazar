import { createClient } from '@/lib/supabase/client';
import type { ProfileInput } from '@/lib/validation/profile';

function mapProfileError(message: string): string {
  if (message.toLowerCase().includes('duplicate key') || message.toLowerCase().includes('username')) {
    return 'Dieser Benutzername ist bereits vergeben.';
  }
  return 'Profil konnte nicht gespeichert werden. Bitte versuche es später erneut.';
}

export async function updateProfile(userId: string, input: ProfileInput) {
  const supabase = createClient();
  const { error } = await supabase
    .from('profiles')
    .update({
      username: input.username || null,
      full_name: input.fullName || null,
      phone: input.phone || null,
      location: input.location || null,
      bio: input.bio || null,
    })
    .eq('id', userId);

  if (error) {
    throw new Error(mapProfileError(error.message));
  }
}

function fileExtension(file: File): string {
  const parts = file.name.split('.');
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : 'jpg';
}

export async function uploadAvatar(userId: string, file: File): Promise<string> {
  const supabase = createClient();
  const path = `${userId}/avatar.${fileExtension(file)}`;

  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(path, file, { upsert: true, contentType: file.type });

  if (uploadError) {
    throw new Error('Avatar konnte nicht hochgeladen werden. Bitte versuche es erneut.');
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from('avatars').getPublicUrl(path);

  // Cache-Busting, damit ein neuer Avatar nicht durch eine gecachte alte Version
  // mit demselben Dateinamen angezeigt wird.
  const avatarUrl = `${publicUrl}?t=${Date.now()}`;

  const { error: updateError } = await supabase
    .from('profiles')
    .update({ avatar_url: avatarUrl })
    .eq('id', userId);

  if (updateError) {
    throw new Error('Avatar wurde hochgeladen, aber das Profil konnte nicht aktualisiert werden.');
  }

  return avatarUrl;
}

export async function deleteAccount(userId: string) {
  const supabase = createClient();
  const { error } = await supabase
    .from('profiles')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', userId);

  if (error) {
    throw new Error('Konto konnte nicht gelöscht werden. Bitte versuche es später erneut.');
  }

  await supabase.auth.signOut();
}
