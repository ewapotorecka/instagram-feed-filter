import { describe, expect, it } from "vitest";
import { containsKeyword, KeywordClassifier, matchesTopic } from "../src/content/classify";
import { evaluate } from "../src/content/rules";
import { DEFAULT_SETTINGS, parseHashtagList, parseKeywordList } from "../src/shared/settings";
import type { PostData, Settings, Topic } from "../src/shared/types";

const post = (overrides: Partial<PostData> = {}): PostData => ({
  id: "/p/abc/",
  author: "someone",
  text: "",
  hashtags: [],
  altTexts: [],
  isSponsored: false,
  isSuggested: false,
  ...overrides,
});

const settings = (overrides: Partial<Settings> = {}): Settings => ({ ...DEFAULT_SETTINGS, ...overrides });

const crypto: Topic = { id: "t1", name: "Crypto", keywords: ["bitcoin", "#nft", "passive income"], enabled: true };

describe("containsKeyword", () => {
  it("matches whole words only", () => {
    expect(containsKeyword("I love bitcoin!", "bitcoin")).toBe(true);
    expect(containsKeyword("bitcoiners unite", "bitcoin")).toBe(false);
  });

  it("is case-insensitive and handles phrases", () => {
    expect(containsKeyword("Earn PASSIVE income today", "passive income")).toBe(true);
  });

  it("handles non-Latin scripts and diacritics", () => {
    expect(containsKeyword("Купуй крипту зараз", "крипту")).toBe(true);
    expect(containsKeyword("Zażółć gęślą jaźń", "gęślą")).toBe(true);
    expect(containsKeyword("криптувати", "крипту")).toBe(false);
  });

  it("escapes regex characters", () => {
    expect(containsKeyword("price: $5.00 (sale)", "$5.00")).toBe(true);
  });
});

describe("matchesTopic", () => {
  it("matches text, alt text and #hashtag keywords", () => {
    expect(matchesTopic(post({ text: "bitcoin to the moon" }), crypto)).toBe(true);
    expect(matchesTopic(post({ altTexts: ["Photo of a Bitcoin coin"] }), crypto)).toBe(true);
    expect(matchesTopic(post({ hashtags: ["nft"] }), crypto)).toBe(true);
    expect(matchesTopic(post({ text: "a cat" }), crypto)).toBe(false);
  });

  it("does not treat a #keyword as a plain text match", () => {
    expect(matchesTopic(post({ text: "nft" }), crypto)).toBe(false);
  });
});

describe("KeywordClassifier", () => {
  it("skips disabled topics", async () => {
    const result = await new KeywordClassifier().classify(post({ text: "bitcoin" }), [{ ...crypto, enabled: false }]);
    expect(result).toEqual([]);
  });
});

describe("evaluate", () => {
  it("passes ordinary posts", () => {
    expect(evaluate(post(), settings(), [])).toEqual({ filtered: false, reasons: [] });
  });

  it("filters sponsored and suggested only when toggled", () => {
    const p = post({ isSponsored: true, isSuggested: true });
    expect(evaluate(p, settings({ hideSponsored: true, hideSuggested: false }), []).reasons).toEqual(["Sponsored"]);
    expect(evaluate(p, settings({ hideSponsored: false, hideSuggested: true }), []).reasons).toEqual(["Suggested"]);
  });

  it("filters blocked hashtags", () => {
    const verdict = evaluate(post({ hashtags: ["giveaway", "cats"] }), settings({ blockedHashtags: ["giveaway"] }), []);
    expect(verdict).toEqual({ filtered: true, reasons: ["#giveaway"] });
  });

  it("names matched topics", () => {
    const verdict = evaluate(post(), settings({ topics: [crypto] }), ["t1"]);
    expect(verdict.reasons).toEqual(["Topic: Crypto"]);
  });

  it("does nothing when disabled", () => {
    const verdict = evaluate(post({ isSponsored: true }), settings({ enabled: false }), []);
    expect(verdict.filtered).toBe(false);
  });
});

describe("parsers", () => {
  it("normalises hashtag input", () => {
    expect(parseHashtagList("#Foo, bar  #baz #foo")).toEqual(["foo", "bar", "baz"]);
  });

  it("keeps phrases in keyword input", () => {
    expect(parseKeywordList("Passive Income\n#NFT, bitcoin")).toEqual(["passive income", "#nft", "bitcoin"]);
  });
});
