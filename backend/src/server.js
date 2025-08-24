import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { connectDB } from './utils/mongo.js';
import authRoutes from './routes/auth.js';
import docRoutes from './routes/docs.js';
import { attachCollab } from './realtime/socket.js';

dotenv.config();
const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: (process.env.CORS_ORIGIN?.split(',') || ['*']), credentials: true }
});

app.use(helmet());
app.use(cors({ origin: (process.env.CORS_ORIGIN?.split(',') || ['*']), credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));
app.use(rateLimit({ windowMs: 60*1000, max: 300 }));

app.get('/api/health', (req,res)=>res.json({ ok:true }));
app.use('/api/auth', authRoutes);
app.use('/api/docs', docRoutes);

attachCollab(io);

connectDB().then(() => {
  const PORT = process.env.PORT || 7000;
  httpServer.listen(PORT, () => console.log('API+WS on http://localhost:'+PORT));
}).catch(e=>{ console.error('DB error', e); process.exit(1); });
