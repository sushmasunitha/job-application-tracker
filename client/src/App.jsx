import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';
import ApplicationForm from './components/ApplicationForm.jsx';
import Board from './components/Board.jsx';
import Stats from './components/Stats.jsx';
import Analytics from './components/Analytics.jsx';

export default function App() {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState(null);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('-appliedDate');
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [list, summary] = await Promise.all([api.list({ search, sort }), api.stats()]);
      setItems(list);
      setStats(summary);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, sort]);

  // Debounce so typing in the search box doesn't fire a request per keystroke
  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const openNew = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (app) => {
    setEditing(app);
    setShowForm(true);
  };

  const closeForm = () => {
    setEditing(null);
    setShowForm(false);
  };

  const save = async (data) => {
    if (editing) await api.update(editing._id, data);
    else await api.create(data);
    closeForm();
    await load();
  };

  const changeStatus = async (app, status) => {
    try {
      await api.update(app._id, { status });
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = async (app) => {
    if (!window.confirm(`Delete "${app.position}" at ${app.company}?`)) return;
    try {
      await api.remove(app._id);
      if (editing?._id === app._id) closeForm();
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container">
      <header className="top">
  <div className="brand">
    <div className="brand-icon">JT</div>
    <div>
      <h1>Job Application Tracker</h1>
      <p className="muted">Manage your job search journey in one place.</p>
    </div>
  </div>
        <button className="primary" onClick={openNew}>
          + Add application
        </button>
      </header>

      {error && <p className="error banner">{error}</p>}
      <Stats stats={stats} />
      <Analytics stats={stats} />

      <div className="toolbar card">
        <input
          type="search"
          placeholder="Search company or position…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
          <option value="-appliedDate">Newest applied</option>
          <option value="appliedDate">Oldest applied</option>
          <option value="company">Company A–Z</option>
          <option value="newest">Recently added</option>
        </select>
      </div>

      <div className={`layout ${showForm ? 'with-form' : ''}`}>
        {showForm && <ApplicationForm editing={editing} onSubmit={save} onCancel={closeForm} />}
        {loading ? (
          <div className="empty card">
            <span className="spinner" role="status" aria-label="Loading" />
            <p>Loading…</p>
          </div>
        ) : (
          <Board items={items} onStatusChange={changeStatus} onEdit={openEdit} onDelete={remove} />
        )}
      </div>
    </div>
  );
}
