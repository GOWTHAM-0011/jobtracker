export default function ApplicationList({ items, onEdit, onDelete, onStatus }) {
  if (!items.length) return <p className="empty">No applications found.</p>;
  return (
    <ul className="list">
      {items.map((a) => (
        <li key={a._id} className="card item">
          <div>
            <h3>{a.role} <small>@ {a.company}</small></h3>
            <p className="meta">
              {a.location && `${a.location} · `}{new Date(a.appliedDate).toLocaleDateString()}
              {a.link && <> · <a href={a.link} target="_blank" rel="noreferrer">Job link</a></>}
            </p>
            {a.notes && <p className="notes">{a.notes}</p>}
          </div>
          <div className="actions">
            <select className={`badge s-${a.status}`} value={a.status} onChange={(e) => onStatus(a, e.target.value)}>
              {['Applied', 'Interview', 'Offer', 'Rejected'].map((s) => <option key={s}>{s}</option>)}
            </select>
            <button className="ghost" onClick={() => onEdit(a)}>Edit</button>
            <button className="danger" onClick={() => onDelete(a._id)}>Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
