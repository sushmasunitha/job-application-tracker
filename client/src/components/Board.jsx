import { STATUSES } from '../constants.js';
import ApplicationCard from './ApplicationCard.jsx';

export default function Board({ items, onStatusChange, onEdit, onDelete }) {
  return (
    <div className="board">
      {STATUSES.map((s) => {
        const column = items.filter((a) => a.status === s.value);
        return (
          <section key={s.value} className={`column col-${s.value}`}>
            <h2>
              {s.label} <span className="count">{column.length}</span>
            </h2>
            <div className="column-body">
              {column.length === 0 && <p className="empty">Nothing here</p>}
              {column.map((a) => (
                <ApplicationCard
                  key={a._id}
                  app={a}
                  onStatusChange={onStatusChange}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
