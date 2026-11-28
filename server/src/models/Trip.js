const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  locationName: { type: String, required: true, trim: true },
  address: { type: String, default: '' },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  rating: { type: Number, default: 4.5, min: 0, max: 5 },
  dayNumber: { type: Number, required: true, min: 1 },
  date: { type: String, required: true },
  time: { type: String, default: '10:00' },
  category: {
    type: String,
    enum: ['Sightseeing', 'Food', 'Transport', 'Stay', 'Activity', 'Other'],
    default: 'Sightseeing',
  },
  estimatedCost: { type: Number, default: 0, min: 0 },
  actualCost: { type: Number, default: 0, min: 0 },
  notes: { type: String, default: '' },
});

const travelDocSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  docType: {
    type: String,
    enum: ['Flight', 'Hotel', 'ID/Passport', 'Insurance', 'Ticket', 'Other'],
    default: 'Other',
  },
  referenceNumber: { type: String, default: '' },
  notes: { type: String, default: '' },
});

const packingItemSchema = new mongoose.Schema({
  item: { type: String, required: true, trim: true },
  packed: { type: Boolean, default: false },
});

const tripSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    destination: { type: String, required: true, trim: true },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    totalBudget: { type: Number, required: true, min: 0, default: 1000 },
    currency: { type: String, default: 'USD' },
    activities: [activitySchema],
    travelDocs: [travelDocSchema],
    packingList: [packingItemSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Trip', tripSchema);