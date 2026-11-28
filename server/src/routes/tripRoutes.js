const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/tripController');

router.get('/', getTrips);
router.post('/', createTrip);
router.put('/:id/budget', updateTripBudget);

router.post('/:id/activities', addActivity);
router.patch('/:id/activities/:activityId', updateActivity);
router.delete('/:id/activities/:activityId', deleteActivity);

router.post('/:id/docs', addTravelDoc);
router.delete('/:id/docs/:docId', deleteTravelDoc);

router.post('/:id/packing/generate', generatePacking);
router.patch('/:id/packing/:itemId', togglePackingItem);

module.exports = router;