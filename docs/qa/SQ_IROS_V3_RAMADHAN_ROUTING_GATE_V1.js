// SQ_IROS_V3_RAMADHAN_ROUTING_GATE_V1
// Isolated QA candidate only. Not wired into production, n8n, or the existing Family engine.
// Confirmed program must come from authoritative human-reviewed evidence; caller assertion alone is not approval.
// No network, identity fabrication, DB writes, dispatch, scoring, or quote authorization.
function routeProgramScope(input) {
  if (!input || typeof input !== "object") return {decision:"HOLD",reason:"INVALID_INPUT",send_permitted:false};
  const source = input.product_code;
  const q1 = typeof input.q1 === "string" ? input.q1.trim().toLowerCase() : "";
  const intent = input.confirmed_program;
  const late = "SQ_RAMADHAN_AKHIR_20270222", early = "SQ_RAMADHAN_AWAL_20270211";
  const family = "FAMILY20JAN27";
  const isRamadhan = code => code === early || code === late;
  const result = (decision,reason) => ({decision,reason,send_permitted:false});
  if (isRamadhan(intent) || isRamadhan(source) || /ramad[ha]*n|ramadhan|ramadan|romadhan|romadan/.test(q1)) {
    return result("HOLD","RAMADHAN_SCORING_APPROVAL_REQUIRED");
  }
  if (intent != null && intent !== family) return result("HOLD","UNVERIFIED_PROGRAM");
  if (source !== family) return result("HOLD","UNVERIFIED_SOURCE_PRODUCT");
  if (intent === family && /^(sangat_sesuai|sesuai,_perlu_konfirmasi_keluarga|sesuai_perlu_konfirmasi_keluarga)$/.test(q1)) return result("FAMILY_CORE_REVIEW_ONLY","FAMILY_SCOPE_CONFIRMED");
  return result("HOLD","PROGRAM_FIT_UNCONFIRMED");
}

const cases = [
  [
    null,
    "HOLD",
    "INVALID_INPUT"
  ],
  [
    {
      "product_code": "FAMILY20JAN27",
      "q1": "cari_paket_ramadhan"
    },
    "HOLD",
    "RAMADHAN_SCORING_APPROVAL_REQUIRED"
  ],
  [
    {
      "product_code": "FAMILY20JAN27",
      "q1": "cari_paket_ramadan"
    },
    "HOLD",
    "RAMADHAN_SCORING_APPROVAL_REQUIRED"
  ],
  [
    {
      "product_code": "FAMILY20JAN27",
      "q1": "sangat_sesuai",
      "confirmed_program": "SQ_RAMADHAN_AWAL_20270211"
    },
    "HOLD",
    "RAMADHAN_SCORING_APPROVAL_REQUIRED"
  ],
  [
    {
      "product_code": "SQ_RAMADHAN_AKHIR_20270222",
      "q1": "sangat_sesuai"
    },
    "HOLD",
    "RAMADHAN_SCORING_APPROVAL_REQUIRED"
  ],
  [
    {
      "product_code": "FAMILY20JAN27",
      "q1": "sangat_sesuai"
    },
    "HOLD",
    "PROGRAM_FIT_UNCONFIRMED"
  ],
  [
    {
      "product_code": "FAMILY20JAN27",
      "q1": "sangat_sesuai",
      "confirmed_program": "FAMILY20JAN27"
    },
    "FAMILY_CORE_REVIEW_ONLY",
    "FAMILY_SCOPE_CONFIRMED"
  ],
  [
    {
      "product_code": "FAMILY20JAN27",
      "q1": "sesuai,_perlu_konfirmasi_keluarga",
      "confirmed_program": "FAMILY20JAN27"
    },
    "FAMILY_CORE_REVIEW_ONLY",
    "FAMILY_SCOPE_CONFIRMED"
  ],
  [
    {
      "product_code": "FAMILY20JAN27",
      "q1": "cari_tanggal_lain",
      "confirmed_program": "FAMILY20JAN27"
    },
    "HOLD",
    "PROGRAM_FIT_UNCONFIRMED"
  ],
  [
    {
      "product_code": "UNKNOWN",
      "q1": "sangat_sesuai",
      "confirmed_program": "FAMILY20JAN27"
    },
    "HOLD",
    "UNVERIFIED_SOURCE_PRODUCT"
  ],
  [
    {
      "product_code": "FAMILY20JAN27",
      "confirmed_program": "UNKNOWN",
      "q1": "sangat_sesuai"
    },
    "HOLD",
    "UNVERIFIED_PROGRAM"
  ]
];
for (const [input, decision, reason] of cases) {
  const before = JSON.stringify(input);
  const output = routeProgramScope(input);
  if (output.decision !== decision || output.reason !== reason || output.send_permitted !== false || JSON.stringify(input) !== before) throw new Error("SQ routing guard fixture failed");
}
console.log("11 isolated routing guard fixtures passed");
