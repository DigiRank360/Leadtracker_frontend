import { Download, TrendingUp, Users, UserRoundCheck, Percent, Layers3 } from 'lucide-react';
import { useLeads } from '../context/LeadsContext';

function downloadCsv(leads) {
  const columns = ['name', 'phone', 'email', 'source', 'status', 'campaign', 'assignedTo', 'createdAt'];
  const escape = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
  const csv = [columns.join(','), ...leads.map((lead) => columns.map((column) => escape(lead[column])).join(','))].join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'leadflow-leads.csv';
  link.click();
  URL.revokeObjectURL(url);
}

export default function Reports() {
  const { leads } = useLeads();
  const total = leads.length;
  const converted = leads.filter((lead) => lead.status === 'Converted').length;
  const conversionRate = total ? Math.round(converted / total * 100) : 0;
  const sourceRows = [...new Set(leads.map((lead) => lead.source || 'Manual'))]
    .map((source) => ({ source, total: leads.filter((lead) => (lead.source || 'Manual') === source).length }))
    .sort((a, b) => b.total - a.total);
  const stages = ['New', 'Contacted', 'Hot', 'Follow-up', 'Qualified', 'Converted', 'Lost'];

  return <>
    <div className="title pageIntro"><div><span className="pageEyebrow">PERFORMANCE</span><h1>Reports</h1><p>Understand your lead sources and conversion performance.</p></div><button className="primary reportExport" onClick={() => downloadCsv(leads)} disabled={!leads.length}><Download size={15}/> Export report</button></div>
    <div className="stats">
      <div className="card stat modernStat mint"><span className="modernStatIcon"><Users size={17}/></span><span className="modernStatLabel">Total leads</span><strong>{total}</strong><small>All time</small></div>
      <div className="card stat modernStat violet"><span className="modernStatIcon"><UserRoundCheck size={17}/></span><span className="modernStatLabel">Converted</span><strong>{converted}</strong><small>Closed successfully</small></div>
      <div className="card stat modernStat blue"><span className="modernStatIcon"><Percent size={17}/></span><span className="modernStatLabel">Conversion rate</span><strong>{conversionRate}%</strong><small>Converted / total leads</small></div>
      <div className="card stat modernStat orange"><span className="modernStatIcon"><Layers3 size={17}/></span><span className="modernStatLabel">Active pipeline</span><strong>{total - converted - leads.filter((lead) => lead.status === 'Lost').length}</strong><small><TrendingUp size={13}/> Open opportunities</small></div>
    </div>
    <div className="grid2 reportGrid">
      <section className="card reportPanel"><div className="sectionHead"><div><h2>Leads by source</h2><p>Performance of each acquisition channel.</p></div><span className="reportPanelIcon"><Users size={16}/></span></div>
        {sourceRows.length ? sourceRows.map(({ source, total: sourceTotal }) => {
          const percent = total ? Math.round(sourceTotal / total * 100) : 0;
          return <div className="sourceRow reportSource" key={source}><div><b>{source}</b><span>{sourceTotal} · {percent}%</span></div><div className="bar"><i style={{ width: `${percent}%` }}/></div></div>;
        }) : <p className="subtle">No lead source data yet.</p>}
      </section>
      <section className="card reportPanel"><div className="sectionHead"><div><h2>Pipeline breakdown</h2><p>Current volume at each stage.</p></div><span className="reportPanelIcon"><Layers3 size={16}/></span></div>
        {stages.map((stage) => {
          const stageCount = leads.filter((lead) => (lead.status || 'New') === stage).length;
          const percent = total ? Math.round(stageCount / total * 100) : 0;
          return <div className="sourceRow reportSource" key={stage}><div><b>{stage}</b><span>{stageCount}</span></div><div className="bar"><i style={{ width: `${percent}%` }}/></div></div>;
        })}
      </section>
    </div>
  </>;
}
