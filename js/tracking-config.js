// ============================================================
// ANALYTICS CONFIG — the one place in the code to add real
// tracking IDs for Google tag (GA4/Google Ads) and the Meta
// (Facebook/Instagram) pixel.
//
// Leave both as null until you have real IDs. While they are
// null, no tag is loaded and no network request is made — the
// site stays completely clean of analytics. Do not invent or
// guess an ID here.
// ============================================================
window.NWP_TRACKING = {
  googleTagId: null,   // e.g. "G-XXXXXXXXXX" or "AW-XXXXXXXXXX" — paste your real Google tag ID here
  metaPixelId: null    // e.g. "000000000000000" — paste your real Meta Pixel ID here
};
