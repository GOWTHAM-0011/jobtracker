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
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, limit: 5, total: 0, totalPages: 0 });
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setError('');
      const [list, s] = await Promise.all([api.list(status, search, sort, page), api.stats()]);
      setItems(list.items);
      setPagination({
        page: list.page,
        limit: list.limit,
        total: list.total,
        totalPages: list.totalPages
      });
      setStats(s);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [status, search, sort, page]);

  useEffect(() => {
    const t = setTimeout(load, 250); // debounce search typing
    return () => clearTimeout(t);
  }, [load]);

  useEffect(() => {
    if (pagination.totalPages > 0 && page > pagination.totalPages) {
      setPage(pagination.totalPages);
    } else if (pagination.totalPages === 0 && page !== 1) {
      setPage(1);
    }
  }, [page, pagination.totalPages]);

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
            <input placeholder="Search company or role..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
            <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
              <option value="">All statuses</option>
              {['Applied', 'Interview', 'Offer', 'Rejected'].map((s) => <option key={s}>{s}</option>)}
            </select>
            <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} aria-label="Sort applications">
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="company">Company (A-Z)</option>
            </select>
          </div>
          {loading ? <p className="empty">Loading...</p> : (
            <>
              <ApplicationList items={items} onEdit={setEditing} onDelete={remove} onStatus={changeStatus} />
              <div className="pagination">
                <button className="ghost" disabled={pagination.page <= 1} onClick={() => setPage((current) => current - 1)}>Previous</button>
                <span>Page {pagination.page} of {pagination.totalPages}</span>
                <button className="ghost" disabled={pagination.page >= pagination.totalPages} onClick={() => setPage((current) => current + 1)}>Next</button>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
