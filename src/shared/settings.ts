import type { Settings } from "./types";

const KEY = "settings";

export const DEFAULT_SETTINGS: Settings = {
  enabled: true,
  hideSponsored: true,
  hideSuggested: false,
  blockedHashtags: [],
  topics: [],
  mode: "blur",
};

export async function loadSettings(): Promise<Settings> {
  const stored = await chrome.storage.sync.get(KEY);
  return { ...DEFAULT_SETTINGS, ...(stored[KEY] as Partial<Settings> | undefined) };
}

export async function saveSettings(settings: Settings): Promise<void> {
  await chrome.storage.sync.set({ [KEY]: settings });
}

export function onSettingsChanged(callback: (settings: Settings) => void): void {
  chrome.storage.onChanged.addListener((changes, area) => {
    const change = changes[KEY];
    if (area !== "sync" || !change) return;
    callback({ ...DEFAULT_SETTINGS, ...(change.newValue as Partial<Settings> | undefined) });
  });
}

/** "#Foo, bar  #baz" -> ["foo", "bar", "baz"] */
export function parseHashtagList(input: string): string[] {
  const tags = input
    .split(/[\s,]+/)
    .map((t) => t.replace(/^#+/, "").trim().toLowerCase())
    .filter(Boolean);
  return [...new Set(tags)];
}

/** One keyword or phrase per line or comma. */
export function parseKeywordList(input: string): string[] {
  const words = input
    .split(/[\n,]+/)
    .map((w) => w.trim().toLowerCase())
    .filter(Boolean);
  return [...new Set(words)];
}
