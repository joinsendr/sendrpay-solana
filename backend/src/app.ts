import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config, hasCoingeckoKey } from './config.js';
import coingeckoRoutes from './routes/coingecko.routes.js';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: config.corsAllowedOrigins,
  }),
);
app.use(express.json());

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: true,
    legacyHeaders: false,
  }),
);

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    env: config.appEnv,
    solanaNetwork: config.solanaNetwork,
    coingeckoConfigured: hasCoingeckoKey(),
  });
});

app.use('/api/coingecko', coingeckoRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'No such route.' } });
});

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[sendrpay-solana backend] unhandled error:', err);
  res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Something went wrong.' } });
});

export default app;
