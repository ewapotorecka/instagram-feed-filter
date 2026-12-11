import { useState } from "react";
import { parseHashtagList } from "../shared/settings";

/** Blocked hashtags as removable pills, plus an input that adds on Enter, comma or space. */
export function HashtagsSection(props: { tags: string[]; onChange: (tags: string[]) => void }) {
  const { tags, onChange } = props;
  const [draft, setDraft] = useState("");

  const commit = () => {
    const added = parseHashtagList(draft);
    setDraft("");
    if (added.length === 0) return;
    onChange([...new Set([...tags, ...added])]);
  };

  return (
    <section>
      <h2>Blocked hashtags</h2>

      {tags.length > 0 && (
        <ul className="chips hashtag-chips">
          {tags.map((tag) => (
            <li key={tag} className="chip">
              #{tag}
              <button type="button" className="chip-remove" aria-label={`Remove #${tag}`} onClick={() => onChange(tags.filter((t) => t !== tag))}>
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="add-row">
        <input
          type="text"
          value={draft}
          placeholder={tags.length === 0 ? "#giveaway" : "Add hashtag"}
          aria-label="Add hashtag to block"
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === "," || e.key === " ") {
              e.preventDefault();
              commit();
            }
          }}
          onPaste={(e) => {
            // Pasting a list ("#a #b, c") adds them all at once.
            const pasted = e.clipboardData.getData("text");
            if (!/[\s,]/.test(pasted.trim())) return;
            e.preventDefault();
            const added = parseHashtagList(`${draft} ${pasted}`);
            setDraft("");
            onChange([...new Set([...tags, ...added])]);
          }}
        />
        <button type="button" onClick={commit} disabled={parseHashtagList(draft).length === 0}>
          Add
        </button>
      </div>
    </section>
  );
}
