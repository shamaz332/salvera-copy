// NEXT_PUBLIC_SITE_URL must be set to the real production domain before launch —
// sitemap, robots.txt, canonical links, and Open Graph/Twitter URLs all depend on it.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.example.com";

const META_DESCRIPTION_LIMIT = 155;

/** First sentence if it fits, else a word-boundary truncation — for meta descriptions. */
export function toMetaDescription(text: string): string {
  const firstSentence = text.match(/^.*?[.!?](?=\s|$)/)?.[0];
  if (firstSentence && firstSentence.length <= META_DESCRIPTION_LIMIT) {
    return firstSentence;
  }
  if (text.length <= META_DESCRIPTION_LIMIT) return text;
  const cut = text.slice(0, META_DESCRIPTION_LIMIT);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}
