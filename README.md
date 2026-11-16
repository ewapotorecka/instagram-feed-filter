# Instagram Feed Filter

Chrome extension (Manifest V3, TypeScript) that blurs or hides posts in the Instagram **web** feed:

- **Sponsored** posts
- **Suggested** posts
- Posts with **blocked hashtags**
- Posts matching user-defined **topics** (named bundles of keywords and `#hashtags`)

Purely cosmetic: it only restyles what Instagram already rendered in your browser. No clicking, no scraping, no API calls, no data leaves the page.

## Run it

```bash
npm install
npm run build        # or: npm run dev (watch mode)
```

Then `chrome://extensions` → enable **Developer mode** → **Load unpacked** → pick `dist/`.
Settings live in the toolbar popup and sync via `chrome.storage.sync`.

```bash
npm test             # rule engine + classifier
npm run typecheck
```

## How it works

```
MutationObserver ──▶ extract.ts ──▶ classify.ts ──▶ rules.ts ──▶ render.ts
  (index.ts)         DOM → PostData   topics         verdict       blur / hide
```

| File | Job | Touches the DOM? |
| --- | --- | --- |
| `src/content/index.ts` | Watches the feed, debounces scans, skips unchanged posts | yes |
| `src/content/extract.ts` | Turns an `<article>` into `PostData` — **the only file that knows Instagram's markup** | yes |
| `src/content/classify.ts` | `Classifier` interface + keyword implementation | no |
| `src/content/rules.ts` | `PostData` + settings → verdict with reasons | no |
| `src/content/render.ts` | Blur banner with "Show", or collapse | yes |
| `src/shared/` | Types, settings storage, input parsers | no |
| `src/popup/` | React settings UI | — |

## First run — verify against the live feed

`extract.ts` was written from Instagram's known structure, **not yet checked against the live site**. On first load, confirm:

1. Feed posts are `<article>` elements (`POST_SELECTOR`).
2. The "Sponsored" label is a leaf text node matching `SPONSORED_LABELS` for your UI language — add your language if missing.
3. Same for `SUGGESTED_LABELS`.
4. Hashtags are links to `/explore/tags/<tag>/`.

## Known limits

- **Truncated captions** — hashtags hidden behind "more" aren't in the DOM, so they're missed. Fix: read full captions from the feed's network responses (main-world `fetch` patch).
- **Topic text is coarse** — matching runs on the whole post's text, including the comment preview.
- **Feed only** — the Reels tab, Stories and Explore grid are not handled.
- **Desktop web only** — nothing here affects the mobile app.

## Roadmap

- [ ] Verify selectors and labels on the live feed
- [ ] Full captions via network interception
- [ ] `PromptApiClassifier` — on-device topic classification (Chrome built-in AI) behind the existing `Classifier` interface
- [ ] Per-author allow/block lists
- [ ] Reels tab (auto-skip instead of blur)
- [ ] Icons, store listing
