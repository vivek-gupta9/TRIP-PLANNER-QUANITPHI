const { searchPlaces } = require('../services/mapsService');

const searchLocation = async (req, res, next) => {
  try {
    const { q } = req.query;
    const results = await searchPlaces(q);
    res.json({ success: true, data: results });
  } catch (err) {
    next(err);
  }
};

module.exports = { searchLocation };