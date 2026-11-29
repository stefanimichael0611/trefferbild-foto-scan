# Trefferbild Foto-Scan (Test)

Kleine, eigenständige Web-App zum Testen der Foto-OCR-Funktion außerhalb der
Claude-Artifact-Sandbox. Liest aus einem Foto (z.B. DISAG-Screenshot) nur die
**Seriensumme** aus (z.B. "99" oder "102,5") – keine Einzelschuss-Analyse.

## Hintergrund

In der Haupt-App "Gut Schuss – Trainingscoach" (Claude Artifact) hing die
gleiche Tesseract.js-OCR-Funktion dauerhaft bei "Bild wird analysiert …" fest,
vermutlich weil die Artifact-Sandbox (iframe) die internen Web-Worker-/WASM-
Mechanismen von Tesseract.js blockiert. Diese Seite ist der Test, ob es
außerhalb der Sandbox (als normale, über Cloudflare Pages gehostete Seite)
funktioniert.

## Dateien

- `index.html` – Seite mit Foto-Auswahl-Button und Ergebnisanzeige
- `app.js` – OCR-Logik (lädt Tesseract.js von einem CDN, extrahiert die
  plausibelste Zahl aus dem erkannten Text)

## Lokal testen

Einfach `index.html` in einem Browser öffnen, oder mit einem simplen
lokalen Server (z.B. `python3 -m http.server`) ausliefern.

## Deployment (Cloudflare Pages)

1. Dieses Repo mit Cloudflare Pages verbinden
2. Build-Einstellungen: kein Build-Schritt nötig (statische Dateien),
   Ausgabeverzeichnis: `/` (Projekt-Root)
3. Nach dem Deploy die Foto-Scan-Funktion auf einem echten Smartphone/Browser
   testen (nicht in einer Sandbox)

## Status

🧪 Experimentell – wird getestet, bevor eine Integration in die Haupt-App
("Gut Schuss – Trainingscoach") erneut versucht wird.

<!-- Trigger-Test für Cloudflare-Verbindung -->
