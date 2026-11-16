import { loadSettings, onSettingsChanged } from "../shared/settings";
import type { Settings } from "../shared/types";
import { KeywordClassifier, type Classifier } from "./classify";
import { extractPost, POST_SELECTOR } from "./extract";
import { apply, clear } from "./render";
import { evaluate } from "./rules";

const classifier: Classifier = new KeywordClassifier();

let settings: Settings;
let settingsVersion = 0;
let scanScheduled = false;

/** What we last evaluated for each element, so we only redo changed posts. */
const seen = new WeakMap<Element, string>();

async function processPost(el: Element): Promise<void> {
  const post = extractPost(el);
  // Posts hydrate in stages (caption and labels arrive after the shell), so
  // the signature includes text length, not just identity.
  const signature = `${settingsVersion}|${post.id}|${post.text.length}`;
  if (seen.get(el) === signature) return;
  seen.set(el, signature);

  if (!settings.enabled) {
    clear(el);
    return;
  }

  const matchedTopics = await classifier.classify(post, settings.topics);
  apply(el, post.id, evaluate(post, settings, matchedTopics), settings.mode);
}

function scan(): void {
  scanScheduled = false;
  for (const el of document.querySelectorAll(POST_SELECTOR)) {
    void processPost(el);
  }
}

function scheduleScan(): void {
  if (scanScheduled) return;
  scanScheduled = true;
  setTimeout(scan, 150);
}

async function main(): Promise<void> {
  settings = await loadSettings();

  onSettingsChanged((next) => {
    settings = next;
    settingsVersion += 1;
    scheduleScan();
  });

  // Instagram is a SPA with an infinite, virtualised feed: watch the whole
  // body and re-scan (debounced) whenever anything is added.
  new MutationObserver(scheduleScan).observe(document.body, { childList: true, subtree: true });
  scheduleScan();
}

void main();
