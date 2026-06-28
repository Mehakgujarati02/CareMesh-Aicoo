import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { initDatabase } from './db/database';
import { agentsRouter } from './routes/agents';
import { workflowRouter } from './routes/workflow';

initDatabase();

const app = express();
const PORT = parseInt(process.env.PORT ?? '3001', 10);
const CORS_ORIGIN = process.env.CORS_ORIGIN ?? 'http://localhost:5173';

app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'CareMesh AI',
    coordination: 'Aicoo',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/agents', agentsRouter);
app.use('/api/workflows', workflowRouter);

app.listen(PORT, () => {
  console.log(`🏥 CareMesh AI backend running on http://localhost:${PORT}`);
  console.log(`🔗 Aicoo mode: ${process.env.AICOO_MODE ?? 'mock'}`);
});
