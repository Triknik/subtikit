import { parseSubtitles, serializeSubtitles, shiftCues } from "./subtitles.mjs";

const sample = `1
00:00:01,200 --> 00:00:03,400
Hola, mundo.

2
00:00:04,000 --> 00:00:06,250
Edita, convierte y descarga
tus subtítulos aquí.`;

const fileInput = document.querySelector("#file-input");
const fileName = document.querySelector("#file-name");
const sourceInput = document.querySelector("#source-input");
const sourceFormat = document.querySelector("#source-format");
const formatSelect = document.querySelector("#format-select");
const offsetInput = document.querySelector("#offset-input");
const cueCount = document.querySelector("#cue-count");
const preview = document.querySelector("#preview");
const status = document.querySelector("#status");
const copyButton = document.querySelector("#copy-button");
const downloadButton = document.querySelector("#download-button");

let output = "";
let cues = [];

function setStatus(message, isError = false) {
  status.textContent = message;
  status.classList.toggle("error", isError);
}

function formatTime(milliseconds, separator = ".") {
  const total = Math.max(0, Math.round(milliseconds));
  const hours = Math.floor(total / 3_600_000);
  const minutes = Math.floor((total % 3_600_000) / 60_000);
  const seconds = Math.floor((total % 60_000) / 1000);
  const remainder = total % 1000;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}${separator}${String(remainder).padStart(3, "0")}`;
}

function renderPreview(items) {
  preview.replaceChildren();
  const fragment = document.createDocumentFragment();

  for (const cue of items.slice(0, 30)) {
    const article = document.createElement("article");
    article.className = "cue";

    const time = document.createElement("div");
    time.className = "cue-time";
    time.textContent = `${formatTime(cue.start)} – ${formatTime(cue.end)}`;

    const text = document.createElement("p");
    text.className = "cue-text";
    text.textContent = cue.text;

    article.append(time, text);
    fragment.append(article);
  }

  if (items.length > 30) {
    const remainder = document.createElement("p");
    remainder.className = "empty-state";
    remainder.textContent = `Y ${items.length - 30} bloques más…`;
    fragment.append(remainder);
  }

  preview.append(fragment);
}

function update() {
  try {
    const parsed = parseSubtitles(sourceInput.value);
    const seconds = Number(offsetInput.value);
    if (!Number.isFinite(seconds)) {
      throw new Error("El ajuste de tiempo debe ser un número válido.");
    }

    cues = shiftCues(parsed, seconds * 1000);
    output = serializeSubtitles(cues, formatSelect.value);
    cueCount.textContent = `${cues.length} ${cues.length === 1 ? "bloque" : "bloques"}`;
    sourceFormat.textContent = /^\s*WEBVTT(?:\s|$)/.test(sourceInput.value.replace(/^\uFEFF/, "")) ? "VTT detectado" : "SRT detectado";
    renderPreview(cues);
    copyButton.disabled = false;
    downloadButton.disabled = false;
    setStatus(cues.length > 30 ? "Vista previa limitada a 30 bloques." : "Listo para copiar o descargar.");
  } catch (error) {
    cues = [];
    output = "";
    cueCount.textContent = "0 bloques";
    sourceFormat.textContent = "SRT / VTT";
    preview.replaceChildren();
    const message = document.createElement("p");
    message.className = "empty-state";
    message.textContent = "Corrige el texto para ver la vista previa.";
    preview.append(message);
    copyButton.disabled = true;
    downloadButton.disabled = true;
    setStatus(error instanceof Error ? error.message : "No se pudo procesar el archivo.", true);
  }
}

sourceInput.value = sample;
update();

sourceInput.addEventListener("input", update);
formatSelect.addEventListener("change", update);
offsetInput.addEventListener("input", update);

fileInput.addEventListener("change", async () => {
  const file = fileInput.files?.[0];
  if (!file) return;

  try {
    sourceInput.value = await file.text();
    fileName.textContent = file.name;
    formatSelect.value = /\.vtt$/i.test(file.name) ? "vtt" : "srt";
    update();
  } catch {
    setStatus("No se pudo leer el archivo seleccionado.", true);
  }
});

copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(output);
    setStatus("Subtítulos copiados al portapapeles.");
  } catch {
    setStatus("No se pudo acceder al portapapeles. Descarga el archivo en su lugar.", true);
  }
});

downloadButton.addEventListener("click", () => {
  const extension = formatSelect.value;
  const blob = new Blob([output], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `subtitulos-ajustados.${extension}`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  setStatus("Archivo descargado.");
});
