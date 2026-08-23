// 1️⃣ Initialize Elastic APM agent FIRST, before any other imports
require('elastic-apm-node').start({
  serviceName: process.env.ELASTIC_APM_SERVICE_NAME || 'node-app',   // Service name
  serverUrl: process.env.ELASTIC_APM_SERVER_URL || 'http://quickstart-apm-http.elastic-system.svc:8200', // APM server URL
  secretToken: process.env.ELASTIC_APM_SECRET_TOKEN,                 // Injected from K8s secret
  environment: process.env.ELASTIC_APM_ENVIRONMENT || 'production'  // Environment
});

const express = require('express');
const pino = require('pino');

const app = express();

// Configure logger
const logger = pino({
  level: 'info',
  timestamp: () => `,"time":"${new Date().toISOString()}"`
});

// Example logs
logger.info('hello elastic world');
logger.info('This is some great stuff');
logger.info('Some more entries for our logging');
logger.info('another line');
logger.info('This never stops');
logger.info('Logging logging all the way');
logger.info('I think this is enough');
logger.info('nope, one more!');

// ✅ Add a route so requests generate traces
app.get('/', (req, res) => {
  logger.info('Handling GET /');
  res.send('Hello from Node app with Elastic APM!');
});

// Start server
app.listen(3000, () => {
  logger.info("Node app listening on port 3000!");
});
