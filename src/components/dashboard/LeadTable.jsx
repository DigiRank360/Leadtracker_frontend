import { Trash2 } from 'lucide-react';

const statuses = ['New', 'Contacted', 'Hot', 'Follow-up', 'Qualified', 'Converted', 'Lost'];

function dateLabel(value) {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export default function LeadTable({ leads, onDelete, onStatusChange }) {
  const canManage = Boolean(onDelete || onStatusChange);
  return <div className="tableWrap"><table><thead><tr><th>Name</th><th>Source</th><th>Status</th><th>Campaign</th><th>Assigned</th><th>Date</th>{canManage && <th className="tableActionsHeading">Actions</th>}</tr></thead><tbody>
    {leads.map((lead, index) => <tr key={lead._id || lead.id || lead.phone || `${lead.name}-${index}`}>
      <td><b>{lead.name || 'Unnamed lead'}</b><small>{lead.phone || lead.email || 'No contact details'}</small></td>
      <td><span className="source">{lead.source || 'Manual'}</span></td>
      <td><span className={`badge ${(lead.status || 'New').toLowerCase().replaceAll(' ', '-')}`}>{lead.status || 'New'}</span></td>
      <td>{lead.campaign || '—'}</td><td>{lead.assignedTo || '—'}</td><td>{dateLabel(lead.createdAt || lead.updatedAt)}</td>
      {canManage && <td className="tableActions"><div className="tableActionsInner">
        {onStatusChange && <select aria-label={`Change ${lead.name || 'lead'} status`} value={lead.status || 'New'} onChange={(event) => onStatusChange(lead, event.target.value)}>{statuses.map((status) => <option key={status}>{status}</option>)}</select>}
        {onDelete && <button className="icon danger" aria-label={`Delete ${lead.name || 'lead'}`} onClick={() => onDelete(lead)}><Trash2 size={16}/></button>}
      </div></td>}
    </tr>)}
  </tbody></table></div>;
}
