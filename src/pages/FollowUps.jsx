import { useMemo, useState } from 'react';
import { CalendarClock, Check, Phone, CalendarCheck2, AlertCircle } from 'lucide-react';
import { useLeads } from '../context/LeadsContext';

function formatDue(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Date not set' : date.toLocaleString(undefined, {
    weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
  });
}

export default function FollowUps() {
  const { leads, updateLead } = useLeads();
  const [filter, setFilter] = useState('Upcoming');
  const [error, setError] = useState('');
  const now = Date.now();
  const followUps = useMemo(() => leads.filter((lead) =>
    lead.nextFollowUp && !['Converted', 'Lost'].includes(lead.status)
  ).sort((a, b) => new Date(a.nextFollowUp) - new Date(b.nextFollowUp)), [leads]);
  const visible = followUps.filter((lead) => filter === 'All' || (filter === 'Overdue' ? new Date(lead.nextFollowUp).getTime() < now : new Date(lead.nextFollowUp).getTime() >= now));
  const overdueCount = followUps.filter((lead) => new Date(lead.nextFollowUp).getTime() < now).length;

  async function complete(lead) {
    try { await updateLead(lead, { status: 'Contacted', nextFollowUp: null }); setError(''); }
    catch (updateError) { setError(updateError.message || 'Could not update this follow-up.'); }
  }

  return <>
    <div className="title pageIntro"><div><span className="pageEyebrow">STAY IN TOUCH</span><h1>Follow-ups</h1><p>Keep every conversation moving forward.</p></div><span className={`workspaceLive ${overdueCount ? 'needsAttention' : ''}`}><i/>{overdueCount ? `${overdueCount} need attention` : 'All caught up'}</span></div>
    <div className="stats followupStats">
      <div className="card stat modernStat mint"><span className="modernStatIcon"><CalendarClock size={17}/></span><span className="modernStatLabel">All scheduled</span><strong>{followUps.length}</strong><small>Active follow-ups</small></div>
      <div className="card stat modernStat orange"><span className="modernStatIcon"><AlertCircle size={17}/></span><span className="modernStatLabel">Overdue</span><strong>{overdueCount}</strong><small>Needs your attention</small></div>
      <div className="card stat modernStat blue"><span className="modernStatIcon"><CalendarCheck2 size={17}/></span><span className="modernStatLabel">Upcoming</span><strong>{followUps.length - overdueCount}</strong><small>Due later</small></div>
    </div>
    {error && <p className="inlineError" role="alert">{error}</p>}
    <section className="card followupList">
      <div className="sectionHead"><div><h2>Scheduled follow-ups</h2><p>Appointments and callbacks for your leads.</p></div>
        <div className="segmented" aria-label="Filter follow-ups">{['Upcoming', 'Overdue', 'All'].map((option) => <button key={option} className={filter === option ? 'selected' : ''} onClick={() => setFilter(option)}>{option}</button>)}</div>
      </div>
      {visible.length ? <div className="followupItems">{visible.map((lead) => {
        const overdue = new Date(lead.nextFollowUp).getTime() < now;
        return <article className="followupItem" key={lead._id || lead.id || lead.phone}>
          <div className={`followIcon ${overdue ? 'overdue' : ''}`}><CalendarClock size={19}/></div>
          <div className="followInfo"><strong>{lead.name}</strong><span>{formatDue(lead.nextFollowUp)}{overdue && <em className="overdueText"> · Overdue</em>}</span><small>{lead.assignedTo ? `Assigned to ${lead.assignedTo}` : lead.source || 'Unassigned'}{lead.campaign ? ` · ${lead.campaign}` : ''}</small></div>
          {lead.phone && <a className="callButton" href={`tel:${lead.phone}`} aria-label={`Call ${lead.name}`}><Phone size={16}/> Call</a>}
          <button className="secondary completeButton" onClick={() => complete(lead)}><Check size={16}/> Done</button>
        </article>;
      })}</div> : <div className="empty compact"><div className="emptyIcon"><CalendarClock size={28}/></div><h2>{filter === 'Overdue' ? 'All caught up' : 'No follow-ups scheduled'}</h2><p>Set a follow-up date on a lead to see it listed here.</p></div>}
    </section>
  </>;
}
