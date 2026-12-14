export default function Stats({ stats }) {
  const items = ['Applied', 'Interview', 'Offer', 'Rejected'];
  return (
    <div className="stats">
      <div className="stat"><strong>{stats.total || 0}</strong><span>Total</span></div>
      {items.map((s) => (
        <div key={s} className={`stat s-${s}`}><strong>{stats[s] || 0}</strong><span>{s}</span></div>
      ))}
    </div>
  );
}
