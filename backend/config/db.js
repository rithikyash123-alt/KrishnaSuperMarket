// config/db.js
// Centralized Prisma Client connection for Sri Krishna Super Market

require("dotenv").config();

const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");

// Configure the PostgreSQL adapter using the DATABASE_URL from .env
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

// Initialize Prisma Client with the database adapter
const prisma = new PrismaClient({
  adapter,
});

module.exports = prisma;
