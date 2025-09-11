// tests/helpers/createApp.js
// Build a minimal Express app wired to your routes for Supertest.
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const apiRouter = require('../../routes');
const errorHandler = require('../../middlewares/errorHandler');
const notFound = require('../../middlewares/notFound');

function createApp() {
  const app = express();
  app.use(helmet());
  app.use(cors({ origin: '*'}));
  app.use(express.json());
  app.use(morgan('dev'));

  app.get('/api/health', (_req, res) => res.json({ ok: true }));
  app.use('/api', apiRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
