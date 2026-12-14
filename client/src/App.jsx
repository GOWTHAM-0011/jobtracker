import { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import Stats from './components/Stats';
import ApplicationForm from './components/ApplicationForm';
import ApplicationList from './components/ApplicationList';

export default function App() {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({});
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setError('');
      const [list, s] = await Promise.all([api.list(status, search, sort), api.stats()]);
      setItems(list);
      setStats(s);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [status, search, sort]);

  useEffect(() => {
    const t = setTimeout(load, 250); // debounce search typing
    return () => clearTimeout(t);
  }, [load]);

  const save = async (payload) => {
    if (editing) await api.update(editing._id, payload);
    else await api.create(payload);
    setEditing(null);
    await load();
  };

  const remove = async (id) => {
    if (!window.confirm('Delete this application?')) return;
    try { await api.remove(id); await load(); } catch (err) { setError(err.message); }
  };

  const changeStatus = async (a, newStatus) => {
    try { await api.update(a._id, { status: newStatus }); await load(); } catch (err) { setError(err.message); }
  };

  return (
    <div className="container">
      <h1>Job Application Tracker</h1>
      <Stats stats={stats} />
      {error && <p className="error">{error}</p>}
      <div className="layout">
        <ApplicationForm editing={editing} onSubmit={save} onCancel={() => setEditing(null)} />
        <section>
          <div className="filters">
            <input placeholder="Search company or role..." value={search} onChange={(e) => setSearch(e.target.value)} />
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All statuses</option>
              {['Applied', 'Interview', 'Offer', 'Rejected'].map((s) => <option key={s}>{s}</option>)}
            </select>
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort applications">
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="company">Company (A-Z)</option>
            </select>
          </div>
          {loading ? <p className="empty">Loading...</p> : (
            <ApplicationList items={items} onEdit={setEditing} onDelete={remove} onStatus={changeStatus} />
          )}
        </section>
      </div>
    </div>
  );
}
