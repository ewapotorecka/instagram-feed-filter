/** A user-defined topic: a named bundle of keywords and/or #hashtags. */
export interface Topic {
  id: string;
  name: string;
  /** Plain words/phrases match post text; entries starting with # match hashtags. */
  keywords: string[];
  enabled: boolean;
}

export type FilterMode = "blur" | "hide";

export interface Settings {
  enabled: boolean;
  hideSponsored: boolean;
  hideSuggested: boolean;
  /** Stored without the leading #, lowercase. */
  blockedHashtags: string[];
  topics: Topic[];
  mode: FilterMode;
}

/** Everything the rule engine needs to know about a post — no DOM references. */
export interface PostData {
  /** Stable-ish identity (permalink path) used to avoid re-processing. */
  id: string | null;
  author: string | null;
  /** All visible text of the post (caption, header, comment preview). */
  text: string;
  /** Lowercase, without the leading #. */
  hashtags: string[];
  /** Instagram's auto-generated image descriptions. */
  altTexts: string[];
  isSponsored: boolean;
  isSuggested: boolean;
}

export interface Verdict {
  filtered: boolean;
  /** Human-readable reasons, shown on the blur banner. */
  reasons: string[];
}
