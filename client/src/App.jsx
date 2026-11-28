import { useEffect, useState } from 'react';
import { Map, Bot, Briefcase, X } from 'lucide-react';
import {
  fetchTrips,
  createTrip,
  updateTripBudget,
  addActivity,
  updateActivity,
  deleteActivity,
  addTravelDoc,
  deleteTravelDoc,
  generatePackingList,
  togglePackingItem,
} from './services/api';

import Navbar from './components/Navbar';
import BudgetTracker from './components/BudgetTracker';
import ItineraryTimeline from './components/ItineraryTimeline';
import InteractiveMap from './components/InteractiveMap';
import AddActivityModal from './components/AddActivityModal';
import TravelChatbot from './components/TravelChatbot';
import TravelDocsChecklist from './components/TravelDocsChecklist';

export default function App() {
  const [trips, setTrips] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState(null);
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [activeTab, setActiveTab] = useState('planner');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showNewTripModal, setShowNewTripModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const [newTripForm, setNewTripForm] = useState({
    name: '',
    destination: '',
    startDate: '2026-12-10',
    endDate: '2026-12-14',
    totalBudget: 1200,
    currency: 'USD',
  });

  useEffect(() => {
    loadTrips();
  }, []);

  const loadTrips = async () => {
    try {
      const { data } = await fetchTrips();
      const list = data.data || [];
      setTrips(list);
      if (list.length > 0) {
        setSelectedTripId(list[0]._id);
        setSelectedActivity(list[0].activities?.[0] || null);
      }
    } catch (err) {
      console.error('Failed to load trips:', err);
    } finally {
      setLoading(false);
    }
  };

  const syncUpdatedTrip = (updatedTrip) => {
    setTrips((prev) => prev.map((t) => (t._id === updatedTrip._id ? updatedTrip : t)));
  };

  const currentTrip = trips.find((t) => t._id === selectedTripId) || trips[0];

  const handleCreateTrip = async (e) => {
    e.preventDefault();
    const { data } = await createTrip(newTripForm);
    setTrips((prev) => [data.data, ...prev]);
    setSelectedTripId(data.data._id);
    setSelectedActivity(null);
    setShowNewTripModal(false);
    setNewTripForm({ name: '', destination: '', startDate: '2026-12-10', endDate: '2026-12-14', totalBudget: 1200, currency: 'USD' });
  };

  const handleUpdateBudget = async (newBudget) => {
    const { data } = await updateTripBudget(currentTrip._id, newBudget);
    syncUpdatedTrip(data.data);
  };

  const handleAddActivity = async (activityData) => {
    const { data } = await addActivity(currentTrip._id, activityData);
    syncUpdatedTrip(data.data);
    setActiveTab('planner');
  };

  const handleUpdateActivity = async (activityId, updates) => {
    const { data } = await updateActivity(currentTrip._id, activityId, updates);
    syncUpdatedTrip(data.data);
  };

  const handleDeleteActivity = async (activityId) => {
    const { data } = await deleteActivity(currentTrip._id, activityId);
    syncUpdatedTrip(data.data);
    if (selectedActivity?._id === activityId) setSelectedActivity(null);
  };

  const handleAddDoc = async (docData) => {
    const { data } = await addTravelDoc(currentTrip._id, docData);
    syncUpdatedTrip(data.data);
  };

  const handleDeleteDoc = async (docId) => {
    const { data } = await deleteTravelDoc(currentTrip._id, docId);
    syncUpdatedTrip(data.data);
  };

  const handleGeneratePacking = async () => {
    const { data } = await generatePackingList(currentTrip._id);
    syncUpdatedTrip(data.data);
  };

  const handleTogglePacking = async (itemId) => {
    const { data } = await togglePackingItem(currentTrip._id, itemId);
    syncUpdatedTrip(data.data);
  };

  if (loading) {
    return <div style={{ padding: '60px', textAlign: 'center', color: 'var(--muted)' }}>Loading WanderSync Travel Planner...</div>;
  }

  return (
    <div>
      <Navbar
        trips={trips}
        selectedTripId={currentTrip?._id}
        onSelectTrip={(id) => {
          setSelectedTripId(id);
          const found = trips.find((t) => t._id === id);
          setSelectedActivity(found?.activities?.[0] || null);
        }}
        onOpenNewTrip={() => setShowNewTripModal(true)}
      />

      <main className="container">
        {currentTrip && (
          <>
            <BudgetTracker trip={currentTrip} onUpdateBudget={handleUpdateBudget} />

            <div className="tabs">
              <button
                className={`tab-btn ${activeTab === 'planner' ? 'active' : ''}`}
                onClick={() => setActiveTab('planner')}
              >
                 Itinerary & Map
              </button>
              <button
                className={`tab-btn ${activeTab === 'chatbot' ? 'active' : ''}`}
                onClick={() => setActiveTab('chatbot')}
              >
                <Bot size={16} /> AI Travel Assistant
              </button>
              <button
                className={`tab-btn ${activeTab === 'vault' ? 'active' : ''}`}
                onClick={() => setActiveTab('vault')}
              >
                <Briefcase size={16} /> Docs & Packing Vault
              </button>
            </div>

            {activeTab === 'planner' && (
              <div className="planner-grid">
                <ItineraryTimeline
                  trip={currentTrip}
                  selectedActivity={selectedActivity}
                  onSelectActivity={setSelectedActivity}
                  onOpenAddModal={() => setShowAddModal(true)}
                  onUpdateActivity={handleUpdateActivity}
                  onDeleteActivity={handleDeleteActivity}
                />
                <InteractiveMap
                  activities={currentTrip.activities || []}
                  selectedActivity={selectedActivity}
                  onSelectActivity={setSelectedActivity}
                />
              </div>
            )}

            {activeTab === 'chatbot' && (
              <TravelChatbot
                trip={currentTrip}
                onAddSuggestedActivity={handleAddActivity}
              />
            )}

            {activeTab === 'vault' && (
              <TravelDocsChecklist
                trip={currentTrip}
                onAddDoc={handleAddDoc}
                onDeleteDoc={handleDeleteDoc}
                onGeneratePacking={handleGeneratePacking}
                onTogglePacking={handleTogglePacking}
              />
            )}

            {showAddModal && (
              <AddActivityModal
                trip={currentTrip}
                onClose={() => setShowAddModal(false)}
                onAdd={handleAddActivity}
              />
            )}
          </>
        )}

        {/* New Trip Modal */}
        {showNewTripModal && (
          <div className="modal-overlay" onClick={() => setShowNewTripModal(false)}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
              <div className="panel-header">
                <h3>Create New Trip</h3>
                <button className="btn-ghost" onClick={() => setShowNewTripModal(false)}><X size={18} /></button>
              </div>
              <form onSubmit={handleCreateTrip}>
                <div className="form-group">
                  <label>Trip Name *</label>
                  <input
                    required
                    className="form-control"
                    placeholder="e.g., Tokyo Winter Adventure"
                    value={newTripForm.name}
                    onChange={(e) => setNewTripForm({ ...newTripForm, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Destination *</label>
                  <input
                    required
                    className="form-control"
                    placeholder="e.g., Tokyo, Japan"
                    value={newTripForm.destination}
                    onChange={(e) => setNewTripForm({ ...newTripForm, destination: e.target.value })}
                  />
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Start Date</label>
                    <input
                      type="date"
                      className="form-control"
                      value={newTripForm.startDate}
                      onChange={(e) => setNewTripForm({ ...newTripForm, startDate: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>End Date</label>
                    <input
                      type="date"
                      className="form-control"
                      value={newTripForm.endDate}
                      onChange={(e) => setNewTripForm({ ...newTripForm, endDate: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Total Budget</label>
                    <input
                      type="number"
                      min="0"
                      className="form-control"
                      value={newTripForm.totalBudget}
                      onChange={(e) => setNewTripForm({ ...newTripForm, totalBudget: Number(e.target.value) })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Currency</label>
                    <select
                      className="form-control"
                      value={newTripForm.currency}
                      onChange={(e) => setNewTripForm({ ...newTripForm, currency: e.target.value })}
                    >
                      <option>USD</option>
                      <option>INR</option>
                      <option>EUR</option>
                      <option>GBP</option>
                    </select>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '12px' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setShowNewTripModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Create Trip</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}