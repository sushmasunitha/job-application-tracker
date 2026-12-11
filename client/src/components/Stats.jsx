export default function Stats({ stats }) {
  if (!stats) return null;
  const tiles = [
    { label: 'Total', value: stats.total },
    { label: 'Applied', value: stats.applied },
    { label: 'Interviews', value: stats.interview },
    { label: 'Offers', value: stats.offer },
    { label: 'Response rate', value: `${stats.responseRate}%` },
    { label: 'Follow-ups due', value: stats.followUpsDue, alert: stats.followUpsDue > 0 },
  ];
  return (
    <div className="stats">
      {tiles.map((t) => (
        <div key={t.label} className={`stat card ${t.alert ? 'alert' : ''}`}>
          <strong>{t.value}</strong>
          <span>{t.label}</span>
        </div>
      ))}
    </div>
  );
}
