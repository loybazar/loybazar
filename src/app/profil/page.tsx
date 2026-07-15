import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { ProfileForm } from '@/components/profile/ProfileForm';
import { DeleteAccountSection } from '@/components/profile/DeleteAccountSection';

export const metadata: Metadata = {
  title: 'Mein Profil – loybazar',
};

export default async function ProfilPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('username, full_name, phone, location, bio, avatar_url')
    .eq('id', user.id)
    .single();

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <h1 className="text-2xl font-bold text-foreground">Mein Profil</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Diese Angaben sehen andere, wenn sie deine Anzeigen ansehen.
      </p>

      <div className="mt-6">
        <ProfileForm
          userId={user.id}
          email={user.email ?? ''}
          initial={{
            username: profile?.username ?? '',
            fullName: profile?.full_name ?? '',
            phone: profile?.phone ?? '',
            location: profile?.location ?? '',
            bio: profile?.bio ?? '',
            avatarUrl: profile?.avatar_url ?? null,
          }}
        />
      </div>

      <DeleteAccountSection userId={user.id} />
    </div>
  );
}
