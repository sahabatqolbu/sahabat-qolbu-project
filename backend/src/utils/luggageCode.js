import { randomInt } from "crypto";

// No 0/O/1/I so a code read aloud or typed by hand stays unambiguous.
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export const generateLuggageCode = () => {
  let suffix = "";
  for (let i = 0; i < 8; i += 1) suffix += ALPHABET[randomInt(ALPHABET.length)];
  return `SQK-${suffix}`;
};

// Handheld scanners and phone cameras may add whitespace or lowercase the value.
export const normalizeLuggageCode = (value) =>
  String(value ?? "").trim().toUpperCase();
