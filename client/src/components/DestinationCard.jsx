import { useState } from 'react';
import { Clock, MapPin, Star, Trash2, Save } from 'lucide-react';

export default function DestinationCard({
  activity,
  currency,
  isSelected,
  onSelect,
  onUpdate,
  onDelete,
}) {
  const [actualCost, setActualCost] = useState(activity.actualCost ?? 0);
  const [notes, setNotes] = useState(activity.notes || '');
  const [dirty, setDirty] = useState(false);

  const handleSave = (e) => {
    e.stopPropagation();
    onUpdate(activity._id, { actualCost: Number(actualCost), notes });
    setDirty(false);
  };

  return (
    <div
      className={`dest-card ${isSelected ? 'selected' : ''}`}
      onClick={() => onSelect(activity)}
    >
      <div className="dest-top">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <h4 style={{ fontSize: '0.98rem', fontWeight: 700 }}>{activity.title}</h4>
            <span className="badge badge-info">{activity.category}</span>
          </div>
          <div className="dest-meta">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <MapPin size={13} /> {activity.locationName}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <Clock size={13} /> {activity.time}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#fbbf24' }}>
              <Star size={13} fill="#fbbf24" /> {activity.rating}
            </span>
          </div>
        </div>

        <button
          className="btn btn-danger"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(activity._id);
          }}
          title="Delete Activity"
        >
          <Trash2 size={14} />
        </button>
      </div>

      <div style={{ marginTop: '10px' }} onClick={(e) => e.stopPropagation()}>
        <input
          type="text"
          className="form-control"
          style={{ width: '100%', padding: '7px 10px', fontSize: '0.82rem' }}
          placeholder="Add notes (e.g., ticket booking, dress code)..."
          value={notes}
          onChange={(e) => {
            setNotes(e.target.value);
            setDirty(true);
          }}
        />
      </div>

      <div className="cost-row" onClick={(e) => e.stopPropagation()}>
        <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
          Est: <strong style={{ color: 'var(--text)' }}>{currency} {activity.estimatedCost}</strong>
        </span>

        <label style={{ fontSize: '0.8rem', color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
          Actual ({currency}):
          <input
            type="number"
            min="0"
            className="inline-input"
            value={actualCost}
            onChange={(e) => {
              setActualCost(e.target.value);
              setDirty(true);
            }}
          />
        </label>

        {dirty && (
          <button className="btn btn-primary" style={{ padding: '5px 10px', fontSize: '0.78rem' }} onClick={handleSave}>
            <Save size={13} /> Save
          </button>
        )}
      </div>
    </div>
  );
}