import { useState } from 'react';
import { X, Search, MapPin } from 'lucide-react';
import { searchPlaces } from '../services/api';

export default function AddActivityModal({ trip, onClose, onAdd }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const [form, setForm] = useState({
    title: '',
    locationName: '',
    address: '',
    lat: 48.8584,
    lng: 2.2945,
    rating: 4.5,
    dayNumber: 1,
    date: trip.startDate || '2026-12-05',
    time: '10:00',
    category: 'Sightseeing',
    estimatedCost: 50,
    actualCost: 0,
    notes: '',
  });

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const { data } = await searchPlaces(searchQuery);
      setSearchResults(data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setSearching(false);
    }
  };

  const selectPlace = (place) => {
    setForm((prev) => ({
      ...prev,
      title: prev.title || `Visit ${place.name}`,
      locationName: place.name,
      address: place.address,
      lat: place.lat,
      lng: place.lng,
      rating: place.rating || 4.5,
      category: place.category || 'Sightseeing',
    }));
    setSearchResults([]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title || !form.locationName) return;
    onAdd(form);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="panel-header">
          <h3 style={{ fontSize: '1.1rem' }}>Add Activity to Itinerary</h3>
          <button className="btn-ghost" onClick={onClose}><X size={18} /></button>
        </div>

        {/* Google Places Search */}
        <div className="form-group">
          <label>Search Location (Google Places API)</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              className="form-control"
              style={{ flex: 1 }}
              placeholder="e.g., Eiffel Tower, Shibuya, Dal Lake..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleSearch())}
            />
            <button type="button" className="btn btn-secondary" onClick={handleSearch}>
              <Search size={15} /> {searching ? '...' : 'Find'}
            </button>
          </div>
        </div>

        {searchResults.length > 0 && (
          <div style={{ marginBottom: '14px', maxHeight: '150px', overflowY: 'auto' }}>
            {searchResults.map((p) => (
              <div
                key={p.placeId}
                className="doc-item"
                style={{ cursor: 'pointer', padding: '8px 12px' }}
                onClick={() => selectPlace(p)}
              >
                <div>
                  <strong style={{ fontSize: '0.88rem' }}>{p.name}</strong>
                  <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{p.address}</div>
                </div>
                <MapPin size={15} color="#14b8a6" />
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Activity Title *</label>
            <input
              required
              className="form-control"
              placeholder="e.g., Sunset Cruise on Seine"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label>Location Name *</label>
              <input
                required
                className="form-control"
                value={form.locationName}
                onChange={(e) => setForm({ ...form, locationName: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Category</label>
              <select
                className="form-control"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option>Sightseeing</option>
                <option>Food</option>
                <option>Transport</option>
                <option>Stay</option>
                <option>Activity</option>
                <option>Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Day Number</label>
              <input
                type="number"
                min="1"
                className="form-control"
                value={form.dayNumber}
                onChange={(e) => setForm({ ...form, dayNumber: Number(e.target.value) })}
              />
            </div>

            <div className="form-group">
              <label>Time</label>
              <input
                type="time"
                className="form-control"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Estimated Cost ({trip.currency})</label>
              <input
                type="number"
                min="0"
                className="form-control"
                value={form.estimatedCost}
                onChange={(e) => setForm({ ...form, estimatedCost: Number(e.target.value) })}
              />
            </div>

            <div className="form-group">
              <label>Actual Cost ({trip.currency})</label>
              <input
                type="number"
                min="0"
                className="form-control"
                value={form.actualCost}
                onChange={(e) => setForm({ ...form, actualCost: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Notes</label>
            <textarea
              rows="2"
              className="form-control"
              placeholder="Ticket info, tips, reminders..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Activity</button>
          </div>
        </form>
      </div>
    </div>
  );
}