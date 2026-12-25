import { useState } from 'react';
import { useLeads } from '../context/LeadsContext';

const stages = ['New', 'Contacted', 'Hot', 'Follow-up', 'Qualified', 'Converted', 'Lost'];

export default function Pipeline() {
  const { leads, updateLead } = useLeads();
  const [error, setError] = useState('');

  async function moveLead(lead, status) {
    try { await updateLead(lead, { status }); setError(''); }
    catch (updateError) { setError(updateError.message || 'Could not move this lead.'); }
  }

  return <>
    <div className="title pageIntro"><div><span className="pageEyebrow">SALES JOURNEY</span><h1>Pipeline</h1><p>Track each lead from first conversation to close.</p></div><span className="workspaceLive"><i/>{leads.length} opportunities</span></div>
    {error && <p className="inlineError" role="alert">{error}</p>}
    <div className="pipelineBoard">{stages.map((stage) => {
      const stageLeads = leads.filter((lead) => (lead.status || 'New') === stage);
      return <section className="pipelineColumn" key={stage}>
        <div className="pipelineColumnHead"><div><span className={`stageDot ${stage.toLowerCase().replaceAll(' ', '-')}`}/><strong>{stage}</strong></div><span>{stageLeads.length}</span></div>
        <div className="pipelineCards">{stageLeads.length ? stageLeads.map((lead) => <article className="pipelineLead card" key={lead._id || lead.id || lead.phone}>
          <div className="pipelineLeadTop"><strong>{lead.name || 'Unnamed lead'}</strong><span className="leadInitial">{(lead.name || '?').slice(0, 1).toUpperCase()}</span></div>
          <p>{lead.campaign || lead.source || 'No campaign'}</p>
          <div className="pipelineLeadFoot"><span>{lead.assignedTo || 'Unassigned'}</span><select aria-label={`Move ${lead.name || 'lead'} to stage`} value={stage} onChange={(event) => moveLead(lead, event.target.value)}>{stages.map((item) => <option key={item}>{item}</option>)}</select></div>
        </article>) : <div className="pipelineEmpty">No leads</div>}</div>
      </section>;
    })}</div>
  </>;
}
