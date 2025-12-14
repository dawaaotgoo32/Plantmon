require("dotenv").config();
const { Pool } = require("pg");

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
});

const connectDB = async () => {
  const client = await pool.connect();
  try {
    await client.query(`SET search_path TO plantmon, public;`);
    console.log("PostgreSQL connected ✅ (search_path: plantmon, public)");
  } finally {
    client.release();
  }
};

module.exports = { pool, connectDB };
