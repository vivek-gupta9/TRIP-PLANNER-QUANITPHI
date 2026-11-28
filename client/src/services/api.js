import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Trips
export const fetchTrips = () => api.get('/trips');
export const getTripById = (id) => api.get(`/trips/${id}`);
export const createTrip = (tripData) => api.post('/trips', tripData);
export const updateTripBudget = (id, budgetData) =>
  api.put(`/trips/${id}/budget`, budgetData);
export const deleteTrip = (id) => api.delete(`/trips/${id}`);

// Activities
export const addActivity = (tripId, activityData) =>
  api.post(`/trips/${tripId}/activities`, activityData);
export const updateActivity = (tripId, activityId, activityData) =>
  api.patch(`/trips/${tripId}/activities/${activityId}`, activityData);
export const deleteActivity = (tripId, activityId) =>
  api.delete(`/trips/${tripId}/activities/${activityId}`);

// Travel Docs Checklist
export const addTravelDoc = (tripId, docData) =>
  api.post(`/trips/${tripId}/docs`, docData);
export const deleteTravelDoc = (tripId, docId) =>
  api.delete(`/trips/${tripId}/docs/${docId}`);

// Packing List
export const generatePackingList = (tripId, payload = {}) =>
  api.post(`/trips/${tripId}/packing/generate`, payload);
export const togglePackingItem = (tripId, itemId, payload = {}) =>
  api.patch(`/trips/${tripId}/packing/${itemId}`, payload);

// Places Search
export const searchPlaces = (query) =>
  api.get('/places/search', { params: { query } });

// Travel Chatbot
export const sendChatMessage = (message, tripId) =>
  api.post('/chat', { message, tripId });

export default api;