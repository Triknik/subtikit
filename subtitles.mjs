const TIMESTAMP_PATTERN = /^(?:(\d+):)?(\d{2}):(\d{2})[,.](\d{3})/;

function parseTimestamp(value, cueNumber) {
  const match = value.trim().match(TIMESTAMP_PATTERN);
  if (!match) {
    throw new Error(`El tiempo del bloque ${cueNumber} no tiene un formato válido.`);
  }

  const hours = match[1] === undefined ? 0 : Number(match[1]);
  const minutes = Number(match[2]);
  const seconds = Number(match[3]);
  const milliseconds = Number(match[4]);

  if (minutes > 59 || seconds > 59) {
    throw new Error(`El tiempo del bloque ${cueNumber} no es válido.`);
  }

  return ((hours * 60 + minutes) * 60 + seconds) * 1000 + milliseconds;
}

export function parseSubtitles(input) {
  const normalized = input.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").trim();
  const blocks = normalized.split(/\n\s*\n/);
  const cues = [];

  for (const block of blocks) {
    const lines = block.split("\n");
    const firstLine = lines[0]?.trim() ?? "";

    if (/^(WEBVTT|NOTE(?:\s|$)|STYLE(?:\s|$)|REGION(?:\s|$))/.test(firstLine)) {
      continue;
    }

    const timingLineIndex = lines.findIndex((line) => line.includes("-->"));
    if (timingLineIndex === -1) {
      continue;
    }

    const cueNumber = cues.length + 1;
    const timing = lines[timingLineIndex].match(/^\s*(.*?)\s*-->\s*(.*?)\s*$/);
    if (!timing) {
      throw new Error(`No se pudo leer el tiempo del bloque ${cueNumber}.`);
    }

    const start = parseTimestamp(timing[1], cueNumber);
    const end = parseTimestamp(timing[2], cueNumber);
    const text = lines.slice(timingLineIndex + 1).join("\n").trim();

    if (end < start) {
      throw new Error(`El tiempo final del bloque ${cueNumber} es anterior al inicial.`);
    }
    if (text) {
      cues.push({ start, end, text });
    }
  }

  if (cues.length === 0) {
    throw new Error("No se encontraron bloques de subtítulos válidos.");
  }

  return cues;
}

export function shiftCues(cues, offsetMilliseconds) {
  if (!Number.isFinite(offsetMilliseconds)) {
    throw new Error("El ajuste de tiempo debe ser un número válido.");
  }

  return cues.map(({ start, end, text }) => {
    const shiftedStart = Math.max(0, start + offsetMilliseconds);
    const shiftedEnd = Math.max(shiftedStart, end + offsetMilliseconds);
    return { start: shiftedStart, end: shiftedEnd, text };
  });
}

function formatTimestamp(milliseconds, separator) {
  const total = Math.max(0, Math.round(milliseconds));
  const hours = Math.floor(total / 3_600_000);
  const minutes = Math.floor((total % 3_600_000) / 60_000);
  const seconds = Math.floor((total % 60_000) / 1000);
  const remainder = total % 1000;

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}${separator}${String(remainder).padStart(3, "0")}`;
}

export function serializeSubtitles(cues, format) {
  const separator = format === "vtt" ? "." : ",";
  const blocks = cues.map(({ start, end, text }, index) => {
    const timing = `${formatTimestamp(start, separator)} --> ${formatTimestamp(end, separator)}`;
    return format === "srt" ? `${index + 1}\n${timing}\n${text}` : `${timing}\n${text}`;
  });

  return `${format === "vtt" ? "WEBVTT\n\n" : ""}${blocks.join("\n\n")}\n`;
}
