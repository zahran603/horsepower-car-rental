const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const logger = require('../config/logger');
const {
  trackRegistration,
  trackLogin
} = require('../config/metrics');

const router = express.Router();

router.post('/register', async (req, res) => {
  const {
    customer_id,
    email,
    password
  } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      error: 'Email and password are required'
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      success: false,
      error: 'Password must contain at least 8 characters'
    });
  }
  
  const selectedRole = 'customer';

  try {
    if (customer_id) {
      const [customerRows] = await db.query(
        'SELECT customer_id FROM customers WHERE customer_id = ?',
        [customer_id]
      );

      if (customerRows.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Customer profile was not found'
        });
      }
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const [result] = await db.query(
      `INSERT INTO auth_users (
        customer_id,
        email,
        password_hash,
        role,
        account_status
      ) VALUES (?, ?, ?, ?, ?)`,
      [
        customer_id || null,
        email,
        passwordHash,
        selectedRole,
        'active'
      ]
    );

    trackRegistration();

    logger.info('New authentication user registered', {
      userId: result.insertId,
      email,
      role: selectedRole
    });

    return res.status(201).json({
      success: true,
      message: 'Authentication account created successfully',
      user_id: result.insertId,
      role: selectedRole
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      logger.warn('Registration failed - duplicate account', {
        email,
        ip: req.ip
      });

      return res.status(409).json({
        success: false,
        error: 'Authentication account already exists'
      });
    }

    logger.error('Authentication registration failed', {
      error: err.message,
      code: err.code,
      email,
      endpoint: req.path
    });

    return res.status(500).json({
      success: false,
      error: 'Could not create authentication account'
    });
  }
});

router.post('/login', async (req, res) => {
  const {
    email,
    password
  } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      error: 'Email and password are required'
    });
  }

  try {
    const [rows] = await db.query(
      `SELECT
        user_id,
        customer_id,
        email,
        password_hash,
        role,
        account_status
       FROM auth_users
       WHERE email = ?`,
      [email]
    );

    if (rows.length === 0) {
      trackLogin(false);

      logger.warn('Login failed - account not found', {
        email,
        ip: req.ip
      });

      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
    }

    const user = rows[0];

    if (user.account_status !== 'active') {
      trackLogin(false);

      logger.warn('Login failed - inactive account', {
        userId: user.user_id,
        email: user.email,
        ip: req.ip
      });

      return res.status(403).json({
        success: false,
        error: 'Authentication account is not active'
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!passwordMatches) {
      trackLogin(false);

      logger.warn('Login failed - invalid password', {
        email: user.email,
        ip: req.ip
      });

      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
    }

    const token = jwt.sign(
      {
        user_id: user.user_id,
        customer_id: user.customer_id,
        email: user.email,
        role: user.role
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || '1h'
      }
    );

    trackLogin(true);

    logger.info('User login successful', {
      userId: user.user_id,
      email: user.email,
      role: user.role
    });

    return res.json({
      success: true,
      message: 'Login successful',
      token_type: 'Bearer',
      expires_in: process.env.JWT_EXPIRES_IN || '1h',
      token
    });
  } catch (err) {
    logger.error('Authentication login failed', {
      error: err.message,
      code: err.code,
      email,
      endpoint: req.path
    });

    return res.status(500).json({
      success: false,
      error: 'Could not complete login'
    });
  }
});

module.exports = router;
