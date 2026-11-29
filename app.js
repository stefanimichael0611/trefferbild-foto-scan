// Trefferbild Foto-Scan – OCR-Test außerhalb der Claude-Artifact-Sandbox.
// Liest aus einem Foto (z.B. DISAG-Screenshot) nur die Seriensumme aus (z.B. "99" oder "102,5").
// Der Nutzer zieht vor der Texterkennung einen Rahmen über den Zahlenbereich, damit nur
// dieser (vergrößerte) Ausschnitt an Tesseract geht – das Trefferbild selbst bleibt dabei
// unangetastet im vollen Foto, es wird nur für die reine Zahlenerkennung ignoriert.
// Bewusst einfach gehalten: kein Build-Tool, kein Framework, läuft direkt als statische Seite
// (z.B. via Cloudflare Pages / Workers Static Assets).

function parseKommaZahl(s) {
  if (typeof s !== "string") return NaN;
  return parseFloat(s.replace(",", "."));
}

function setStatus(text, kind) {
  const el = document.getElementById("status");
  el.textContent = text;
  el.className = kind || "";
}

// ---------------------------------------------------------------------------
// Crop-Editor: ein ziehbarer/skalierbarer Rahmen über dem Foto.
// ---------------------------------------------------------------------------
const crop = {
  wrap: null,
  img: null,
  box: null,
  handle: null,
  // Position/Größe des Rahmens in Prozent der Bildfläche (0–1), damit es bei
  // jeder Anzeigegröße (Handy/Desktop) gleich funktioniert.
  rect: { x: 0.55, y: 0.5, w: 0.4, h: 0.3 },
  dragMode: null, // "move" | "resize" | null
  dragStart: null,
  currentFile: null,
};

function initCropUI() {
  crop.wrap = document.getElementById("cropWrap");
  crop.img = document.getElementById("cropImg");
  crop.box = document.getElementById("cropBox");
  crop.handle = document.getElementById("cropHandle");

  applyCropRectToDom();

  crop.box.addEventListener("pointerdown", (e) => {
    if (e.target === crop.handle) return; // Handle hat eigenen Listener
    e.preventDefault();
    crop.dragMode = "move";
    crop.dragStart = { x: e.clientX, y: e.clientY, rect: { ...crop.rect } };
    crop.box.setPointerCapture(e.pointerId);
  });

  crop.handle.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    e.stopPropagation();
    crop.dragMode = "resize";
    crop.dragStart = { x: e.clientX, y: e.clientY, rect: { ...crop.rect } };
    crop.handle.setPointerCapture(e.pointerId);
  });

  crop.wrap.addEventListener("pointermove", (e) => {
    if (!crop.dragMode) return;
    const wrapRect = crop.wrap.getBoundingClientRect();
    const dxPct = (e.clientX - crop.dragStart.x) / wrapRect.width;
    const dyPct = (e.clientY - crop.dragStart.y) / wrapRect.height;

    if (crop.dragMode === "move") {
      let x = crop.dragStart.rect.x + dxPct;
      let y = crop.dragStart.rect.y + dyPct;
      x = Math.max(0, Math.min(1 - crop.rect.w, x));
      y = Math.max(0, Math.min(1 - crop.rect.h, y));
      crop.rect.x = x;
      crop.rect.y = y;
    } else if (crop.dragMode === "resize") {
      let w = crop.dragStart.rect.w + dxPct;
      let h = crop.dragStart.rect.h + dyPct;
      w = Math.max(0.08, Math.min(1 - crop.rect.x, w));
      h = Math.max(0.05, Math.min(1 - crop.rect.y, h));
      crop.rect.w = w;
      crop.rect.h = h;
    }
    applyCropRectToDom();
  });

  const endDrag = () => { crop.dragMode = null; };
  crop.wrap.addEventListener("pointerup", endDrag);
  crop.wrap.addEventListener("pointercancel", endDrag);
}

function applyCropRectToDom() {
  const r = crop.rect;
  crop.box.style.left = (r.x * 100) + "%";
  crop.box.style.top = (r.y * 100) + "%";
  crop.box.style.width = (r.w * 100) + "%";
  crop.box.style.height = (r.h * 100) + "%";
}

function openCropEditor(file) {
  crop.currentFile = file;
  const url = URL.createObjectURL(file);
  crop.img.onload = () => {
    // Beim ersten Öffnen: Rahmen sinnvoll über die rechte Bildhälfte legen
    // (bei DISAG-Screenshots stehen die Zahlen meist rechts), Nutzer kann frei anpassen.
    crop.rect = { x: 0.55, y: 0.35, w: 0.42, h: 0.3 };
    applyCropRectToDom();
  };
  crop.img.src = url;

  crop.wrap.style.display = "block";
  document.getElementById("cropHint").style.display = "block";
  document.getElementById("cropActions").style.display = "flex";
  document.getElementById("preview").style.display = "none";
  document.getElementById("resultBox").style.display = "none";
  setStatus("Rahmen über die Zahl ziehen, dann bestätigen.");
}

function closeCropEditor() {
  crop.wrap.style.display = "none";
  document.getElementById("cropHint").style.display = "none";
  document.getElementById("cropActions").style.display = "none";
}

// Schneidet den gewählten Bereich aus dem Originalbild aus (in voller Auflösung,
// nicht der ggf. verkleinerten Anzeigegröße) und vergrößert ihn zusätzlich für
// eine bessere Texterkennung.
function cropToCanvas(imgEl, rect) {
  const naturalW = imgEl.naturalWidth;
  const naturalH = imgEl.naturalHeight;

  const sx = rect.x * naturalW;
  const sy = rect.y * naturalH;
  const sw = rect.w * naturalW;
  const sh = rect.h * naturalH;

  // Für Tesseract hilft ein größeres Bild oft mehr als das Original – Zielbreite ~1200px.
  const scale = Math.max(1, 1200 / sw);
  const outW = Math.round(sw * scale);
  const outH = Math.round(sh * scale);

  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(imgEl, sx, sy, sw, sh, 0, 0, outW, outH);
  return canvas;
}

// ---------------------------------------------------------------------------
// OCR
// ---------------------------------------------------------------------------
async function scanAusschnitt(canvas) {
  const previewEl = document.getElementById("preview");
  const resultBox = document.getElementById("resultBox");
  const resultValue = document.getElementById("resultValue");
  const manualValue = document.getElementById("manualValue");
  const rawText = document.getElementById("rawText");

  resultBox.style.display = "none";
  rawText.textContent = "";

  // Den zugeschnittenen Ausschnitt als Vorschau zeigen (nicht mehr das ganze Foto),
  // damit klar ist, was tatsächlich analysiert wurde.
  previewEl.src = canvas.toDataURL("image/png");
  previewEl.style.display = "block";

  if (!window.Tesseract) {
    setStatus("Texterkennung (Tesseract.js) konnte nicht geladen werden. Internetverbindung prüfen.", "err");
    return;
  }

  setStatus("Ausschnitt wird analysiert …");

  try {
    const { data } = await window.Tesseract.recognize(canvas, "deu", {
      logger: (m) => {
        if (m.status && typeof m.progress === "number") {
          setStatus(`${m.status} … ${Math.round(m.progress * 100)}%`);
        }
      },
    });

    const text = data.text || "";
    rawText.textContent = text.trim() || "(kein Text erkannt)";

    // Die Seriensumme steht bei DISAG-Screenshots immer am Ende (unterhalb der
    // Einzelschüsse), während die Teiler-Werte ("548.3 T") in den Zeilen darüber
    // stehen. Daher zeilenweise von UNTEN nach OBEN suchen und Zahlen überspringen,
    // die unmittelbar von einem "T" gefolgt werden (= Teiler, kein Summenwert).
    const zeilen = text.split("\n").map((z) => z.trim()).filter(Boolean);
    let vorschlag = null;

    for (let i = zeilen.length - 1; i >= 0 && !vorschlag; i--) {
      const zeile = zeilen[i];
      // Zahlen in dieser Zeile einsammeln, jeweils mit Blick auf das Folgezeichen
      const regex = /\d{1,4}[.,]\d/g;
      let match;
      while ((match = regex.exec(zeile)) !== null) {
        const nachZahl = zeile.slice(match.index + match[0].length, match.index + match[0].length + 3);
        const istTeiler = /^\s*T\b/.test(nachZahl);
        if (istTeiler) continue;
        const kandidat = match[0].replace(".", ",");
        const n = parseKommaZahl(kandidat);
        if (!isNaN(n) && n >= 0 && n <= 1090) {
          vorschlag = kandidat;
          break;
        }
      }
    }

    if (!vorschlag) {
      setStatus("Keine plausible Zahl erkannt. Bitte Wert unten manuell eintragen.", "err");
      resultValue.textContent = "–";
      manualValue.value = "";
    } else {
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

// ---------------------------------------------------------------------------
// Event-Verdrahtung
// ---------------------------------------------------------------------------
document.addEventListener("DOMContentLoaded", initCropUI);

document.getElementById("scanBtn").addEventListener("click", () => {
  document.getElementById("fileInput").click();
});

document.getElementById("fileInput").addEventListener("change", (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  openCropEditor(file);
  e.target.value = "";
});

document.getElementById("cropConfirmBtn").addEventListener("click", () => {
  const canvas = cropToCanvas(crop.img, crop.rect);
  closeCropEditor();
  scanAusschnitt(canvas);
});

document.getElementById("cropCancelBtn").addEventListener("click", () => {
  closeCropEditor();
  setStatus("Abgebrochen.");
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
