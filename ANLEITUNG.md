# Esports Dynastie Bot – Einrichtung

Funktionen: **Statistik** (`/session`, Spielberichte, Session-Bilanz) · **Aufstellung + Kader** (+ Spielplan) · **Abstimmung / Events**.
Design: Esports-Dynastie-Logo, Lila/Silber, „by MustiBasha“ unten rechts.

## 1. Discord-Bot anlegen
1. https://discord.com/developers/applications → **New Application** → Name „Esports Dynastie“.
2. **General Information**: *Application ID* und *Public Key* kopieren.
3. **Bot**: *Reset Token* → Token kopieren. **Server Members Intent** und **Message Content Intent** einschalten.
4. **OAuth2 → URL Generator**: `bot` + `applications.commands`, Recht **Administrator** → Link öffnen → Bot auf den Server einladen.
5. Server-ID kopieren (Discord: Entwicklermodus an → Rechtsklick auf Server → „Server-ID kopieren“).

## 2. Netlify
1. Neues GitHub-Repo (z. B. `Esports-Dynastie`) → Inhalt dieser ZIP hochladen.
2. Netlify → **Add new site → Import from GitHub** → Repo wählen → Deploy.
3. **Site configuration → Environment variables**:
   | Variable | Wert |
   |---|---|
   | `DISCORD_TOKEN` | Bot-Token |
   | `DISCORD_PUBLIC_KEY` | Public Key |
   | `APPLICATION_ID` | Application ID |
   | `GUILD_ID` | Server-ID |
   | `NETLIFY_SITE_ID` | Site ID (Site configuration → General) |
   | `NETLIFY_BLOBS_TOKEN` | persönliches Netlify-Token (User settings → Applications) |
   | `CRON_SECRET` | beliebiges Passwort, z. B. `dynastie2026` |
   | `TEAM_ROLE` | Name der Spieler-Rolle, Standard: `Dynastie Spieler` |
4. Neu deployen und **veröffentlichen**.

## 3. Verbinden
1. Developer Portal → **General Information → Interactions Endpoint URL**:
   `https://DEINE-SEITE.netlify.app/.netlify/functions/interactions` → Speichern.
2. Befehle registrieren: `https://DEINE-SEITE.netlify.app/.netlify/functions/register` öffnen.

## 4. In Discord
- Rolle **Dynastie Spieler** anlegen (oder den Namen in `TEAM_ROLE` eintragen) – die wird bei Events/Aufstellung markiert.
- Bot-Rolle ganz nach oben ziehen.
- Panels posten: `/panel typ: Session` · `/panel typ: Aufstellung` · `/panel typ: Event & anonyme Umfrage`
- Kader: `/kader` · Statistik: im Session-Panel **Session starten** → Clubname eingeben.
