const express = require('express');
const router = express.Router();
const { searchLocation } = require('../controllers/placesController');

router.get('/search', searchLocation);

module.exports = router;