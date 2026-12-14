import { useEffect, useState } from 'react';

const empty = { company: '', role: '', status: 'Applied', location: '', link: '', notes: '', appliedDate: '' };

export default function ApplicationForm({ editing, onSubmit, onCancel }) {
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setError('');
    setForm(editing ? { ...empty, ...editing, appliedDate: editing.appliedDate?.slice(0, 10) || '' } : empty);
  }, [editing]);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.company.trim() || !form.role.trim()) return setError('Company and role are required');
    setBusy(true);
    try {
      const { _id, createdAt, updatedAt, __v, ...payload } = form;
      if (!payload.appliedDate) delete payload.appliedDate;
      await onSubmit(payload);
      setForm(empty);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card form" onSubmit={submit}>
      <h2>{editing ? 'Edit application' : 'Add application'}</h2>
      {error && <p className="error">{error}</p>}
      <input name="company" placeholder="Company *" value={form.company} onChange={change} />
      <input name="role" placeholder="Role *" value={form.role} onChange={change} />
      <select name="status" value={form.status} onChange={change}>
        {['Applied', 'Interview', 'Offer', 'Rejected'].map((s) => <option key={s}>{s}</option>)}
      </select>
      <input name="location" placeholder="Location" value={form.location} onChange={change} />
      <input name="link" placeholder="Job link (https://...)" value={form.link} onChange={change} />
      <input type="date" name="appliedDate" value={form.appliedDate} onChange={change} />
      <textarea name="notes" placeholder="Notes" rows="3" value={form.notes} onChange={change} />
      <div className="row">
        <button disabled={busy}>{busy ? 'Saving...' : editing ? 'Update' : 'Add'}</button>
        {editing && <button type="button" className="ghost" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
