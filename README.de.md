[🇩🇪 Deutsch](README.de.md) | [🇬🇧 English](README.md)

# CogniCore Personal Assistant

CogniCore ist ein moderner, allumfassender persönlicher Assistent, der als echte Erweiterung deines Verstandes konzipiert wurde. Er erfasst Gedanken, strukturiert Wissen, plant Arbeit und erstellt/versteht Medien. Entwickelt mit React und angetrieben von der Google Gemini API, bietet er eine nahtlose, intelligente und reaktionsschnelle Benutzererfahrung.

## Funktionen

- **Konversations-Interface:** Eine leistungsstarke Chat-Oberfläche zur Interaktion mit dem Assistenten für verschiedenste Aufgaben.
- **Denkmodi:** Wechsle zwischen dem `Standard`-Modus für schnelle Aufgaben (Gemini Flash) und dem `Deep`-Modus für komplexe Anfragen, die tieferes logisches Denken erfordern (Gemini Pro mit maximalem Denk-Budget).
- **Media Studio:**
  - **Bildgenerierung:** Erstelle hochwertige Bilder aus Text-Prompts mit verschiedenen Seitenverhältnissen (Imagen 4).
  - **Bildbearbeitung:** Lade ein Bild hoch und beschreibe Änderungen in natürlicher Sprache.
  - **Videogenerierung:** Generiere kurze Videos aus Text-Prompts oder einem Startbild, mit anpassbarem Seitenverhältnis.
- **Fundierte Antworten (Grounding):**
  - **Websuche:** Erhalte aktuelle und genaue Informationen aus dem Web, fundiert durch Google-Suchergebnisse inklusive Quellenangaben.
  - **Karten & Orte:** Finde Informationen zu Orten, erhalte Wegbeschreibungen und plane Routen, fundiert durch Google Maps.
- **Robustes & Responsives UI:** Eine saubere, moderne Benutzeroberfläche mit Tailwind CSS, die auf allen Bildschirmgrößen (Mobile bis Desktop) hervorragend funktioniert.
- **Fehlerbehandlung:** Klare und benutzerfreundliche Fehlermeldungen, die den Nutzer leiten, wenn etwas schiefgeht.


## Datenartefakte & Versionierung

- `migrated_prompt_history/*.json` wird **nicht** für den Laufzeitbetrieb der App benötigt.
- Diese Dateien sind Migrations-/Debug-Archive aus Entwicklungssitzungen.
- Sie werden über `.gitignore` (`migrated_prompt_history/`) ignoriert, damit keine lokalen History-Artefakte versioniert werden.

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite
- **Styling:** Tailwind CSS
- **KI:** Google Gemini API (`gemini-2.5-pro`, `gemini-2.5-flash`, `imagen-4.0-generate-001`, `veo-3.1-fast-generate-preview`, etc.)

## Erste Schritte

### "One-Click" Setup (Windows)

Die einfachste Methode, um CogniCore lokal auszuführen, ist die Nutzung der bereitgestellten Batch-Dateien (Docker Desktop wird benötigt):

1.  **Voraussetzung:** Installiere und starte [Docker Desktop](https://www.docker.com/products/docker-desktop/).
2.  **Starten:** Führe die Datei `start.bat` per Doppelklick aus.
    *   Beim ersten Start wirst du nach deinem **Gemini API Key** gefragt.
    *   Die Anwendung wird automatisch installiert, gestartet und im Standardbrowser auf dem ersten freien Port ab `3000` geöffnet.
3.  **Beenden:** Führe `stop.bat` aus, um die Anwendung im Hintergrund zu stoppen.
4.  **Zurücksetzen:** Führe `reset.bat` aus, um die Container vollständig zu löschen (z.B. für eine saubere Neuinstallation).

### Manuelle Installation (Node.js)

Falls du Docker nicht nutzen möchtest, kannst du das Projekt auch manuell starten:

1.  **Abhängigkeiten:** Führe `npm install` aus.
2.  **API Key:** Erstelle eine `.env` Datei im Hauptverzeichnis und füge deinen Key hinzu: `API_KEY=dein_api_key_hier`
3.  **Starten:** Führe `npm run dev` aus. Der Dev-Server nimmt den ersten freien Port ab `3000` und gibt die exakte URL im Terminal aus.

---
*Dieses Projekt wurde basierend auf einer detaillierten funktionalen Spezifikation für einen umfassenden persönlichen Assistenten erstellt.*

## Dateinamen-Validierung (Windows-kompatible Pfade)

Damit keine Windows-inkompatiblen Pfade in `main` landen, enthält das Repository ein Validierungsskript:

- Manuell ausführen: `npm run validate:filenames`
- CI: läuft früh in `.github/workflows/ci.yml`, bevor Abhängigkeiten installiert und Build-Schritte ausgeführt werden.

### Optionaler lokaler Pre-Commit-Hook

Um ungültige Pfade schon vor dem Push zu stoppen:

1. `npm run setup:precommit` ausführen
2. Normal committen (der Hook führt `npm run validate:filenames` aus)
