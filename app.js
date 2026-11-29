// Trefferbild Foto-Scan – OCR-Test außerhalb der Claude-Artifact-Sandbox.
// Liest aus einem Foto (z.B. DISAG-Screenshot) nur die Seriensumme aus (z.B. "99" oder "102,5").
// Bewusst einfach gehalten: kein Build-Tool, kein Framework, läuft direkt als statische Seite
// (z.B. via Cloudflare Pages).

function parseKommaZahl(s) {
  if (typeof s !== "string") return NaN;
  return parseFloat(s.replace(",", "."));
}

function setStatus(text, kind) {
  const el = document.getElementById("status");
  el.textContent = text;
  el.className = kind || "";
}

async function scanBild(file) {
  const previewEl = document.getElementById("preview");
  const resultBox = document.getElementById("resultBox");
  const resultValue = document.getElementById("resultValue");
  const manualValue = document.getElementById("manualValue");
  const rawText = document.getElementById("rawText");

  resultBox.style.display = "none";
  rawText.textContent = "";

  // Vorschau anzeigen
  const url = URL.createObjectURL(file);
  previewEl.src = url;
  previewEl.style.display = "block";

  if (!window.Tesseract) {
    setStatus("Texterkennung (Tesseract.js) konnte nicht geladen werden. Internetverbindung prüfen.", "err");
    return;
  }

  setStatus("Bild wird analysiert, das kann einen Moment dauern …");

  try {
    const { data } = await window.Tesseract.recognize(file, "deu", {
      logger: (m) => {
        if (m.status && typeof m.progress === "number") {
          setStatus(`${m.status} … ${Math.round(m.progress * 100)}%`);
        }
      },
    });

    const text = data.text || "";
    rawText.textContent = text.trim() || "(kein Text erkannt)";

    // Zahlen im Format "99,0" / "102.5" / "99" suchen, plausibel für Seriensummen (0–109 je Serie,
    // bis 1090 bei Gesamtsumme über 10x10 Schuss mit Zehntelwertung)
    const treffer = text.match(/\d{1,4}[.,]\d/g) || [];
    const plausibel = treffer
      .map((t) => t.replace(".", ","))
      .filter((t) => {
        const n = parseKommaZahl(t);
        return !isNaN(n) && n >= 0 && n <= 1090;
      });

    if (plausibel.length === 0) {
      setStatus("Keine plausible Zahl erkannt. Bitte Wert unten manuell eintragen.", "err");
      resultValue.textContent = "–";
      manualValue.value = "";
    } else {
      const vorschlag = plausibel[0];
      setStatus("Erkennung abgeschlossen. Bitte prüfen, ob der Wert stimmt.", "ok");
      resultValue.textContent = vorschlag;
      manualValue.value = vorschlag;
    }
    resultBox.style.display = "block";
  } catch (err) {
    console.error(err);
    setStatus("Texterkennung fehlgeschlagen: " + (err && err.message ? err.message : "unbekannter Fehler"), "err");
  }
}

document.getElementById("scanBtn").addEventListener("click", () => {
  document.getElementById("fileInput").click();
});

document.getElementById("confirmBtn").addEventListener("click", () => {
  const manualValue = document.getElementById("manualValue");
  const confirmedMsg = document.getElementById("confirmedMsg");
  const wert = manualValue.value.trim();
  const n = parseKommaZahl(wert);
  if (!wert || isNaN(n)) {
    setStatus("Bitte einen gültigen Wert eingeben (z.B. 99,0).", "err");
    return;
  }
  confirmedMsg.textContent = `Übernommen: ${wert}`;
  confirmedMsg.style.display = "block";
  setStatus("Wert übernommen.", "ok");
});

document.getElementById("cancelBtn").addEventListener("click", () => {
  document.getElementById("resultBox").style.display = "none";
  document.getElementById("preview").style.display = "none";
  document.getElementById("confirmedMsg").style.display = "none";
  setStatus("Abgebrochen.");
});

document.getElementById("fileInput").addEventListener("change", (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  scanBild(file);
  e.target.value = "";
});
