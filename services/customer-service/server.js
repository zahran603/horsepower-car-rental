const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

const {
  authorizeRoles
} = require('./middleware/authorize');

const authRoutes = require('./routes/auth');
const {
  authenticateToken
} = require('./middleware/auth');

app.use(cors());
app.use(express.json());
app.use('/auth', authRoutes);
app.use(express.static('public'));

// HEALTH CHECK
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'customer-service'
  });
});

// GET ALL CUSTOMERS
app.get('/customers', authenticateToken, authorizeRoles('staff', 'admin'), async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM customers ORDER BY customer_id'
    );

    res.json({
      success: true,
      service: 'customer-service',
      data: rows
    });
  } catch (err) {
    console.error('Customer fetch error:', err.message);

    res.status(500).json({
      success: false,
      error: 'Could not load customers'
    });
  }
});

// CREATE CUSTOMER
app.post('/customers', async (req, res) => {
  const {
    full_name,
    email,
    phone,
    driving_license_number
  } = req.body;

  if (!full_name || !email || !driving_license_number) {
    return res.status(400).json({
      success: false,
      error: 'Full name, email, and driving licence number are required'
    });
  }

  try {
    const [latestRows] = await db.query(
      `SELECT customer_id
       FROM customers
       ORDER BY customer_id DESC
       LIMIT 1`
    );

    let nextNumber = 1;

    if (latestRows.length > 0) {
      const currentNumber = Number(
        latestRows[0].customer_id.replace('CUS-', '')
      );

      if (Number.isInteger(currentNumber)) {
        nextNumber = currentNumber + 1;
      }
    }

    const customerId = `CUS-${String(nextNumber).padStart(3, '0')}`;

    await db.query(
      `INSERT INTO customers (
        customer_id,
        full_name,
        email,
        phone,
        driving_license_number,
        customer_status
      ) VALUES (?, ?, ?, ?, ?, ?)`,
      [
        customerId,
        full_name,
        email,
        phone || null,
        driving_license_number,
        'active'
      ]
    );

    res.status(201).json({
      success: true,
      service: 'customer-service',
      message: 'Customer profile created successfully',
      customer_id: customerId
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        error: 'Email or driving licence number already exists'
      });
    }

    console.error('Customer creation error:', err.message);

    res.status(500).json({
      success: false,
      error: 'Could not create customer profile'
    });
  }
});

app.listen(PORT, () => {
  console.log(`HorsePower Customer Service running on port ${PORT}`);
});
