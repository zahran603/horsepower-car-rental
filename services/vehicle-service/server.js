const express = require('express');
const cors = require('cors');
const db = require('./db');
const authRoutes = require('./auth');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));
app.use('/api/auth', authRoutes);

// HEALTH CHECK
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'vehicle-service'
  });
});

// GET VEHICLES
app.get('/vehicles', async (req, res) => {
  res.json({
    success: true,
    service: 'vehicle-service',
    message: 'Vehicle endpoint is available'
  });
});

app.listen(PORT, () => {
  console.log(`HorsePower Vehicle Service running on port ${PORT}`);
});