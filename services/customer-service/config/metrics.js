const promClient = require('prom-client');

// Separate registry for HorsePower Customer Service metrics
const register = new promClient.Registry();

// Default Node.js metrics:
// CPU, memory, garbage collection, and event-loop information
promClient.collectDefaultMetrics({
  register,
  prefix: 'horsepower_customer_'
});

// Total HTTP requests
const httpRequestsTotal = new promClient.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests received',
  labelNames: [
    'method',
    'route',
    'status_code'
  ],
  registers: [register]
});

// Requests currently being processed
const activeRequests = new promClient.Gauge({
  name: 'http_requests_active',
  help: 'Number of HTTP requests currently being processed',
  registers: [register]
});

// HTTP response-time distribution
const httpRequestDuration = new promClient.Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: [
    'method',
    'route',
    'status_code'
  ],
  buckets: [
    0.01,
    0.05,
    0.1,
    0.3,
    0.5,
    1,
    2,
    5
  ],
  registers: [register]
});

// Successful customer authentication registrations
const userRegistrationsTotal = new promClient.Counter({
  name: 'user_registrations_total',
  help: 'Total number of authentication registrations',
  registers: [register]
});

// Successful and failed login attempts
const userLoginsTotal = new promClient.Counter({
  name: 'user_logins_total',
  help: 'Total number of login attempts',
  labelNames: ['status'],
  registers: [register]
});

function metricsMiddleware(req, res, next) {
  activeRequests.inc();

  const startTime = process.hrtime.bigint();

  res.on('finish', () => {
    activeRequests.dec();

    const endTime = process.hrtime.bigint();

    const duration =
      Number(endTime - startTime) / 1_000_000_000;

    const route = req.route
      ? `${req.baseUrl || ''}${req.route.path}`
      : req.path;

    const labels = {
      method: req.method,
      route,
      status_code: String(res.statusCode)
    };

    httpRequestsTotal.inc(labels);
    httpRequestDuration.observe(labels, duration);
  });

  next();
}

function trackRegistration() {
  userRegistrationsTotal.inc();
}

function trackLogin(success) {
  userLoginsTotal.inc({
    status: success ? 'success' : 'failure'
  });
}

async function getMetrics() {
  return register.metrics();
}

async function getMetricsJSON() {
  return register.getMetricsAsJSON();
}

module.exports = {
  metricsMiddleware,
  trackRegistration,
  trackLogin,
  getMetrics,
  getMetricsJSON
};
