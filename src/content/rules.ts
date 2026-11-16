import type { PostData, Settings, Verdict } from "../shared/types";

/**
 * Pure rule engine: post data + settings + matched topic ids -> verdict.
 * No DOM, no chrome.* — unit-testable.
 */
export function evaluate(post: PostData, settings: Settings, matchedTopicIds: string[]): Verdict {
  const reasons: string[] = [];
  if (!settings.enabled) return { filtered: false, reasons };

  if (settings.hideSponsored && post.isSponsored) reasons.push("Sponsored");
  if (settings.hideSuggested && post.isSuggested) reasons.push("Suggested");

  const blocked = new Set(settings.blockedHashtags.map((t) => t.toLowerCase()));
  for (const tag of post.hashtags) {
    if (blocked.has(tag)) reasons.push(`#${tag}`);
  }

  for (const topic of settings.topics) {
    if (topic.enabled && matchedTopicIds.includes(topic.id)) reasons.push(`Topic: ${topic.name}`);
  }

  return { filtered: reasons.length > 0, reasons: [...new Set(reasons)] };
}
