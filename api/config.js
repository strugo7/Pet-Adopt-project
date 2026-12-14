// Loads settings from the .env file in the project root (one level above api/).
// Connection details are never hard-coded: they come only from environment variables.
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });

// Stop at startup with a clear message if a required variable is missing
const REQUIRED = ['SQL_SERVER_ADDRESS', 'SQL_SERVER_USERNAME', 'SQL_SERVER_PASSWORD'];
const missing = REQUIRED.filter((name) => !process.env[name]);
if (missing.length) {
  throw new Error('Missing environment variables in .env: ' + missing.join(', '));
}

module.exports = {
  port: Number(process.env.PORT) || 3000,
  db: {
    host: process.env.SQL_SERVER_ADDRESS,
    port: Number(process.env.SQL_SERVER_PORT) || 3306,
    user: process.env.SQL_SERVER_USERNAME,
    password: process.env.SQL_SERVER_PASSWORD,
    database: process.env.SQL_DATABASE_NAME || 'warmpaws'
  }
};
