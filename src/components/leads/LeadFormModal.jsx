import { useState } from 'react';
import { X } from 'lucide-react';

const defaultForm = {
  name: '', phone: '', email: '', source: 'Manual', campaign: '',
  status: 'New', assignedTo: '', nextFollowUp: '', notes: '',
};

function newLeadForm() {
  try {
    const settings = JSON.parse(localStorage.getItem('leadflow.settings') || '{}');
    return { ...defaultForm, status: settings.defaultStatus || defaultForm.status };
  } catch {
    return defaultForm;
  }
}

export default function LeadFormModal({ onClose, onSave }) {
  const [form, setForm] = useState(newLeadForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      const { notes, ...lead } = form;
      await onSave({
        ...lead,
        nextFollowUp: lead.nextFollowUp || undefined,
        notes: notes ? [{ text: notes }] : [],
      });
      onClose();
    } catch (saveError) {
      setError(saveError.message || 'Could not save this lead.');
    } finally {
      setSaving(false);
    }
  }

  return <div className="modalBackdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <section className="modal card" role="dialog" aria-modal="true" aria-labelledby="lead-modal-title">
      <div className="sectionHead"><div><h2 id="lead-modal-title">Add a lead</h2><p>Capture a new contact in your workspace.</p></div><button className="icon" aria-label="Close" onClick={onClose}><X size={20}/></button></div>
      <form className="leadForm" onSubmit={submit}>
        <label>Full name<input name="name" value={form.name} onChange={change} required autoFocus placeholder="e.g. Alex Morgan"/></label>
        <div className="formRow">
          <label>Phone<input name="phone" type="tel" value={form.phone} onChange={change} placeholder="+1 555 0100"/></label>
          <label>Email<input name="email" type="email" value={form.email} onChange={change} placeholder="alex@example.com"/></label>
        </div>
        <div className="formRow">
          <label>Source<select name="source" value={form.source} onChange={change}>{['Manual', 'WhatsApp', 'Meta', 'Google Ads', 'Website', 'Referral', 'API'].map((source) => <option key={source}>{source}</option>)}</select></label>
          <label>Status<select name="status" value={form.status} onChange={change}>{['New', 'Contacted', 'Hot', 'Follow-up', 'Qualified', 'Converted', 'Lost'].map((status) => <option key={status}>{status}</option>)}</select></label>
        </div>
        <div className="formRow">
          <label>Campaign<input name="campaign" value={form.campaign} onChange={change} placeholder="Campaign name"/></label>
          <label>Assigned to<input name="assignedTo" value={form.assignedTo} onChange={change} placeholder="Team member"/></label>
        </div>
        <label>Next follow-up<input name="nextFollowUp" type="datetime-local" value={form.nextFollowUp} onChange={change}/></label>
        <label>Notes<textarea name="notes" value={form.notes} onChange={change} rows="3" placeholder="Useful context for your team"/></label>
        {error && <p className="formError" role="alert">{error}</p>}
        <div className="formActions"><button type="button" className="secondary" onClick={onClose}>Cancel</button><button className="primary" disabled={saving}>{saving ? 'Saving…' : 'Save lead'}</button></div>
      </form>
    </section>
  </div>;
}
