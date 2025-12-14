const { Sequelize } = require("sequelize");
require("dotenv").config();

const schema = process.env.DB_SCHEMA || "public";

const sequelize = new Sequelize(
  process.env.DB_NAME,       
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    dialect: "postgres",
    logging: false,
    dialectOptions:
      process.env.DB_SSL === "true"
        ? { ssl: { require: true, rejectUnauthorized: false } }
        : {},
    define: {
      schema,                 
      underscored: true,
    },
  }
);

module.exports = sequelize;