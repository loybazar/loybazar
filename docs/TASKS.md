# TASKS.md – Arbeitsplan loybazar

Regeln: Immer nur EINEN Schritt umsetzen, erklären, committen, dann auf Freigabe warten.
Erledigte Schritte abhaken ([x]) und ggf. mit kurzer Notiz versehen.

## Phase 0 – Fundament

- [x] 0.1 Next.js 14 Projekt mit TypeScript, Tailwind, ESLint, Prettier initialisieren;
      Ordnerstruktur laut CLAUDE.md anlegen; erster Commit
- [x] 0.2 Supabase-Projekt verbinden: `.env.local` anlegen (Anleitung geben, welche Keys
      der Projektinhaber wo im Supabase-Dashboard findet), Supabase-Clients in `src/lib/`
      (Hinweis: Supabase nutzt bereits das neue Key-Format `sb_publishable_...` /
      `sb_secret_...` statt der alten JWTs)
- [x] 0.3 Erste Migration: profiles, categories, listings, listing_images, favorites,
      messages – inkl. aller Indizes, Trigger (updated_at, listings_count) und RLS-Policies
      (lokal getestet und auf das echte Supabase-Projekt angewendet und verifiziert:
      6 Tabellen, RLS überall aktiv)
- [x] 0.4 Storage-Buckets anlegen (avatars, listings) inkl. Zugriffsregeln
      (als Migration `20260714121000_storage_buckets.sql`, live im echten Projekt)
- [x] 0.5 Basis-Layout: Header, Footer, Farbthema, responsive Grundgerüst, deutsche Texte
      (mit Playwright-Screenshot auf Desktop & Mobile geprüft)

**Checkpoint: App startet, Datenbank steht, Layout sichtbar.**

## Phase 1 – Auth & Profile

- [x] 1.1 Registrierung mit E-Mail-Verifizierung (Supabase Auth), deutsche Formulare
      inkl. Validierung und Fehlermeldungen
      (Ende-zu-Ende gegen lokalen Supabase-Stack getestet: Registrierung -> Bestätigungs-
      mail -> Klick auf Link -> eingeloggt + Profil automatisch angelegt. Migration für
      Trigger ist live im echten Projekt. Offen: `uri_allow_list` im echten Projekt, siehe
      Notizen)
- [x] 1.2 Login / Logout / Session-Handling (Middleware für geschützte Routen)
      (Middleware hält die Session aktuell; PROTECTED_PATHS ist noch leer und wird in
      späteren Schritten befüllt. Ende-zu-Ende getestet: falsches Passwort -> Fehlermeldung,
      richtiges Passwort -> Header zeigt E-Mail + Abmelden, Abmelden -> zurück zu
      Anmelden/Registrieren)
- [x] 1.3 Passwort-Reset-Flow
      (Ende-zu-Ende getestet: Anfrage -> Mail -> Link -> neues Passwort -> Login mit neuem
      Passwort funktioniert. `/auth/callback` unterstützt jetzt einen `next`-Parameter mit
      Open-Redirect-Schutz, damit Bestätigung und Passwort-Reset auf unterschiedliche
      Zielseiten führen können)
- [x] 1.4 Profilseite: anzeigen + bearbeiten, Avatar-Upload
      (`/profil` ist jetzt über die Middleware geschützt. Ende-zu-Ende getestet: Zugriff
      ohne Login -> Redirect, Avatar-Upload + Felder speichern -> nach Reload persistiert.
      Wichtiger Fund dabei, siehe Notizen: fehlende DB-GRANTs lokal)
- [x] 1.5 Account-Löschung (Soft Delete)
      (Profilseite hat einen "Konto löschen"-Bereich mit Bestätigungs-Dialog.
      `deleteAccount()` setzt `deleted_at` auf der `profiles`-Zeile und loggt aus.
      Wichtig: Supabase Auth selbst kennt `deleted_at` nicht und würde einen erneuten
      Login weiterhin zulassen – deshalb prüft `loginUser()` nach erfolgreichem
      Auth-Login zusätzlich `deleted_at` auf dem eigenen Profil (per RLS für den
      eigenen User trotz Soft-Delete lesbar) und loggt sofort wieder aus, falls gesetzt.
      Gegen den lokalen Supabase-Stack end-to-end verifiziert: Login vor Löschung ok,
      Soft-Delete setzt `deleted_at`, danach lässt Supabase Auth den Login-Versuch technisch
      zu, aber unsere Anwendungslogik erkennt das gelöschte Profil und beendet die Session
      sofort wieder.)

**Checkpoint: kompletter Auth-Flow manuell durchgetestet.**

## Phase 2 – Anzeigen & Discovery

- [ ] 2.1 Anzeige erstellen: Formular mit Validierung (Zod), Bild-Upload (max 10 Bilder,
      5 MB, JPG/PNG/WEBP) mit Thumbnail-Generierung
- [ ] 2.2 Anzeigen-Detailseite mit Bilder-Slider und View-Counter
- [ ] 2.3 "Meine Anzeigen"-Dashboard: bearbeiten, löschen, als verkauft markieren
- [ ] 2.4 Homepage: Grid, Pagination, Sortierung
- [ ] 2.5 Suche mit Tippfehler-Toleranz (FTS + pg_trgm) und Debounce
- [ ] 2.6 Filter-Panel (Kategorie, Preis, Ort, Zustand) – kombinierbar, URL-Parameter
- [ ] 2.7 "Beliebt"-Sektion
- [ ] 2.8 Favoriten: Herz-Button + Favoriten-Seite

**Checkpoint: Kern-Marktplatz funktioniert Ende-zu-Ende.**

## Phase 3 – Nachrichten, Admin & Härtung

- [ ] 3.1 Nachrichten: Konversationen, Verlauf, Ungelesen-Indikator, Supabase Realtime
- [ ] 3.2 Admin-Panel: Kennzahlen, Anzeigen-Moderation, User sperren (RLS + Rolle)
- [ ] 3.3 Rate Limiting auf sensiblen Endpoints
- [ ] 3.4 Security-Header, Cloudflare Turnstile bei Registrierung
- [ ] 3.5 Sentry-Integration + Health-Check-Endpoint (`/api/health`)
- [ ] 3.6 SEO: sitemap.xml, robots.txt, OpenGraph, strukturierte Daten
- [ ] 3.7 Fehlerseiten (404, 500) im App-Design, deutsch

## Phase 4 – Qualität & Launch

- [ ] 4.1 E2E-Smoke-Tests mit Playwright: Registrierung, Login, Anzeige erstellen,
      Suche, Nachricht senden
- [ ] 4.2 Performance-Check (Lighthouse 90+), langsame Queries identifizieren
- [ ] 4.3 GitHub Actions: Lint + Tests bei jedem Push
- [ ] 4.4 Vercel-Deployment: Schritt-für-Schritt-Anleitung für den Projektinhaber
      (Env-Variablen, Domain), Preview-Deployments
- [ ] 4.5 Supabase-Produktion: Backups aktivieren, finale RLS-Prüfung aller Tabellen
- [ ] 4.6 Abschluss-Review: offene Risiken und nächste Schritte dokumentieren

## Notizen / Entscheidungen

(Hier hält Claude Code wichtige Entscheidungen und offene Fragen fest.)

- **Erledigt (2026-07-15):** Beide Migrationen wurden mit einem vom Projektinhaber
  bereitgestellten Supabase Personal Access Token per CLI auf das echte Projekt
  (`dshlurtjyeukzfpufkyp`) gepusht und verifiziert (Tabellen, RLS, Buckets, Policies-Anzahl).
  Die Kategorien-Startwerte aus `supabase/seed.sql` wurden ebenfalls einmalig ins echte
  Projekt eingespielt, damit von Anfang an echte Kategorien vorhanden sind.
- Für künftige Migrationen: Access Token liegt Claude Code für diese Session als
  Umgebungsvariable vor (nicht im Repo gespeichert). Falls in einer neuen Session wieder
  ein Push nötig ist, muss der Projektinhaber ggf. erneut einen Token bereitstellen.
- Kategorien-Startwerte liegen weiterhin in `supabase/seed.sql` (Referenz für lokale
  Entwicklung, kein Teil der eigentlichen Migrationskette).
- **Wichtiger Fund (1.1):** Beim lokalen Testen des Bestätigungs-Links ist aufgefallen,
  dass Supabase Auth eine `redirect_to`-URL nur akzeptiert, wenn sie in der Zulassungsliste
  (`additional_redirect_urls` lokal / `uri_allow_list` remote) steht – sonst fällt Supabase
  still auf `site_url` zurück, OHNE Fehler, und unsere `/auth/callback`-Route würde nie
  aufgerufen. Lokal in `supabase/config.toml` bereits behoben (`http://localhost:3000/**`
  ergänzt). **Erledigt (2026-07-15):** `uri_allow_list` im echten Projekt wurde nach Rückfrage beim
  Projektinhaber per Management API gezielt (nur dieses eine Feld) auf
  `http://localhost:3000/**` gesetzt. Andere Auth-Einstellungen (E-Mail-Bestätigung aktiv,
  site_url) blieben unverändert und wurden danach verifiziert.
  **Für Vercel-Deployment (Schritt 4.4) merken:** die Produktions-Domain muss hier noch
  ergänzt werden, sonst funktioniert die E-Mail-Bestätigung dort nicht.
- **Für später merken (1.3):** Supabase begrenzt E-Mails (Bestätigung, Passwort-Reset) auf
  eine geringe Anzahl pro Stunde, solange kein eigener SMTP-Server hinterlegt ist (Standard-
  Limit, auch auf dem echten Projekt). Für den MVP okay, aber bei echtem Nutzerverkehr
  sollte vor Phase 4 ein eigener SMTP-Anbieter (z.B. Resend, Postmark) im Supabase Dashboard
  hinterlegt werden. Lokal in `supabase/config.toml` für einfacheres Testen bereits erhöht
  (nur lokal, betrifft NICHT das echte Projekt).
- **Wichtiger Fund (1.4):** Beim Testen des Profil-Speicherns lokal kam ein
  "permission denied for table profiles" (Code 42501) – KEIN RLS-Problem, sondern es
  fehlten schlicht die Datenbank-Rechte (GRANTs) für die Rollen `anon`/`authenticated`.
  Grund: Supabase Cloud vergibt diese GRANTs bisher automatisch bei neuen Tabellen
  (bestätigt: auf dem echten Projekt waren sie vorhanden), der lokale CLI-Stack tut das
  nicht. Supabase kündigt dieses automatische Verhalten zudem als veraltet an (siehe
  `auto_expose_new_tables` in `supabase/config.toml`, geplante Abschaltung 2026-10-30).
  Deshalb neue Migration `20260715100000_grants.sql` mit expliziten GRANTs für alle
  Tabellen + `ALTER DEFAULT PRIVILEGES` für künftige Tabellen ergänzt und auf beide
  Umgebungen angewendet (auf dem echten Projekt inhaltlich ein No-Op, da die Rechte dort
  schon bestanden). RLS bleibt die eigentliche Sicherheitsschranke, das ändert sich
  dadurch nicht.
- **Rechtliches (später einplanen):** Für eine österreichische Website ist ein Impressum
  gesetzlich verpflichtend (§5 ECG), dazu eine Datenschutzerklärung (DSGVO). Noch nicht
  in TASKS.md als eigener Punkt – sollte vor dem echten Launch (Phase 4) ergänzt werden.
- **npm audit:** `next audit` zeigt aktuell 5 bekannte Schwachstellen in Next.js 14.2.35 /
  transitiven Paketen (glob, postcss). Fix nur über Major-Upgrade auf Next.js 16 verfügbar
  (`npm audit fix --force`) – das ist ein größerer, möglicherweise breaking Schritt und
  wurde bewusst NICHT automatisch gemacht. Sollte bewusst als eigener Punkt geplant werden.
