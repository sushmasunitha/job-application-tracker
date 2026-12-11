import { STATUSES, formatDate } from '../constants.js';

function followUpState(app) {
  if (!app.followUpDate || !['applied', 'interview'].includes(app.status)) return null;
  const due = new Date(app.followUpDate);
  const startOfToday = new Date(new Date().toDateString());
  return due <= startOfToday ? 'due' : 'upcoming';
}

export default function ApplicationCard({ app, onStatusChange, onEdit, onDelete }) {
  const followUp = followUpState(app);

  return (
    <article className="card app">
      <h3>{app.position}</h3>
      <p className="company">
        {app.company}
        {app.location && <span className="muted"> · {app.location}</span>}
      </p>
      <p className="muted small">Applied {formatDate(app.appliedDate)}</p>
      {app.salaryRange && <p className="small">💰 {app.salaryRange}</p>}
      {followUp && (
        <p className={`small follow ${followUp}`}>
          {followUp === 'due' ? '⚠ Follow up due' : '⏰ Follow up'} {formatDate(app.followUpDate)}
        </p>
      )}
      {app.notes && <p className="notes small">{app.notes}</p>}

      <div className="app-actions">
        <select
          aria-label={`Status of ${app.position} at ${app.company}`}
          value={app.status}
          onChange={(e) => onStatusChange(app, e.target.value)}
        >
          {STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        {app.jobUrl && (
          <a href={app.jobUrl} target="_blank" rel="noopener noreferrer" className="link-btn">
            Posting ↗
          </a>
        )}
        <button onClick={() => onEdit(app)}>Edit</button>
        <button className="danger" onClick={() => onDelete(app)}>
          Delete
        </button>
      </div>
    </article>
  );
}
