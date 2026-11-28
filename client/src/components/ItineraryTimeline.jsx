import { Calendar, Plus } from 'lucide-react';
import DestinationCard from './DestinationCard';

export default function ItineraryTimeline({
  trip,
  selectedActivity,
  onSelectActivity,
  onOpenAddModal,
  onUpdateActivity,
  onDeleteActivity,
}) {
  const activities = trip.activities || [];

  // Group activities by dayNumber
  const grouped = activities.reduce((acc, act) => {
    const day = act.dayNumber || 1;
    if (!acc[day]) acc[day] = [];
    acc[day].push(act);
    return acc;
  }, {});

  const sortedDays = Object.keys(grouped).sort((a, b) => Number(a) - Number(b));

  return (
    <div className="panel">
      <div className="panel-header">
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1rem' }}>
          <Calendar size={18} color="#818cf8" /> Itinerary Timeline
        </h3>
        <button className="btn btn-primary" onClick={onOpenAddModal}>
          <Plus size={15} /> Add Activity
        </button>
      </div>

      {sortedDays.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 16px', color: 'var(--muted)' }}>
          No activities planned yet. Click <strong>"Add Activity"</strong> or ask the AI Chatbot for ideas!
        </div>
      ) : (
        sortedDays.map((day) => (
          <div key={day} className="day-group">
            <span className="day-label">
              Day {day} • {grouped[day][0]?.date}
            </span>
            <div className="timeline-list">
              {grouped[day].map((act) => (
                <DestinationCard
                  key={act._id}
                  activity={act}
                  currency={trip.currency || 'USD'}
                  isSelected={selectedActivity?._id === act._id}
                  onSelect={onSelectActivity}
                  onUpdate={onUpdateActivity}
                  onDelete={onDeleteActivity}
                />
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}