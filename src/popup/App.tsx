import { useEffect, useState } from "react";
import { DEFAULT_SETTINGS, loadSettings, parseHashtagList, parseKeywordList, saveSettings } from "../shared/settings";
import type { Settings, Topic } from "../shared/types";

function Toggle(props: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="row">
      <span>{props.label}</span>
      <input type="checkbox" checked={props.checked} onChange={(e) => props.onChange(e.target.checked)} />
    </label>
  );
}

function TopicEditor(props: { topic: Topic; onChange: (topic: Topic) => void; onRemove: () => void }) {
  const { topic } = props;
  // Keep raw text locally so typing a comma or newline isn't eaten by parsing.
  const [keywords, setKeywords] = useState(topic.keywords.join("\n"));

  return (
    <div className="topic">
      <div className="topic-head">
        <input type="checkbox" checked={topic.enabled} onChange={(e) => props.onChange({ ...topic, enabled: e.target.checked })} />
        <input
          type="text"
          value={topic.name}
          placeholder="Topic name"
          onChange={(e) => props.onChange({ ...topic, name: e.target.value })}
        />
        <button type="button" className="ghost" onClick={props.onRemove} aria-label={`Remove ${topic.name || "topic"}`}>
          ×
        </button>
      </div>
      <textarea
        rows={3}
        value={keywords}
        placeholder={"One keyword, phrase or #hashtag per line"}
        onChange={(e) => {
          setKeywords(e.target.value);
          props.onChange({ ...topic, keywords: parseKeywordList(e.target.value) });
        }}
      />
    </div>
  );
}

export function App() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [hashtags, setHashtags] = useState("");

  useEffect(() => {
    void loadSettings().then((loaded) => {
      setSettings(loaded);
      setHashtags(loaded.blockedHashtags.map((t) => `#${t}`).join(" "));
    });
  }, []);

  if (!settings) return null;

  const update = (patch: Partial<Settings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    void saveSettings(next);
  };

  const updateTopic = (id: string, topic: Topic) =>
    update({ topics: settings.topics.map((t) => (t.id === id ? topic : t)) });

  return (
    <main>
      <h1>Feed Filter</h1>

      <Toggle label="Filtering on" checked={settings.enabled} onChange={(enabled) => update({ enabled })} />
      <Toggle label="Sponsored posts" checked={settings.hideSponsored} onChange={(hideSponsored) => update({ hideSponsored })} />
      <Toggle label="Suggested posts" checked={settings.hideSuggested} onChange={(hideSuggested) => update({ hideSuggested })} />

      <label className="row">
        <span>When a post matches</span>
        <select value={settings.mode} onChange={(e) => update({ mode: e.target.value as Settings["mode"] })}>
          <option value="blur">Blur (can reveal)</option>
          <option value="hide">Hide</option>
        </select>
      </label>

      <h2>Blocked hashtags</h2>
      <textarea
        rows={2}
        value={hashtags}
        placeholder="#giveaway #ad"
        onChange={(e) => {
          setHashtags(e.target.value);
          update({ blockedHashtags: parseHashtagList(e.target.value) });
        }}
      />

      <h2>Topics</h2>
      {settings.topics.map((topic) => (
        <TopicEditor
          key={topic.id}
          topic={topic}
          onChange={(next) => updateTopic(topic.id, next)}
          onRemove={() => update({ topics: settings.topics.filter((t) => t.id !== topic.id) })}
        />
      ))}
      <button
        type="button"
        onClick={() =>
          update({ topics: [...settings.topics, { id: crypto.randomUUID(), name: "", keywords: [], enabled: true }] })
        }
      >
        Add topic
      </button>

      <button type="button" className="ghost reset" onClick={() => { setHashtags(""); update(DEFAULT_SETTINGS); }}>
        Reset to defaults
      </button>
    </main>
  );
}
