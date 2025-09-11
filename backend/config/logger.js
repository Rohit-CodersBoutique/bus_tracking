// config/logger.js
// Simple pino logger with pretty printing in development.
// If you prefer console.* only, you can replace this with plain console.
const pino = require('pino');

const isProd = process.env.NODE_ENV === 'production';

const logger = isProd
  ? pino({ level: process.env.LOG_LEVEL || 'info' })
  : pino({
      level: process.env.LOG_LEVEL || 'debug',
      transport: {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'SYS:standard',
          ignore: 'pid,hostname'
        }
      }
    });

module.exports = logger;
