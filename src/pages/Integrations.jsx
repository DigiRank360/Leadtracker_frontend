import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, PlugZap, Webhook } from 'lucide-react';

const sources = [
  { name: 'Website forms', source: 'website', detail: 'Post contact form submissions from your website to this endpoint.' },
  { name: 'Google Ads', source: 'google-ads', detail: 'Forward leads from Google lead form assets or your automation tool.' },
];

export default function Integrations() {
  const [copied, setCopied] = useState('');
  const [error, setError] = useState('');
  const [meta, setMeta] = useState({ connected: false, pages: [] });
  const [metaBusy, setMetaBusy] = useState(true);
  const [metaMessage, setMetaMessage] = useState('');
  const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  const authHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('leadflow.auth.token') || ''}` });

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(window.location.search);
    if (params.has('meta')) {
      if (params.get('meta') === 'connected') setMetaMessage('Facebook Pages connected. Lead sync is ready.');
      else setMetaMessage(params.get('message') || 'Could not connect Meta.');
      window.history.replaceState({}, '', window.location.pathname);
    }
    fetch(`${apiBase}/meta/status`, { headers: authHeaders() })
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.message || 'Could not load Meta connection.');
        if (active) setMeta(data);
      })
      .catch((loadError) => { if (active) setError(loadError.message); })
      .finally(() => { if (active) setMetaBusy(false); });
    return () => { active = false; };
  }, [apiBase]);

  async function connectMeta() {
    setMetaBusy(true); setError(''); setMetaMessage('');
    try {
      const response = await fetch(`${apiBase}/meta/connect`, { headers: authHeaders() });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || 'Could not start Facebook connection.');
      window.location.assign(data.url);
    } catch (connectError) { setError(connectError.message); setMetaBusy(false); }
  }

  async function disconnectMeta() {
    setMetaBusy(true); setError('');
    try {
      const response = await fetch(`${apiBase}/meta/connection`, { method: 'DELETE', headers: authHeaders() });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || 'Could not disconnect Facebook.');
      setMeta(data); setMetaMessage('Facebook Pages disconnected.');
    } catch (disconnectError) { setError(disconnectError.message); }
    finally { setMetaBusy(false); }
  }

  async function copy(source) {
    const url = `${apiBase}/leads/webhook/${source}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(source);
      setError('');
      window.setTimeout(() => setCopied(''), 1800);
    } catch {
      setError('Clipboard access is unavailable. Select and copy the endpoint manually.');
    }
  }

  return <>
    <div className="title"><div><h1>Integrations</h1><p>Bring leads into LeadFlow from your existing channels.</p></div></div>
    {metaMessage && <p className="savedMessage" role="status">{metaMessage}</p>}
    <section className="integrationIntro card"><span className="integrationHero"><PlugZap size={22}/></span><div><h2>Webhook connections</h2><p>Connect an automation platform or form by sending a JSON POST request. Incoming leads are matched by phone number when possible.</p></div></section>
    {error && <p className="inlineError" role="alert">{error}</p>}
    <article className="card integrationCard">
      <div className="integrationHead"><span className="integrationIcon"><PlugZap size={19}/></span><span className="integrationStatus"><i/>{metaBusy ? 'Checking connection' : meta.connected ? 'Connected' : 'Not connected'}</span></div>
      <h2>Facebook &amp; Meta Lead Ads</h2>
      <p>Connect your Facebook account to sync your Pages, Meta leads and available WhatsApp Business numbers to this LeadFlow workspace.</p>
      {meta.connected && <div className="metaPageList"><strong>Connected Pages</strong>{meta.pages.map((page) => <div className="endpointRow" key={page.pageId}><span>{page.name}</span><small>{page.subscribed ? 'Lead sync active' : 'Lead webhook needs setup'}</small></div>)}</div>}
      {meta.connected && <div className="metaPageList"><strong>WhatsApp Business numbers</strong>{meta.whatsappAccounts?.length ? meta.whatsappAccounts.flatMap((account) => account.phoneNumbers.map((phone) => <div className="endpointRow" key={`${account.businessId}-${phone.phoneNumberId}`}><span>{phone.verifiedName || account.businessName}</span><small>{phone.displayPhoneNumber || phone.phoneNumberId}{account.subscribed ? ' · inbound sync active' : ' · webhook needs setup'}</small></div>)) : <small>No WhatsApp Business numbers were shared. Check that the Facebook account has WhatsApp Business access.</small>}</div>}
      <div className="formActions"><button className="primary" disabled={metaBusy} onClick={connectMeta}>{metaBusy ? 'Please wait…' : meta.connected ? 'Reconnect Facebook' : 'Connect Facebook'}</button>{meta.connected && <button className="secondary" disabled={metaBusy} onClick={disconnectMeta}>Disconnect</button>}</div>
      <small>Facebook authorization is per user. Page access tokens are stored encrypted by the API.</small>
    </article>
    <div className="integrationGrid">{sources.map((item) => {
      const endpoint = `${apiBase}/leads/webhook/${item.source}`;
      return <article className="card integrationCard" key={item.source}>
        <div className="integrationHead"><span className="integrationIcon"><Webhook size={19}/></span><span className="integrationStatus"><i/> Webhook ready</span></div>
        <h2>{item.name}</h2><p>{item.detail}</p>
        <label className="endpointLabel" htmlFor={`endpoint-${item.source}`}>Webhook endpoint</label>
        <div className="endpointRow"><input id={`endpoint-${item.source}`} readOnly value={endpoint} onFocus={(event) => event.target.select()}/><button className="secondary" onClick={() => copy(item.source)} aria-label={`Copy ${item.name} endpoint`}>{copied === item.source ? <Check size={16}/> : <Copy size={16}/>}{copied === item.source ? 'Copied' : 'Copy'}</button></div>
      </article>;
    })}</div>
    <section className="card integrationHelp"><div className="sectionHead"><div><h2>How to connect</h2><p>Use your source endpoint in a webhook action.</p></div><ExternalLink size={18}/></div>
      <ol><li>Copy the endpoint for the channel you want to connect.</li><li>In your form or automation tool, create an HTTP <code>POST</code> webhook and set the request body to JSON.</li><li>Send fields such as <code>name</code>, <code>phone</code>, <code>email</code>, and <code>campaign</code>.</li><li>Submit a test lead, then confirm it appears in <strong>Leads</strong>.</li></ol>
    </section>
  </>;
}
