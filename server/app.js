import express from 'express';
import mongoose from 'mongoose';

const products = [
  { sku: 'arc', name: 'Arc desk lamp', price: 48 },
  { sku: 'fold', name: 'Fold notebook', price: 12 },
  { sku: 'loop', name: 'Loop pen tray', price: 24 },
];
const voteSchema = new mongoose.Schema(
  {
    sku: { type: String, unique: true, required: true },
    count: { type: Number, default: 0 },
  },
  { versionKey: false },
);
const Vote = mongoose.model('Vote', voteSchema);
export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1kb' }));
  app.get('/api/health', async (_req, res) => {
    await mongoose.connection.db.admin().ping();
    res.json({ database: 'connected' });
  });
  app.get('/api/products', async (_req, res) => {
    const rows = await Vote.find().lean();
    res
      .set('Cache-Control', 'no-store')
      .json(products.map((p) => ({ ...p, votes: rows.find((r) => r.sku === p.sku)?.count ?? 0 })));
  });
  app.post('/api/votes', async (req, res) => {
    const sku = req.body?.sku;
    if (!products.some((p) => p.sku === sku)) return res.sendStatus(400);
    const vote = await Vote.findOneAndUpdate(
      { sku },
      { $inc: { count: 1 } },
      { upsert: true, returnDocument: 'after' },
    );
    res.status(201).json({ sku, votes: vote.count });
  });
  app.use((_err, _req, res, _next) => res.status(503).json({ error: 'Service unavailable' }));
  return app;
}
export async function connect() {
  if (!process.env.MONGODB_URI) throw Error('MONGODB_URI is required');
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  await Vote.init();
}
