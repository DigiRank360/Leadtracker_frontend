import { useState } from 'react';
import { Check, Save, Building2, SlidersHorizontal, BellRing } from 'lucide-react';

const defaults = { workspace: 'DigiRank360', owner: '', email: '', timezone: 'Asia/Kolkata', defaultStatus: 'New', dailySummary: true, followupReminder: true };

function loadSettings() {
  try { return { ...defaults, ...JSON.parse(localStorage.getItem('leadflow.settings') || '{}') }; }
  catch { return defaults; }
}

export default function Settings() {
  const [settings, setSettings] = useState(loadSettings);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const update = (key, value) => {
    setSettings((current) => ({ ...current, [key]: value }));
    setSaved(false);
  };
  function save(event) {
    event.preventDefault();
    try {
      localStorage.setItem('leadflow.settings', JSON.stringify(settings));
      window.dispatchEvent(new Event('leadflow:settings'));
      setSaved(true);
      setError('');
    } catch {
      setSaved(false);
      setError('Could not save your settings in this browser.');
    }
  }

  return <>
    <div className="title pageIntro"><div><span className="pageEyebrow">PREFERENCES</span><h1>Settings</h1><p>Make LeadFlow work the way your team does.</p></div><span className="settingsSavedPill"><i/>Changes save to this browser</span></div>
    {error && <p className="inlineError" role="alert">{error}</p>}
    <form className="settingsForm" onSubmit={save}>
      <section className="card settingsCard"><div className="settingsSectionTitle"><span className="settingsIcon mint"><Building2 size={17}/></span><div><h2>Workspace profile</h2><p>Update how your team and workspace are identified.</p></div></div>
        <div className="settingsFields">
          <label>Workspace name<input value={settings.workspace} onChange={(event) => update('workspace', event.target.value)} required/></label>
          <label>Workspace owner<input value={settings.owner} onChange={(event) => update('owner', event.target.value)} placeholder="Your name"/></label>
          <label>Contact email<input type="email" value={settings.email} onChange={(event) => update('email', event.target.value)} placeholder="team@example.com"/></label>
          <label>Timezone<select value={settings.timezone} onChange={(event) => update('timezone', event.target.value)}>{['Asia/Kolkata', 'America/Los_Angeles', 'America/New_York', 'Europe/London', 'UTC'].map((zone) => <option key={zone}>{zone}</option>)}</select></label>
        </div>
      </section>
      <section className="card settingsCard"><div className="settingsSectionTitle"><span className="settingsIcon blue"><SlidersHorizontal size={17}/></span><div><h2>Lead preferences</h2><p>Choose sensible defaults for newly created leads.</p></div></div>
        <div className="settingsFields single"><label>Default lead status<select value={settings.defaultStatus} onChange={(event) => update('defaultStatus', event.target.value)}>{['New', 'Contacted', 'Hot', 'Follow-up', 'Qualified'].map((status) => <option key={status}>{status}</option>)}</select></label></div>
      </section>
      <section className="card settingsCard"><div className="settingsSectionTitle"><span className="settingsIcon violet"><BellRing size={17}/></span><div><h2>Notifications</h2><p>Choose which reminders you want to receive.</p></div></div>
        <label className="toggleRow"><span><strong>Daily lead summary</strong><small>Get a summary of new and converted leads.</small></span><input type="checkbox" checked={settings.dailySummary} onChange={(event) => update('dailySummary', event.target.checked)}/></label>
        <label className="toggleRow"><span><strong>Follow-up reminders</strong><small>Get notified when a scheduled follow-up is due.</small></span><input type="checkbox" checked={settings.followupReminder} onChange={(event) => update('followupReminder', event.target.checked)}/></label>
      </section>
      <div className="settingsFooter">{saved && <span className="savedMessage"><Check size={16}/> Settings saved</span>}<button className="primary"><Save size={16}/> Save settings</button></div>
    </form>
  </>;
}
