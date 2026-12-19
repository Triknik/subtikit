import test from "node:test";
import assert from "node:assert/strict";
import { parseSubtitles, serializeSubtitles, shiftCues } from "./subtitles.mjs";

test("parses SRT blocks and preserves multiline text", () => {
  const cues = parseSubtitles("\uFEFF1\r\n00:00:01,250 --> 00:00:03,000\r\nPrimera línea\r\nsegunda línea");
  assert.deepEqual(cues, [{ start: 1250, end: 3000, text: "Primera línea\nsegunda línea" }]);
});

test("parses WebVTT timestamps and skips the header", () => {
  const cues = parseSubtitles("WEBVTT\n\ncue-1\n00:01.000 --> 00:02.500 align:start\nHola");
  assert.deepEqual(cues, [{ start: 1000, end: 2500, text: "Hola" }]);
});

test("converts to valid WebVTT and SRT output", () => {
  const cues = [{ start: 500, end: 1500, text: "Hola" }];
  assert.equal(serializeSubtitles(cues, "vtt"), "WEBVTT\n\n00:00:00.500 --> 00:00:01.500\nHola\n");
  assert.equal(serializeSubtitles(cues, "srt"), "1\n00:00:00,500 --> 00:00:01,500\nHola\n");
});

test("applies offsets without allowing negative timestamps", () => {
  const cues = [{ start: 500, end: 1500, text: "Hola" }];
  assert.deepEqual(shiftCues(cues, -1000), [{ start: 0, end: 500, text: "Hola" }]);
  assert.deepEqual(shiftCues(cues, 250), [{ start: 750, end: 1750, text: "Hola" }]);
});

test("reports invalid cue timing", () => {
  assert.throws(() => parseSubtitles("1\n00:00:04,000 --> 00:00:01,000\nError"), /anterior al inicial/);
});
