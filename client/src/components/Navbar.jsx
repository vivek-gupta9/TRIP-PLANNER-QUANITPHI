import { Compass, Plus } from 'lucide-react';

export default function Navbar({ trips, selectedTripId, onSelectTrip, onOpenNewTrip }) {
  return (
    <header className="navbar">
      <div className="brand">
        <div className="brand-icon">
          <Compass size={20} />
        </div>
        <span>WanderSync</span>
      </div>

      <div className="nav-controls">
        <select
          className="trip-select"
          value={selectedTripId || ''}
          onChange={(e) => onSelectTrip(e.target.value)}
        >
          {trips.map((t) => (
            <option key={t._id} value={t._id}>
              {t.name} — {t.destination}
            </option>
          ))}
        </select>

        <button className="btn btn-primary" onClick={onOpenNewTrip}>
          <Plus size={16} /> New Trip
        </button>
      </div>
    </header>
  );
}