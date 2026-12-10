/* Quranix Mushaf metadata
 * Ayah-based markers shared by Madani and Indo-Pak page layouts.
 *
 * IMPORTANT:
 * - This file intentionally contains no guessed marker positions.
 * - Populate events only from a verified Quran metadata source.
 * - Each event points to the first ayah where the marker belongs.
 * - js/mushaf.js will map (surah, ayah) to the exact page and line
 *   using the selected Mushaf's fixed 15-line page map.
 *
 * Supported event types:
 *   juz, hizb, rub, manzil, ruku, sajda
 *
 * Event shape:
 * {
 *   type: "juz" | "hizb" | "rub" | "manzil" | "ruku" | "sajda",
 *   surah: Number,          // 1..114
 *   ayah: Number,           // 1-based ayah number
 *   number: Number|null,    // e.g. Juz 1, Hizb 1, Manzil 1; null if not numbered
 *   layouts: ["madina", "indopak"], // omit for both layouts
 *   glyph: String|null,     // optional display glyph override
 *   label: String|null      // optional accessible label
 * }
 *
 * Layout-specific differences must be represented with separate events
 * using the "layouts" field, not by changing the shared source data.
 */
(function (global) {
  "use strict";

  global.QX_MUSHAF_META = Object.freeze({
    version: 1,
    source: null,
    verified: false,
    notes: [
      "Marker positions have not yet been imported or verified.",
      "Do not render missing marker data as if it were complete."
    ],
    events: []
  });
})(window);
