const EN_STOPWORDS = new Set([
  'the', 'and', 'that', 'with', 'from', 'your', 'this', 'have', 'which', 'when',
  'into', 'they', 'their', 'because', 'while', 'these', 'those', 'between',
  'about', 'through', 'without', 'should', 'could', 'would', 'other', 'there',
  'where', 'after', 'before', 'causes', 'skin', 'ingredients', 'products',
]);

/**
 * Detect whether a non-English blog post body is still predominantly untranslated English.
 * Used at build time to prevent English duplicate content from entering sitemaps/hreflang/index.
 */
export function isUntranslatedBody(locale, rawBody) {
  if (!locale || locale.toLowerCase() === 'en') return false;
  if (!rawBody || typeof rawBody !== 'string') return false;

  const clean = rawBody
    .replace(/<[^>]+>/g, ' ')
    .replace(/https?:\/\/\S+/g, ' ');

  const words = clean.toLowerCase().match(/\b[a-z]{3,}\b/g);
  if (!words || words.length === 0) return false;

  let hits = 0;
  for (const w of words) {
    if (EN_STOPWORDS.has(w)) {
      hits += 1;
      if (hits >= 25) return true;
    }
  }
  return false;
}

// 3-Tier SEO & Generative AI Indexation Guard
// Tier 1: Full indexation (core Web & GenAI revenue/traction markets)
export const TIER1_LOCALES = new Set([
  'en',
  'de',
  'ja',
  'it',
  'da',
  'no',
  // Paused locales (moved to Tier 2/Tier 3 — comment back in to re-enable full indexation):
  // 'ar', 'pl', 'ru', 'bg', 'pt', 'cs', 'fi', 'hu', 'fr', 'es', 'sv',
  // 'ar-ma', 'ko', 'tr', 'lv', 'lt', 'nl', 'el', 'ro', 'nb'
]);

// Tier 2: Surgical winner-only retention (only proven ingredient & GenAI winner posts stay indexed)
export const TIER2_LOCALES = new Set([
  'ar', 'pl', 'ru', 'bg', 'pt', 'cs', 'fi', 'hu', 'fr', 'es', 'sv',
]);

// Proven ingredient & GenAI winner blog IDs across Tier 2 locales
export const TIER2_WINNER_BLOG_IDS = new Set([
  15, 16, 27, 29, 45, 47, 48, 49, 53, 55, 57, 58, 59, 62,
]);

// Specific Tier 2/Tier 3 URLs with existing GSC Web or GenAI clicks — always kept indexed
export const ALWAYS_INDEX_PATHS = new Set([
  '/el/blog/5-pos-na-diavazete-diatrofikes-etiketes-san-epangelmatias',
  '/el/blog/14-why-do-i-have-sensitive-teeth-and-canker-sores-sls-toothpaste-alcohol-mouthwash',
  '/el/blog/52-giati-to-proteiniko-seik-prokalei-akmi-kai-fouskoma',
  '/ro/blog/29-why-is-niacinamide-breaking-me-out-red-bumps-purging-reddit',
  '/tr/blog/43-goz-kapaklarim-neden-kirmizi-sis-ve-pulu-pul-dokuluyor',
  '/ko/blog/38-why-do-i-have-tiny-hard-skin-colored-bumps-on-cheeks-forehead-closed-comedones',
  '/ko/blog/39-why-do-stubborn-red-and-dark-marks-linger-for-months-after-a-pimple-heals',
  '/pl/blog/8-jak-skanowac-zywnosc-i-kosmetyki-w-poszukiwaniu-toksyn',
  '/cs/blog/52-proc-muj-proteinovy-napoj-zpusobuje-akne-a-nadymani',
  '/hu/blog/44-miert-van-tele-a-hatam-cisztas-pattanasokkal-hajbalzsamok',
  '/sv/blog/43-varfor-ar-mina-ogonlock-roda-svullna-och-flagnande',
]);

/**
 * Determine whether a non-blog locale hub page (home, blog index, grading, support) should be indexed.
 */
export function shouldIndexLocalePage(locale) {
  return TIER1_LOCALES.has((locale || 'en').toLowerCase());
}

/**
 * Determine whether a blog post should be indexed & included in sitemap/hreflang.
 * Non-indexed posts remain live with `noindex, follow` (never deleted).
 */
export function shouldIndexBlogPost(locale, blogId, pathname) {
  const loc = (locale || 'en').toLowerCase();
  const p = (pathname || '').replace(/\/$/, '').toLowerCase();
  if (TIER1_LOCALES.has(loc)) return true;
  if (ALWAYS_INDEX_PATHS.has(p)) return true;
  if (TIER2_LOCALES.has(loc) && TIER2_WINNER_BLOG_IDS.has(Number(blogId))) return true;
  return false;
}
