const mongoose = require('mongoose');
require('./travlr');

const dbURI = process.env.MONGODB_URI ||
  'mongodb://' + (process.env.DB_HOST || '127.0.0.1') + '/travlr';

function connect() {
  return mongoose.connect(dbURI, { serverSelectionTimeoutMS: 5000 });
}

mongoose.connection.on('connected', () => console.log('Mongoose connected'));
mongoose.connection.on('error', error => console.error('Mongoose connection error:', error.message));
mongoose.connection.on('disconnected', () => console.log('Mongoose disconnected'));

async function shutdown() {
  await mongoose.disconnect();
  process.exit(0);
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);

module.exports = { connect, mongoose };
