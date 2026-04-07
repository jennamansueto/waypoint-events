import express from 'express';
import webhookRoutes from './routes/webhooks';
import healthRoutes from './routes/health';

const app = express();

app.use(express.json());

app.use('/', healthRoutes);
app.use('/', webhookRoutes);

export default app;
