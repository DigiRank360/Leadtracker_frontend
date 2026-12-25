import { Link } from 'react-router-dom';
import StatCard from '../components/dashboard/StatCard';
import LeadTable from '../components/dashboard/LeadTable';
import { useLeads } from '../context/LeadsContext';

export default function Dashboard() {
  const { leads, mode } = useLeads();
  const total = leads.length;
  const count = (status) => leads.filter((lead) => lead.status === status).length;
  const converted = count('Converted');
  const sources = [...new Set(leads.map((lead) => lead.source || 'Manual'))]
    .map((name) => ({ name, count: leads.filter((lead) => (lead.source || 'Manual') === name).length }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);
  const recent = [...leads].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).slice(0, 5);

  return <>
    <div className="title pageIntro"><div><span className="pageEyebrow">YOUR WORKSPACE</span><h1>Good morning 👋</h1><p>Here’s what’s happening with your leads.</p></div><span className="workspaceLive"><i/>{mode === 'loading' ? 'Syncing workspace' : `${total} leads in your workspace`}</span></div>
    <div className="stats">
      <StatCard label="Total leads" value={total.toLocaleString()} meta="All leads in your workspace"/>
      <StatCard label="New leads" value={count('New').toLocaleString()} meta="Needs attention"/>
      <StatCard label="Hot leads" value={count('Hot').toLocaleString()} meta="High intent"/>
      <StatCard label="Converted" value={converted.toLocaleString()} meta={`${total ? Math.round(converted / total * 100) : 0}% conversion rate`}/>
    </div>
    <div className="grid2">
      <section className="card"><div className="sectionHead"><div><h2>Lead sources</h2><p>Breakdown of your current leads</p></div><Link to="/reports">Reports →</Link></div>
        {sources.length ? sources.map(({ name, count: sourceCount }) => {
          const percent = total ? Math.round(sourceCount / total * 100) : 0;
          return <div className="sourceRow" key={name}><div><b>{name}</b><span>{percent}% · {sourceCount}</span></div><div className="bar"><i style={{ width: `${percent}%` }}/></div></div>;
        }) : <p className="subtle">Your source breakdown will appear here.</p>}
      </section>
      <section className="card performance"><div className="sectionHead"><div><h2>Pipeline health</h2><p>Lead status overview</p></div><Link to="/pipeline">View pipeline →</Link></div>
        <div className="pipelineSummary">{['New', 'Contacted', 'Qualified', 'Converted'].map((status) => <div key={status}><span>{status}</span><strong>{count(status)}</strong></div>)}</div>
      </section>
    </div>
    <section className="card tableCard"><div className="sectionHead"><div><h2>Recent leads</h2><p>Latest leads across all sources</p></div><Link to="/leads">View all →</Link></div>
      {recent.length ? <LeadTable leads={recent}/> : <div className="empty compact"><p>Your leads will appear here when you add them.</p></div>}
    </section>
  </>;
}
