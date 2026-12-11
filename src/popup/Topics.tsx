import { useState, type FormEvent } from "react";
import { parseKeywordList } from "../shared/settings";
import type { Topic } from "../shared/types";

/** Read-only view of a saved topic. */
function TopicCard(props: { topic: Topic; onToggle: (enabled: boolean) => void; onEdit: () => void; onRemove: () => void }) {
  const { topic } = props;
  const name = topic.name || "Untitled";

  return (
    <li className={topic.enabled ? "topic-card" : "topic-card is-off"}>
      <div className="topic-head">
        <input
          type="checkbox"
          checked={topic.enabled}
          aria-label={`Filter topic ${name}`}
          onChange={(e) => props.onToggle(e.target.checked)}
        />
        <span className="topic-name">{name}</span>
        <button type="button" className="ghost" onClick={props.onEdit}>
          Edit
        </button>
        <button type="button" className="ghost" onClick={props.onRemove} aria-label={`Remove topic ${name}`}>
          ×
        </button>
      </div>
      {topic.keywords.length > 0 ? (
        <ul className="chips">
          {topic.keywords.map((keyword) => (
            <li key={keyword} className="chip">
              {keyword}
            </li>
          ))}
        </ul>
      ) : (
        <p className="hint">No keywords — this topic matches nothing.</p>
      )}
    </li>
  );
}

/** Draft form for a new or existing topic. Nothing is stored until Save. */
function TopicForm(props: { initial?: Topic; onSave: (topic: Topic) => void; onCancel: () => void }) {
  const { initial } = props;
  const [name, setName] = useState(initial?.name ?? "");
  const [keywordsText, setKeywordsText] = useState(initial?.keywords.join("\n") ?? "");

  const keywords = parseKeywordList(keywordsText);
  const valid = name.trim().length > 0 && keywords.length > 0;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!valid) return;
    props.onSave({
      id: initial?.id ?? crypto.randomUUID(),
      name: name.trim(),
      keywords,
      enabled: initial?.enabled ?? true,
    });
  };

  return (
    <form
      className="topic-form"
      onSubmit={submit}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault(); // keep Esc from closing the whole popup
          props.onCancel();
        }
      }}
    >
      <input type="text" value={name} placeholder="Topic name" aria-label="Topic name" autoFocus onChange={(e) => setName(e.target.value)} />
      <textarea
        rows={3}
        value={keywordsText}
        placeholder="One keyword, phrase or #hashtag per line"
        aria-label="Keywords"
        onChange={(e) => setKeywordsText(e.target.value)}
      />
      <div className="form-actions">
        <button type="submit" className="primary" disabled={!valid}>
          {initial ? "Save" : "Add topic"}
        </button>
        <button type="button" className="ghost" onClick={props.onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export function TopicsSection(props: { topics: Topic[]; onChange: (topics: Topic[]) => void }) {
  const { topics, onChange } = props;
  /** Topic id being edited, "new" for the add form, or null when everything is in view mode. */
  const [editing, setEditing] = useState<string | null>(null);

  const replace = (topic: Topic) => onChange(topics.map((t) => (t.id === topic.id ? topic : t)));

  return (
    <section>
      <h2>Topics</h2>

      {topics.length === 0 && editing !== "new" && <p className="hint">No topics yet.</p>}

      <ul className="topic-list">
        {topics.map((topic) =>
          editing === topic.id ? (
            <li key={topic.id}>
              <TopicForm
                initial={topic}
                onSave={(saved) => {
                  replace(saved);
                  setEditing(null);
                }}
                onCancel={() => setEditing(null)}
              />
            </li>
          ) : (
            <TopicCard
              key={topic.id}
              topic={topic}
              onToggle={(enabled) => replace({ ...topic, enabled })}
              onEdit={() => setEditing(topic.id)}
              onRemove={() => onChange(topics.filter((t) => t.id !== topic.id))}
            />
          ),
        )}
      </ul>

      {editing === "new" ? (
        <TopicForm
          onSave={(saved) => {
            onChange([...topics, saved]);
            setEditing(null);
          }}
          onCancel={() => setEditing(null)}
        />
      ) : (
        <button type="button" onClick={() => setEditing("new")}>
          + Add topic
        </button>
      )}
    </section>
  );
}
