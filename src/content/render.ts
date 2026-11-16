import type { FilterMode, Verdict } from "../shared/types";

const STATE_ATTR = "data-igf-state";
const BANNER_CLASS = "igf-banner";

/** Posts the user chose to reveal, by post id — survives feed re-renders. */
const revealed = new Set<string>();

function removeBanner(el: Element): void {
  el.querySelector(`:scope > .${BANNER_CLASS}`)?.remove();
}

export function clear(el: Element): void {
  el.removeAttribute(STATE_ATTR);
  removeBanner(el);
}

export function apply(el: Element, postId: string | null, verdict: Verdict, mode: FilterMode): void {
  if (!verdict.filtered || (postId && revealed.has(postId))) {
    clear(el);
    return;
  }

  if (mode === "hide") {
    removeBanner(el);
    el.setAttribute(STATE_ATTR, "hidden");
    return;
  }

  el.setAttribute(STATE_ATTR, "blurred");
  removeBanner(el);

  const banner = document.createElement("div");
  banner.className = BANNER_CLASS;

  const label = document.createElement("span");
  label.textContent = `Filtered — ${verdict.reasons.join(", ")}`;

  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "Show";
  button.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (postId) revealed.add(postId);
    clear(el);
  });

  banner.append(label, button);
  el.prepend(banner);
}
