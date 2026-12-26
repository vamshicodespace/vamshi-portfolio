const dns = require('dns');
const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = (process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/vamshi_portfolio').trim();

  if (!uri.startsWith('mongodb://') && !uri.startsWith('mongodb+srv://')) {
    throw new Error(
      'Invalid MONGODB_URI in server/.env: connection string must start with "mongodb://" or "mongodb+srv://".'
    );
  }

  mongoose.set('strictQuery', true);

  let conn;
  try {
    conn = await mongoose.connect(uri);
  } catch (err) {
    // On Windows, Node's c-ares resolver can default to 127.0.0.1 and fail SRV lookups
    if (
      uri.startsWith('mongodb+srv://') &&
      (err.code === 'ECONNREFUSED' || String(err.message).includes('querySrv ECONNREFUSED'))
    ) {
      console.warn('SRV DNS lookup refused by default resolver; retrying with public DNS (8.8.8.8, 1.1.1.1)...');
      dns.setServers(['8.8.8.8', '1.1.1.1']);
      conn = await mongoose.connect(uri);
    } else {
      throw err;
    }
  }

  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
};

module.exports = connectDB;
