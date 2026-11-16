import type { PostData, Topic } from "../shared/types";

/**
 * Decides which of the user's topics a post belongs to.
 * Async on purpose: an on-device model (Chrome Prompt API) or a remote LLM
 * can replace the keyword classifier without touching the rest of the pipeline.
 */
export interface Classifier {
  classify(post: PostData, topics: Topic[]): Promise<string[]>;
}

const WORD_CHAR = "[\\p{L}\\p{N}_]";

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Whole-word, case-insensitive, Unicode-aware (works for Cyrillic, Polish diacritics…). */
export function containsKeyword(haystack: string, keyword: string): boolean {
  const kw = keyword.trim();
  if (!kw) return false;
  const pattern = new RegExp(`(?<!${WORD_CHAR})${escapeRegExp(kw)}(?!${WORD_CHAR})`, "iu");
  return pattern.test(haystack);
}

export function matchesTopic(post: PostData, topic: Topic): boolean {
  const haystack = [post.text, ...post.altTexts].join("\n");
  return topic.keywords.some((raw) => {
    const keyword = raw.trim().toLowerCase();
    if (keyword.startsWith("#")) return post.hashtags.includes(keyword.slice(1));
    return containsKeyword(haystack, keyword);
  });
}

export class KeywordClassifier implements Classifier {
  async classify(post: PostData, topics: Topic[]): Promise<string[]> {
    return topics.filter((t) => t.enabled && matchesTopic(post, t)).map((t) => t.id);
  }
}
