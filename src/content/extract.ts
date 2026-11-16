import type { PostData } from "../shared/types";

/**
 * DOM -> PostData. This is the only file that knows what Instagram's markup
 * looks like, and the one that will break when Instagram changes it.
 *
 * Rule: anchor on structure, link patterns and visible labels — never on
 * class names (they are obfuscated and rotate).
 *
 * NOTE: the selectors and label dictionaries below are a starting point and
 * have not yet been verified against the live feed. See README "First run".
 */

/** Feed posts are rendered as <article> elements. */
export const POST_SELECTOR = "article";

/** "Sponsored" label, per Instagram UI language. Extend as needed. */
const SPONSORED_LABELS = new Set(
  ["Sponsored", "Sponsorowane", "Реклама", "Gesponsert", "Sponsorisé", "Publicidad", "Patrocinado", "Sponsorizzato"].map(
    (s) => s.toLowerCase(),
  ),
);

/** "Suggested for you" label, per Instagram UI language. Extend as needed. */
const SUGGESTED_LABELS = new Set(
  ["Suggested for you", "Proponowane dla Ciebie", "Рекомендовано для вас", "Vorschläge für dich", "Suggestions pour vous"].map(
    (s) => s.toLowerCase(),
  ),
);

const HASHTAG_IN_TEXT = /#([\p{L}\p{N}_]+)/gu;

/** True if any leaf element's own text is exactly one of the labels. */
function hasLabel(root: Element, labels: Set<string>): boolean {
  for (const el of root.querySelectorAll("span, a, div")) {
    if (el.childElementCount > 0) continue;
    const text = el.textContent?.trim().toLowerCase();
    if (text && labels.has(text)) return true;
  }
  return false;
}

function extractHashtags(root: Element, text: string): string[] {
  const tags = new Set<string>();
  for (const link of root.querySelectorAll<HTMLAnchorElement>('a[href*="/explore/tags/"]')) {
    const match = link.getAttribute("href")?.match(/\/explore\/tags\/([^/?#]+)/);
    if (match?.[1]) tags.add(decodeURIComponent(match[1]).toLowerCase());
  }
  for (const match of text.matchAll(HASHTAG_IN_TEXT)) {
    if (match[1]) tags.add(match[1].toLowerCase());
  }
  return [...tags];
}

function extractPermalink(root: Element): string | null {
  const link = root.querySelector<HTMLAnchorElement>('a[href*="/p/"], a[href*="/reel/"]');
  return link?.getAttribute("href")?.split("?")[0] ?? null;
}

function extractAuthor(root: Element): string | null {
  // First profile-looking link in the post header: "/username/".
  for (const link of root.querySelectorAll<HTMLAnchorElement>("header a[href], a[href]")) {
    const match = link.getAttribute("href")?.match(/^\/([A-Za-z0-9._]+)\/$/);
    if (match?.[1] && match[1] !== "explore") return match[1];
  }
  return null;
}

export function extractPost(el: Element): PostData {
  const text = el.textContent ?? "";
  const altTexts = [...el.querySelectorAll<HTMLImageElement>("img[alt]")]
    .map((img) => img.alt.trim())
    .filter(Boolean);

  return {
    id: extractPermalink(el),
    author: extractAuthor(el),
    text,
    hashtags: extractHashtags(el, text),
    altTexts,
    isSponsored: hasLabel(el, SPONSORED_LABELS),
    isSuggested: hasLabel(el, SUGGESTED_LABELS),
  };
}
