const dns = require('dns');
const mongoose = require('mongoose');

const connectDB = async (uri) => {
  const mongoUri = uri || process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error('MONGODB_URI is not defined in environment variables.');
  }

  // On Windows, Node.js (c-ares) can report only loopback DNS (127.0.0.1), causing mongodb+srv:// SRV lookups to fail with ECONNREFUSED.
  if (
    mongoUri.startsWith('mongodb+srv://') &&
    dns.getServers().every((server) => server === '127.0.0.1' || server === '::1')
  ) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }

  mongoose.set('strictQuery', true);

  const conn = await mongoose.connect(mongoUri);
  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
};

module.exports = connectDB;
