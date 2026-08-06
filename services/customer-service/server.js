const express = require('express');
const cors = require('cors');
const db = require('./db');
const logger = require('./config/logger');
const morganMiddleware = require('./config/morganLogger');
const {
  metricsMiddleware,
  getMetrics,
  getMetricsJSON
} = require('./config/metrics');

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
app.use(morganMiddleware);
app.use(metricsMiddleware);
app.use('/auth', authRoutes);
app.use(express.static('public'));



// PROMETHEUS METRICS
app.get('/metrics', async (req, res) => {
  try {
    res.set(
      'Content-Type',
      'text/plain; version=0.0.4; charset=utf-8'
    );

    res.send(await getMetrics());
  } catch (err) {
    logger.error('Metrics export failed', {
      error: err.message,
      endpoint: req.path
    });

    res.status(500).json({
      success: false,
      error: 'Could not export performance metrics'
    });
  }
});

// METRICS FOR CHART.JS DASHBOARD
app.get('/metrics/json', async (req, res) => {
  try {
    res.json(await getMetricsJSON());
  } catch (err) {
    logger.error('Metrics JSON export failed', {
      error: err.message,
      endpoint: req.path
    });

    res.status(500).json({
      success: false,
      error: 'Could not export dashboard metrics'
    });
  }
});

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
    logger.error('Customer fetch failed', {
      error: err.message,
      code: err.code,
      endpoint: req.path
    });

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

    logger.error('Customer creation failed', {
      error: err.message,
      code: err.code,
      endpoint: req.path
    });

    res.status(500).json({
      success: false,
      error: 'Could not create customer profile'
    });
  }
});


// ADMIN: LIST AUTHENTICATION USERS
app.get(
  '/admin/users',
  authenticateToken,
  authorizeRoles('admin'),
  async (req, res) => {
    try {
      const [rows] = await db.query(
        `SELECT
          user_id,
          customer_id,
          email,
          role,
          account_status,
          created_at
         FROM auth_users
         ORDER BY user_id`
      );

      res.json({
        success: true,
        service: 'customer-service',
        requested_by: req.user.email,
        data: rows
      });
    } catch (err) {
      logger.error('Admin user fetch failed', {
        error: err.message,
        code: err.code,
        endpoint: req.path
      });

      res.status(500).json({
        success: false,
        error:
          'Could not load authentication users'
      });
    }
  }
);

// ADMIN: VIEW ROLE AND CUSTOMER STATISTICS
app.get(
  '/admin/stats',
  authenticateToken,
  authorizeRoles('admin'),
  async (req, res) => {
    try {
      const [rows] = await db.query(
        `SELECT
          (SELECT COUNT(*) FROM auth_users)
            AS total_users,
          (SELECT COUNT(*) FROM auth_users
            WHERE role = 'customer')
            AS customer_count,
          (SELECT COUNT(*) FROM auth_users
            WHERE role = 'staff')
            AS staff_count,
          (SELECT COUNT(*) FROM auth_users
            WHERE role = 'admin')
            AS admin_count,
          (SELECT COUNT(*) FROM customers)
            AS total_customer_profiles`
      );

      res.json({
        success: true,
        service: 'customer-service',
        requested_by: req.user.email,
        stats: rows[0]
      });
    } catch (err) {
      logger.error('Admin statistics query failed', {
        error: err.message,
        code: err.code,
        endpoint: req.path
      });

      res.status(500).json({
        success: false,
        error:
          'Could not load administration statistics'
      });
    }
  }
);

app.listen(PORT, () => {
  logger.info(
    `HorsePower Customer Service running on port ${PORT}`
  );
});
