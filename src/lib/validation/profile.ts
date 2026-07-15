import { z } from 'zod';

export const profileSchema = z.object({
  username: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9_.-]*$/, 'Nur Buchstaben, Zahlen, Punkt, Bindestrich und Unterstrich erlaubt.')
    .refine((val) => val === '' || val.length >= 3, {
      message: 'Der Benutzername muss mindestens 3 Zeichen lang sein.',
    })
    .refine((val) => val.length <= 30, {
      message: 'Der Benutzername darf höchstens 30 Zeichen lang sein.',
    }),
  fullName: z.string().trim().max(100, 'Der Name darf höchstens 100 Zeichen lang sein.'),
  phone: z.string().trim().max(30, 'Die Telefonnummer darf höchstens 30 Zeichen lang sein.'),
  location: z.string().trim().max(100, 'Der Ort darf höchstens 100 Zeichen lang sein.'),
  bio: z.string().trim().max(500, 'Die Beschreibung darf höchstens 500 Zeichen lang sein.'),
});

export type ProfileInput = z.infer<typeof profileSchema>;

export const MAX_AVATAR_SIZE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
