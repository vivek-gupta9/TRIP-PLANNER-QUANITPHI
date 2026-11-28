require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./src/config/db');
const errorHandler = require('./src/middleware/errorHandler');

const tripRoutes = require('./src/routes/tripRoutes');
const placesRoutes = require('./src/routes/placesRoutes');
const chatRoutes = require('./src/routes/chatRoutes');

const app = express();
connectDB();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Travel Planner API running' });
});

app.use('/api/trips', tripRoutes);
app.use('/api/places', placesRoutes);
app.use('/api/chat', chatRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));