const Trip = require('../models/Trip');
const { generateChatResponse } = require('../services/chatbotService');

const chatWithAssistant = async (req, res, next) => {
  try {
    const { tripId, message } = req.body;
    const trip = await Trip.findById(tripId);
    if (!trip) {
      res.status(404);
      throw new Error('Trip not found');
    }

    const response = generateChatResponse(message, trip);
    res.json({ success: true, data: response });
  } catch (err) {
    next(err);
  }
};

module.exports = { chatWithAssistant };