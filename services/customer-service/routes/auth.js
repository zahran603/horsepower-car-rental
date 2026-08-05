const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');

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

    return res.status(201).json({
      success: true,
      message: 'Authentication account created successfully',
      user_id: result.insertId,
      role: selectedRole
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        error: 'Authentication account already exists'
      });
    }

    console.error('Authentication registration error:', err.message);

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
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
    }

    const user = rows[0];

    if (user.account_status !== 'active') {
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

    return res.json({
      success: true,
      message: 'Login successful',
      token_type: 'Bearer',
      expires_in: process.env.JWT_EXPIRES_IN || '1h',
      token
    });
  } catch (err) {
    console.error('Authentication login error:', err.message);

    return res.status(500).json({
      success: false,
      error: 'Could not complete login'
    });
  }
});

module.exports = router;
