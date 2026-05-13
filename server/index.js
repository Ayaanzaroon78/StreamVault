import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import connectDB from './config/db.js';
import authRoutes from './routes/auth.js';
import myListRoutes from './routes/myList.js';
import userRoutes from './routes/user.js';

dotenv.config();

const app = express();
const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173';

app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'streamvault-api' });
});

app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    return next();
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Database connection failed' });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/mylist', myListRoutes);
app.use('/api/user', userRoutes);

app.use('/api/*', (req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

const PORT = process.env.PORT || 5000;

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`StreamVault API running on port ${PORT}`);
  });
}

export default app;
