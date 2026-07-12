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
    service: 'rental-service'
  });
});

// GET ALL RENTALS
app.get('/rentals', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM rentals');

    res.json({
      success: true,
      service: 'rental-service',
      data: rows
    });
  } catch (err) {
    console.error('Rental fetch error:', err.message);

    res.status(500).json({
      success: false,
      error: 'Could not load rentals'
    });
  }
});

app.listen(PORT, () => {
  console.log(`HorsePower Rental Service running on port ${PORT}`);
});