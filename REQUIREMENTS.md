# REQUIREMENTS.md – Anforderungen loybazar

## 1. User-System (via Supabase Auth)

- Registrierung mit E-Mail + Passwort, E-Mail-Verifizierung (Supabase-Funktion nutzen)
- Login / Logout, Passwort-Reset per E-Mail (Supabase-Funktion nutzen)
- Profil-Tabelle `profiles` (verknüpft mit `auth.users`): Name, Avatar, Ort, PLZ
- Profil bearbeiten (inkl. Avatar-Upload zu Supabase Storage)
- "Meine Anzeigen"-Dashboard
- Account-Löschung (Soft Delete + Supabase-Auth-User deaktivieren)

## 2. Anzeigen (Listings)

- Erstellen: Titel, Beschreibung, Preis, Kategorie, Ort/PLZ, Zustand
  (Neu / Wie Neu / Gut / Akzeptabel), bis zu 10 Bilder
- Bild-Upload zu Supabase Storage, automatische Thumbnails (klein/mittel/groß),
  WEBP-Konvertierung und Kompression
- Bearbeiten, Löschen (Soft Delete), als "Verkauft" markieren
- Detail-Seite: Bilder-Slider, alle Infos, Verkäufer-Info, "Mit Verkäufer kontaktieren"
- View-Counter (für Trending)

## 3. Homepage & Suche

- Grid-/Karten-Ansicht aller aktiven Anzeigen
- Suche mit Tippfehler-Toleranz (Full-Text-Search + pg_trgm) über Titel + Beschreibung
- Filter kombinierbar: Kategorie, Preis (min–max), Bundesland/Ort, Zustand, Alter der Anzeige
- Sortierung: Neueste, Preis auf-/absteigend, Relevanz
- Pagination: 25 pro Seite (cursor-basiert), Lazy-Loading der Bilder
- "Beliebt"-Sektion (nach views_count der letzten Tage)
- Suchfeld mit Debounce (300 ms)

## 4. Favoriten

- Anzeige merken / entfernen (Herz-Icon)
- "Meine Favoriten"-Seite
- Favoriten-Zähler auf der Anzeige

## 5. Nachrichten

- Private Nachrichten zwischen Käufer und Verkäufer, verknüpft mit einer Anzeige
- Konversationsliste + Verlauf, Ungelesen-Indikator
- Realtime über Supabase Realtime (kein eigenes WebSocket-Setup nötig)

## 6. Admin-Panel

- Zugriff nur für User mit Rolle `admin` (Spalte in profiles, per RLS abgesichert)
- Kennzahlen: User, Anzeigen, Nachrichten gesamt
- Anzeigen moderieren (ausblenden/löschen), User sperren
- Einfache Statistik: Top-Kategorien, aktivste Verkäufer

## Datenbankschema

### profiles
| Spalte | Typ | Hinweis |
|---|---|---|
| id | UUID PK | = auth.users.id |
| name | text, not null | |
| avatar_url | text | |
| location | text | z.B. "Wien" |
| postal_code | text | |
| role | text, default 'user' | 'user' oder 'admin' |
| listings_count | int, default 0 | denormalisiert, per Trigger gepflegt |
| created_at / updated_at | timestamptz | |
| deleted_at | timestamptz, nullable | Soft Delete |

Kein E-Mail-, Passwort- oder Verifizierungs-Feld – das verwaltet Supabase Auth.

### categories
| Spalte | Typ |
|---|---|
| id | UUID PK |
| name | text (z.B. "Elektronik") |
| slug | text unique (z.B. "elektronik") |
| icon | text (lucide-Icon-Name) |
| parent_id | UUID FK → categories, nullable |
| sort_order | int |

Start-Kategorien: Elektronik, Möbel, Kleidung, Auto & Teile, Sport, Bücher, Sonstiges.

### listings
| Spalte | Typ | Hinweis |
|---|---|---|
| id | UUID PK | |
| user_id | UUID FK → profiles, not null | |
| category_id | UUID FK → categories, not null | |
| title | text, not null | max 100 Zeichen |
| description | text, not null | max 5000 Zeichen |
| price | numeric(10,2), not null | >= 0 |
| condition | text | Neu / Wie Neu / Gut / Akzeptabel |
| location | text, not null | |
| postal_code | text | |
| latitude / longitude | double precision, nullable | für spätere Umkreissuche |
| views_count | int, default 0 | |
| is_sold | boolean, default false | |
| created_at / updated_at | timestamptz | |
| deleted_at | timestamptz, nullable | Soft Delete |

Indizes: user_id, category_id, price, postal_code, is_sold, created_at,
GIN-Index für Full-Text-Search (title + description), pg_trgm-Index auf title.

### listing_images
| Spalte | Typ |
|---|---|
| id | UUID PK |
| listing_id | UUID FK → listings, not null, on delete cascade |
| storage_path | text, not null |
| sort_order | int, default 0 |
| created_at | timestamptz |

### messages
| Spalte | Typ |
|---|---|
| id | UUID PK |
| sender_id | UUID FK → profiles, not null |
| receiver_id | UUID FK → profiles, not null |
| listing_id | UUID FK → listings, not null |
| content | text, not null (max 2000 Zeichen) |
| read | boolean, default false |
| created_at | timestamptz |

Indizes: (sender_id, receiver_id), listing_id, created_at.

### favorites
| Spalte | Typ |
|---|---|
| id | UUID PK |
| user_id | UUID FK → profiles |
| listing_id | UUID FK → listings |
| created_at | timestamptz |

Unique-Constraint auf (user_id, listing_id).

## RLS-Grundregeln

- profiles: jeder liest öffentliche Felder; nur der User selbst ändert sein Profil
- listings: jeder liest aktive (nicht gelöschte) Anzeigen; nur der Besitzer erstellt/ändert/löscht
- listing_images: folgt den Rechten der zugehörigen Anzeige
- messages: nur Sender und Empfänger sehen ihre Nachrichten
- favorites: nur der User selbst sieht und verwaltet seine Favoriten
- Admin-Aktionen laufen über Service-Role serverseitig, nie über den Client

## Design

- Farben: Primary #3B82F6, Grau #6B7280, Erfolg #10B981, Warnung/Löschen #EF4444,
  Hintergrund #F9FAFB, Text #111827
- Layout: Header (Logo, Suche, User-Menü), Filter links (Desktop) / Drawer (Mobile),
  Grid 3 Spalten Desktop / 1 Spalte Mobile, Footer (Impressum, Datenschutz, Kontakt)
- Karten mit Bild, Titel, Preis, Ort, Datum; dezente Hover-Effekte
- Loading: Skeleton Screens; Feedback: Toast-Benachrichtigungen; Bestätigungen: Modals

## Performance-Ziele

- Seitenladezeit < 2 s (Lighthouse 90+), API-Antworten < 200 ms
- Bilder: Next.js Image-Komponente, Lazy-Loading, WEBP

## SEO (ab Phase 3)

- sitemap.xml, robots.txt, OpenGraph-Tags, strukturierte Daten (Product), Canonical URLs

## Für später vorgesehen (nicht bauen, nur nicht verbauen)

Premium-Anzeigen, Stripe/PayPal, Push-Notifications, Bewertungssystem, Umkreissuche
mit Karte (Koordinaten-Spalten existieren schon), Händlerprofile, Mehrsprachigkeit.
