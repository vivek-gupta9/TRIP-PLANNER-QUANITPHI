import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from '@react-google-maps/api';
import { MapPin, Star } from 'lucide-react';

const containerStyle = { width: '100%', height: '100%' };

function LiveGoogleMap({ apiKey, activities, selectedActivity, onSelectActivity }) {
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: apiKey,
  });

  const center = selectedActivity
    ? { lat: selectedActivity.lat, lng: selectedActivity.lng }
    : activities[0]
    ? { lat: activities[0].lat, lng: activities[0].lng }
    : { lat: 48.8584, lng: 2.2945 };

  if (!isLoaded) {
    return <div style={{ padding: '24px', color: 'var(--muted)' }}>Loading Google Maps...</div>;
  }

  return (
    <GoogleMap mapContainerStyle={containerStyle} center={center} zoom={13}>
      {activities.map((act, idx) => (
        <Marker
          key={act._id || idx}
          position={{ lat: act.lat, lng: act.lng }}
          label={`${act.dayNumber}`}
          onClick={() => onSelectActivity(act)}
        />
      ))}

      {selectedActivity && (
        <InfoWindow
          position={{ lat: selectedActivity.lat, lng: selectedActivity.lng }}
          onCloseClick={() => onSelectActivity(null)}
        >
          <div style={{ color: '#0f172a', maxWidth: '200px' }}>
            <strong>{selectedActivity.title}</strong>
            <div style={{ fontSize: '0.8rem', marginTop: '4px' }}>{selectedActivity.locationName}</div>
            <div style={{ fontSize: '0.78rem', color: '#475569' }}>Day {selectedActivity.dayNumber} • {selectedActivity.time}</div>
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
}

export default function InteractiveMap({ activities, selectedActivity, onSelectActivity }) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  const hasRealKey = apiKey && apiKey !== 'your_google_maps_api_key_here';

  const active = selectedActivity || activities[0];
  const lat = active?.lat ?? 48.8584;
  const lng = active?.lng ?? 2.2945;

  return (
    <div className="panel">
      <div className="panel-header">
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1rem' }}>
          <MapPin size={18} color="#14b8a6" /> Interactive Map ({activities.length} Pins)
        </h3>
        {active && (
          <span className="badge badge-info">
            {active.locationName} ({lat.toFixed(3)}, {lng.toFixed(3)})
          </span>
        )}
      </div>

      <div className="map-wrapper">
        {hasRealKey ? (
          <LiveGoogleMap
            apiKey={apiKey}
            activities={activities}
            selectedActivity={selectedActivity}
            onSelectActivity={onSelectActivity}
          />
        ) : (
          <iframe
            title="Interactive Location Map"
            width="100%"
            height="100%"
            style={{ border: 0, filter: 'invert(90%) hue-rotate(180deg)' }}
            loading="lazy"
            src={`https://maps.google.com/maps?q=${lat},${lng}&z=14&output=embed`}
          />
        )}
      </div>

      {/* Quick Pin Switcher */}
      {activities.length > 0 && (
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '12px' }}>
          {activities.map((act) => (
            <button
              key={act._id}
              className={`btn ${selectedActivity?._id === act._id ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '6px 11px', fontSize: '0.78rem' }}
              onClick={() => onSelectActivity(act)}
            >
              <MapPin size={12} /> Day {act.dayNumber}: {act.locationName}
              <span style={{ opacity: 0.8, display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                <Star size={11} fill="currentColor" /> {act.rating}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}