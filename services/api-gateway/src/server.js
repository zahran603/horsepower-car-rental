const express = require('express');
const cors = require('cors');
const {
  createProxyMiddleware
} = require('http-proxy-middleware');

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors());

const SERVICES = {
  vehicle:
    process.env.VEHICLE_SERVICE_URL ||
    'http://vehicle-service:3000',

  customer:
    process.env.CUSTOMER_SERVICE_URL ||
    'http://customer-service:3000',

  rental:
    process.env.RENTAL_SERVICE_URL ||
    'http://rental-service:3000'
};

// API Gateway health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'horsepower-api-gateway',
    port: PORT,
    routes: SERVICES
  });
});

// Vehicle Service proxy
app.use(
  '/api/vehicles',
  createProxyMiddleware({
    target: SERVICES.vehicle,
    changeOrigin: true,
    pathRewrite: {
      '^/': '/vehicles'
    },
    on: {
      error: (err, req, res) => {
        console.error('Vehicle Service proxy error:', err.message);

        if (!res.headersSent) {
          res.status(503).json({
            success: false,
            error: 'Vehicle Service unavailable'
          });
        }
      }
    }
  })
);

// Customer Service proxy
app.use(
  '/api/customers',
  createProxyMiddleware({
    target: SERVICES.customer,
    changeOrigin: true,
    pathRewrite: {
      '^/': '/customers'
    },
    on: {
      error: (err, req, res) => {
        console.error('Customer Service proxy error:', err.message);

        if (!res.headersSent) {
          res.status(503).json({
            success: false,
            error: 'Customer Service unavailable'
          });
        }
      }
    }
  })
);

// Authentication proxy
app.use(
  '/api/auth',
  createProxyMiddleware({
    target: SERVICES.customer,
    changeOrigin: true,
    pathRewrite: {
      '^/': '/auth/'
    },
    on: {
      error: (err, req, res) => {
        console.error(
          'Authentication proxy error:',
          err.message
        );

        if (!res.headersSent) {
          res.status(503).json({
            success: false,
            error: 'Authentication Service unavailable'
          });
        }
      }
    }
  })
);

// Administration proxy
app.use(
  '/api/admin',
  createProxyMiddleware({
    target: SERVICES.customer,
    changeOrigin: true,
    pathRewrite: {
      '^/': '/admin/'
    },
    on: {
      error: (err, req, res) => {
        console.error(
          'Administration proxy error:',
          err.message
        );

        if (!res.headersSent) {
          res.status(503).json({
            success: false,
            error:
              'Administration Service unavailable'
          });
        }
      }
    }
  })
);

// Metrics JSON proxy
app.use(
  '/metrics/json',
  createProxyMiddleware({
    target: SERVICES.customer,
    changeOrigin: true,
    pathRewrite: {
      '^/': '/metrics/json'
    }
  })
);

// Metrics dashboard proxy
app.use(
  '/metrics.html',
  createProxyMiddleware({
    target: SERVICES.customer,
    changeOrigin: true,
    pathRewrite: {
      '^/': '/metrics.html'
    }
  })
);

// Prometheus metrics proxy
app.use(
  '/metrics',
  createProxyMiddleware({
    target: SERVICES.customer,
    changeOrigin: true,
    pathRewrite: {
      '^/': '/metrics'
    }
  })
);

// Rental Service proxy
app.use(
  '/api/rentals',
  createProxyMiddleware({
    target: SERVICES.rental,
    changeOrigin: true,
    pathRewrite: {
      '^/': '/rentals'
    },
    on: {
      error: (err, req, res) => {
        console.error('Rental Service proxy error:', err.message);

        if (!res.headersSent) {
          res.status(503).json({
            success: false,
            error: 'Rental Service unavailable'
          });
        }
      }
    }
  })
);

// Unknown gateway route
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found in HorsePower API Gateway',
    requested_path: req.path,
    available_routes: [
      '/health',
      '/api/vehicles',
      '/api/customers',
      '/api/auth/register',
      '/api/auth/login',
      '/api/admin/users',
      '/api/admin/stats',
      '/metrics',
      '/metrics/json',
      '/metrics.html',
      '/api/rentals'
    ]
  });
});

app.listen(PORT, () => {
  console.log(`HorsePower API Gateway running on port ${PORT}`);
  console.log(`/api/vehicles -> ${SERVICES.vehicle}/vehicles`);
  console.log(`/api/customers -> ${SERVICES.customer}/customers`);
  console.log(`/api/auth -> ${SERVICES.customer}/auth`);
  console.log(`/api/admin -> ${SERVICES.customer}/admin`);
  console.log(`/metrics -> ${SERVICES.customer}/metrics`);
  console.log(`/api/rentals -> ${SERVICES.rental}/rentals`);
});