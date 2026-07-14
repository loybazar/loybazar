# CLAUDE.md – Projektregeln für loybazar

Diese Datei enthält die dauerhaften Regeln für dieses Projekt. Sie gilt für JEDE Session.
Detaillierte Anforderungen: siehe `docs/REQUIREMENTS.md`. Aktueller Arbeitsstand: siehe `docs/TASKS.md`.

## Über das Projekt

loybazar ist ein österreichischer Online-Marktplatz (ähnlich Willhaben). Ziel: eine stabile,
wartbare App, die mit der Nutzerzahl mitwachsen kann. Der Projektinhaber ist Programmier-Anfänger.

## Arbeitsweise (WICHTIGSTE REGELN)

1. **Iterativ arbeiten.** Immer nur EINEN abgeschlossenen Schritt aus `docs/TASKS.md` umsetzen.
   Nach jedem Schritt: kurz zusammenfassen was gemacht wurde, dann auf Freigabe warten.
2. **Erst Architektur, dann Code.** Vor jedem größeren Feature zuerst kurz erklären:
   welche Dateien entstehen, wie der Datenfluss aussieht, welche Alternativen es gäbe.
3. **In einfachem Deutsch erklären.** Der Projektinhaber ist Anfänger. Jede wichtige
   Entscheidung kurz und verständlich begründen (ohne Fachjargon, oder Fachbegriffe erklären).
4. **Nach jedem abgeschlossenen Schritt einen Git-Commit machen** (Conventional Commits,
   z.B. `feat: Anzeigen-Erstellung`, `fix: Login-Redirect`). Nie uncommittete Arbeit liegen lassen.
5. **Keine destruktiven Aktionen ohne Rückfrage:** kein Löschen von Tabellen, kein
   `git push --force`, kein Überschreiben von Migrationen, keine Änderungen an Production-Daten.
6. **`docs/TASKS.md` aktuell halten:** erledigte Aufgaben abhaken, neue Erkenntnisse notieren.
7. **Bessere Lösung bekannt? Erst erklären, dann umsetzen** – nicht stillschweigend abweichen.

## Tech-Stack (verbindlich)

- **Frontend + Backend:** Next.js 14+ (App Router), TypeScript überall, strict mode
- **Datenbank:** Supabase PostgreSQL
- **Auth:** ausschließlich Supabase Auth (NIEMALS eigene Passwort-Speicherung, keine
  eigenen password_hash-Felder, kein eigenes JWT-Handling)
- **Bilder:** Supabase Storage (niemals Bilder in der Datenbank)
- **Styling:** Tailwind CSS, Icons von lucide-react
- **Deployment:** Vercel
- **Error-Tracking:** Sentry (ab Phase 3)
- **Kein Redis im MVP.** Caching über Next.js (fetch cache, revalidate) und Supabase.
  Die Architektur so bauen, dass Redis später ergänzbar wäre (Caching-Logik in eigene
  Funktionen kapseln), aber nicht jetzt einbauen.

## Code-Standards

- Saubere, modulare Struktur – Trennung von UI-Komponenten, Business-Logik, Datenzugriff:

```
src/
  app/            # Routen (App Router), Seiten, API Routes
  components/     # Wiederverwendbare UI-Komponenten
  lib/            # Supabase-Clients, Utilities, Konfiguration
  services/       # Business-Logik & Datenzugriff (eine Datei pro Domäne,
                  # z.B. listings.ts, messages.ts, favorites.ts)
  types/          # Gemeinsame TypeScript-Typen
```

- Keine Platzhalter, kein Pseudocode, keine TODO-Kommentare – jeder Schritt muss nach
  `npm install && npm run dev` funktionieren
- Fehlerbehandlung überall: try/catch bei API-Calls, sinnvolle Fehlermeldungen für User
- Zod für Input-Validierung an allen API-Grenzen
- ESLint + Prettier von Anfang an; Code muss vor jedem Commit lint-frei sein
- Keine Secrets im Code – alles über Environment Variables (`.env.local`, in `.gitignore`)
- Mobile-First, responsive
- **Alle UI-Texte auf Deutsch** (z.B. "Anzeige erstellen", "Meine Anzeigen", "Favoriten",
  "Mit Verkäufer kontaktieren"). Keine englischen Begriffe in der Oberfläche.

## Datenbank-Regeln

- Migrationen als SQL-Dateien in `supabase/migrations/` – niemals Schema-Änderungen
  direkt im Dashboard ohne Migration
- Row Level Security (RLS) auf JEDER Tabelle, von Anfang an
- Alle Foreign Keys mit Indizes; alle Filter-Felder (Kategorie, Preis, Ort) indiziert
- Soft Deletes (`deleted_at`) statt hartem Löschen bei users und listings
- UUIDs als Primary Keys
- Suche: PostgreSQL Full-Text-Search + pg_trgm (Tippfehler-Toleranz)
- Keine N+1-Queries – Joins bzw. Supabase-Relationen nutzen
- Pagination immer (nie "alle Datensätze laden")

## Sicherheit

- RLS als Hauptverteidigung: User dürfen nur eigene Daten ändern
- Input-Validierung serverseitig auf allen API-Routes (Zod)
- Bild-Upload: max. 5 MB, nur JPG/PNG/WEBP, MIME-Type serverseitig prüfen
- Rate Limiting auf sensiblen Endpoints (Login-nahe Aktionen, Anzeige-Erstellung,
  Nachrichten) – im MVP einfach per Middleware/Upstash-freier Lösung, ausbaubar
- Security-Header (CSP, X-Frame-Options etc.) über `next.config` konfigurieren
- Cloudflare Turnstile bei Registrierung vorsehen (Phase 3)

## Was bewusst NICHT gebaut wird (MVP)

Um Komplexität und Kosten niedrig zu halten, im MVP KEINE: Redis, Payment/Stripe,
Push-Notifications, Mehrsprachigkeit, native Mobile App, Bewertungssystem, KI-Features.
Die Datenbank- und Code-Struktur soll diese Erweiterungen aber nicht verbauen
(z.B. saubere Trennung der Services, erweiterbare Tabellen).
