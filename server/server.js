import mongoose from 'mongoose';
import { connect, createApp } from './app.js';

await connect();
const server = createApp().listen(
  Number(process.env.PORT || 3000),
  process.env.HOST || '127.0.0.1',
);
process.once('SIGTERM', () => server.close(() => void mongoose.disconnect()));
