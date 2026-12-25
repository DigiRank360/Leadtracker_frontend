import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import LeadTable from '../components/dashboard/LeadTable';
import { useLeads } from '../context/LeadsContext';

export default function Leads() {
  const { leads, mode, deleteLead, updateLead, error, reportError } = useLeads();
  const [params, setParams] = useSearchParams();
  const [source, setSource] = useState('All Sources');
  const [status, setStatus] = useState('All Status');
  const [actionError, setActionError] = useState('');
  const query = params.get('q') || '';

  useEffect(() => { setActionError(error); }, [error]);

  const sources = useMemo(() => [...new Set(leads.map((lead) => lead.source).filter(Boolean))].sort(), [leads]);
  const filtered = useMemo(() => leads.filter((lead) => {
    const matchesQuery = `${lead.name || ''} ${lead.phone || ''} ${lead.email || ''} ${lead.source || ''} ${lead.campaign || ''}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (source === 'All Sources' || lead.source === source) && (status === 'All Status' || lead.status === status);
  }), [leads, query, source, status]);

  async function remove(lead) {
    if (!window.confirm(`Delete ${lead.name || 'this lead'}? This cannot be undone.`)) return;
    try { await deleteLead(lead); setActionError(''); }
    catch (deleteError) { setActionError(deleteError.message || 'Could not delete the lead.'); }
  }

  async function changeStatus(lead, nextStatus) {
    try { await updateLead(lead, { status: nextStatus }); setActionError(''); }
    catch (updateError) { setActionError(updateError.message || 'Could not update the lead.'); }
  }

  return <>
    <div className="title pageIntro"><div><span className="pageEyebrow">RELATIONSHIPS</span><h1>All leads</h1><p>Manage every conversation and keep your pipeline moving.</p></div><span className="workspaceLive"><i/>{filtered.length} of {leads.length} leads</span></div>
    {mode === 'loading' && <p className="subtle">Loading leads…</p>}
    {actionError && <p className="inlineError" role="alert">{actionError}</p>}
    <section className="card leadsPanel">
      <div className="sectionHead leadsPanelHead"><div><h2>Your contacts</h2><p>Search, filter and update lead status.</p></div><span className="tableCount">{filtered.length} results</span></div>
      <div className="filters">
        <input aria-label="Search leads" value={query} onChange={(event) => setParams((current) => { const next = new URLSearchParams(current); event.target.value ? next.set('q', event.target.value) : next.delete('q'); return next; }, { replace: true })} placeholder="Search name, phone, source..."/>
        <select aria-label="Filter by source" value={source} onChange={(event) => setSource(event.target.value)}><option>All Sources</option>{sources.map((item) => <option key={item}>{item}</option>)}</select>
        <select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)}><option>All Status</option>{['New', 'Contacted', 'Hot', 'Follow-up', 'Qualified', 'Converted', 'Lost'].map((item) => <option key={item}>{item}</option>)}</select>
        <button className="secondary" onClick={() => { setSource('All Sources'); setStatus('All Status'); setParams({}); }}>Clear filters</button>
      </div>
      {filtered.length ? <LeadTable leads={filtered} onDelete={remove} onStatusChange={changeStatus}/> : <div className="empty compact"><h2>No leads found</h2><p>Try changing your search or filters, or add a new lead.</p></div>}
    </section>
  </>;
}
