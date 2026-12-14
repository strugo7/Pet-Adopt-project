require('dotenv').config({ path: __dirname + '/../.env' });
const mysql = require('mysql2/promise');

// connection details come from the .env file
const pool = mysql.createPool({
  host: process.env.SQL_SERVER_ADDRESS,
  port: process.env.SQL_SERVER_PORT || 3306,
  user: process.env.SQL_SERVER_USERNAME,
  password: process.env.SQL_SERVER_PASSWORD,
  database: process.env.SQL_DATABASE_NAME || 'warmpaws',
  charset: 'utf8mb4'
});

module.exports = pool;
