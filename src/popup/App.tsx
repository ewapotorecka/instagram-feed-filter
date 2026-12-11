import { useEffect, useState } from "react";
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from "../shared/settings";
import type { Settings } from "../shared/types";
import { HashtagsSection } from "./Hashtags";
import { TopicsSection } from "./Topics";

function Toggle(props: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="row">
      <span>{props.label}</span>
      <input type="checkbox" checked={props.checked} onChange={(e) => props.onChange(e.target.checked)} />
    </label>
  );
}

export function App() {
  const [settings, setSettings] = useState<Settings | null>(null);

  useEffect(() => {
    void loadSettings().then(setSettings);
  }, []);

  if (!settings) return null;

  const update = (patch: Partial<Settings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    void saveSettings(next);
  };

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

      <HashtagsSection tags={settings.blockedHashtags} onChange={(blockedHashtags) => update({ blockedHashtags })} />

      <TopicsSection topics={settings.topics} onChange={(topics) => update({ topics })} />

      <button type="button" className="ghost reset" onClick={() => update(DEFAULT_SETTINGS)}>
        Reset to defaults
      </button>
    </main>
  );
}
