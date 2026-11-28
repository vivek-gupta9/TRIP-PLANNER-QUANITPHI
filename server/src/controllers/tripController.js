const Trip = require('../models/Trip');
const { calculateTripBudget } = require('../services/budgetService');
const { generateSmartPackingList } = require('../services/chatbotService');

const formatTripWithBudget = (tripDoc) => {
  const tripObj = tripDoc.toObject ? tripDoc.toObject() : tripDoc;
  return {
    ...tripObj,
    budgetSummary: calculateTripBudget(tripObj),
  };
};

// GET /api/trips — fetch all trips (seeds a sample trip if DB is empty)
const getTrips = async (req, res, next) => {
  try {
    let trips = await Trip.find().sort({ createdAt: -1 });

    if (trips.length === 0) {
      const sampleTrip = await Trip.create({
        name: 'Paris Autumn Escape',
        destination: 'Paris, France',
        startDate: '2026-12-05',
        endDate: '2026-12-08',
        totalBudget: 1500,
        currency: 'USD',
        activities: [
          {
            title: 'Eiffel Tower Summit Visit',
            locationName: 'Eiffel Tower',
            address: 'Champ de Mars, 5 Av. Anatole France, 75007 Paris',
            lat: 48.8584,
            lng: 2.2945,
            rating: 4.8,
            dayNumber: 1,
            date: '2026-12-05',
            time: '10:00',
            category: 'Sightseeing',
            estimatedCost: 120,
            actualCost: 110,
            notes: 'Book skip-the-line tickets in advance.',
          },
          {
            title: 'Dinner at Le Jules Verne',
            locationName: 'Le Jules Verne',
            address: 'Avenue Gustave Eiffel, 75007 Paris',
            lat: 48.8583,
            lng: 2.2944,
            rating: 4.7,
            dayNumber: 1,
            date: '2026-12-05',
            time: '19:30',
            category: 'Food',
            estimatedCost: 220,
            actualCost: 240,
            notes: 'Smart casual dress code required.',
          },
          {
            title: 'Louvre Museum Guided Tour',
            locationName: 'Louvre Museum',
            address: 'Rue de Rivoli, 75001 Paris',
            lat: 48.8606,
            lng: 2.3376,
            rating: 4.9,
            dayNumber: 2,
            date: '2026-12-06',
            time: '11:00',
            category: 'Sightseeing',
            estimatedCost: 85,
            actualCost: 0,
            notes: 'Start from the Richelieu Wing to avoid crowds.',
          },
        ],
        travelDocs: [
          {
            title: 'Round-trip Flight (AF 225)',
            docType: 'Flight',
            referenceNumber: 'PNR-9X4K2L',
            notes: 'Terminal 2E — Boarding 08:15 AM',
          },
          {
            title: 'Hotel Le Marais Boutique',
            docType: 'Hotel',
            referenceNumber: 'HTL-77281',
            notes: 'Check-in 2:00 PM, breakfast included.',
          },
        ],
        packingList: [
          { item: 'Passport & Schengen Visa', packed: true },
          { item: 'Universal Power Adapter (Type E)', packed: false },
          { item: 'Comfortable Walking Shoes', packed: true },
        ],
      });
      trips = [sampleTrip];
    }

    res.json({ success: true, data: trips.map(formatTripWithBudget) });
  } catch (err) {
    next(err);
  }
};

// POST /api/trips — create a new trip
const createTrip = async (req, res, next) => {
  try {
    const { name, destination, startDate, endDate, totalBudget, currency } = req.body;
    if (!name || !destination || !startDate || !endDate) {
      res.status(400);
      throw new Error('Name, destination, start date, and end date are required.');
    }

    const trip = await Trip.create({
      name,
      destination,
      startDate,
      endDate,
      totalBudget: Number(totalBudget) || 1000,
      currency: currency || 'USD',
    });

    res.status(201).json({ success: true, data: formatTripWithBudget(trip) });
  } catch (err) {
    next(err);
  }
};

// PUT /api/trips/:id/budget — update total trip budget
const updateTripBudget = async (req, res, next) => {
  try {
    const { totalBudget } = req.body;
    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      res.status(404);
      throw new Error('Trip not found');
    }

    trip.totalBudget = Math.max(0, Number(totalBudget) || 0);
    await trip.save();

    res.json({ success: true, data: formatTripWithBudget(trip) });
  } catch (err) {
    next(err);
  }
};

// POST /api/trips/:id/activities — add activity to itinerary
const addActivity = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      res.status(404);
      throw new Error('Trip not found');
    }

    const { title, locationName, lat, lng, dayNumber, date } = req.body;
    if (!title || !locationName || lat === undefined || lng === undefined) {
      res.status(400);
      throw new Error('Title, locationName, lat, and lng are required.');
    }

    trip.activities.push({
      ...req.body,
      dayNumber: Number(dayNumber) || 1,
      date: date || trip.startDate,
      estimatedCost: Number(req.body.estimatedCost) || 0,
      actualCost: Number(req.body.actualCost) || 0,
      rating: Number(req.body.rating) || 4.5,
    });

    // Keep activities sorted chronologically by dayNumber & time
    trip.activities.sort((a, b) =>
      a.dayNumber !== b.dayNumber
        ? a.dayNumber - b.dayNumber
        : (a.time || '').localeCompare(b.time || '')
    );

    await trip.save();
    res.status(201).json({ success: true, data: formatTripWithBudget(trip) });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/trips/:id/activities/:activityId — update activity (notes, actualCost, etc.)
const updateActivity = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      res.status(404);
      throw new Error('Trip not found');
    }

    const activity = trip.activities.id(req.params.activityId);
    if (!activity) {
      res.status(404);
      throw new Error('Activity not found');
    }

    const fields = ['title', 'notes', 'estimatedCost', 'actualCost', 'dayNumber', 'time', 'category', 'rating'];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) {
        activity[f] = ['estimatedCost', 'actualCost', 'dayNumber', 'rating'].includes(f)
          ? Number(req.body[f])
          : req.body[f];
      }
    });

    await trip.save();
    res.json({ success: true, data: formatTripWithBudget(trip) });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/trips/:id/activities/:activityId
const deleteActivity = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      res.status(404);
      throw new Error('Trip not found');
    }

    trip.activities.pull(req.params.activityId);
    await trip.save();
    res.json({ success: true, data: formatTripWithBudget(trip) });
  } catch (err) {
    next(err);
  }
};

// POST /api/trips/:id/docs — add travel document
const addTravelDoc = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      res.status(404);
      throw new Error('Trip not found');
    }

    trip.travelDocs.push(req.body);
    await trip.save();
    res.status(201).json({ success: true, data: formatTripWithBudget(trip) });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/trips/:id/docs/:docId
const deleteTravelDoc = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      res.status(404);
      throw new Error('Trip not found');
    }

    trip.travelDocs.pull(req.params.docId);
    await trip.save();
    res.json({ success: true, data: formatTripWithBudget(trip) });
  } catch (err) {
    next(err);
  }
};

// POST /api/trips/:id/packing/generate — auto-generate smart packing list
const generatePacking = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      res.status(404);
      throw new Error('Trip not found');
    }

    const generated = generateSmartPackingList(trip);
    const existingNames = new Set(trip.packingList.map((i) => i.item.toLowerCase()));
    generated.forEach((g) => {
      if (!existingNames.has(g.item.toLowerCase())) {
        trip.packingList.push(g);
      }
    });

    await trip.save();
    res.json({ success: true, data: formatTripWithBudget(trip) });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/trips/:id/packing/:itemId — toggle packed status
const togglePackingItem = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      res.status(404);
      throw new Error('Trip not found');
    }

    const item = trip.packingList.id(req.params.itemId);
    if (!item) {
      res.status(404);
      throw new Error('Packing item not found');
    }

    item.packed = !item.packed;
    await trip.save();
    res.json({ success: true, data: formatTripWithBudget(trip) });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getTrips,
  createTrip,
  updateTripBudget,
  addActivity,
  updateActivity,
  deleteActivity,
  addTravelDoc,
  deleteTravelDoc,
  generatePacking,
  togglePackingItem,
};