import test from "node:test";
import assert from "node:assert/strict";
import { generateLuggageCode, normalizeLuggageCode } from "../utils/luggageCode.js";

test("luggage codes are unambiguous and survive scanner noise", () => {
  const codes = new Set(Array.from({ length: 500 }, generateLuggageCode));
  assert.equal(codes.size, 500);
  for (const code of codes) assert.match(code, /^SQK-[2-9A-HJ-NP-Z]{8}$/);
  assert.equal(normalizeLuggageCode("  sqk-ab23cd45\n"), "SQK-AB23CD45");
  assert.equal(normalizeLuggageCode(undefined), "");
});
