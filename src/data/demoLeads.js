const day = (offset) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString();
};
const nextHour = () => new Date(Date.now() + 60 * 60 * 1000).toISOString();

export const demoLeads = [
  { id: 'demo-rahul', name: 'Rahul Sharma', phone: '9876543210', email: 'rahul@example.com', source: 'Meta', status: 'Hot', assignedTo: 'Aman', campaign: 'Data Analytics', createdAt: day(0), nextFollowUp: day(1) },
  { id: 'demo-priya', name: 'Priya Verma', phone: '9123456780', email: 'priya@example.com', source: 'WhatsApp', status: 'New', assignedTo: 'Ravi', campaign: 'Organic', createdAt: day(0), nextFollowUp: nextHour() },
  { id: 'demo-akash', name: 'Akash Jain', phone: '8899001122', email: 'akash@example.com', source: 'Google Ads', status: 'Follow-up', assignedTo: 'Aman', campaign: 'Search Campaign', createdAt: day(-1), nextFollowUp: day(2) },
  { id: 'demo-neha', name: 'Neha Singh', phone: '7788990011', email: 'neha@example.com', source: 'Website', status: 'Converted', assignedTo: 'Ravi', campaign: 'Contact Form', createdAt: day(-2) },
];
