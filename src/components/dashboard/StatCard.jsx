import { Activity, Flame, UserPlus, UserRoundCheck } from 'lucide-react';

const icons = { 'Total leads': Activity, 'New leads': UserPlus, 'Hot leads': Flame, Converted: UserRoundCheck };
const tones = { 'Total leads': 'mint', 'New leads': 'blue', 'Hot leads': 'orange', Converted: 'violet' };

export default function StatCard({ label, value, meta }) {
  const Icon = icons[label] || Activity;
  return <div className={`card stat modernStat ${tones[label] || 'mint'}`}><span className="modernStatIcon"><Icon size={17}/></span><span className="modernStatLabel">{label}</span><strong>{value}</strong><small>{meta}</small></div>;
}
