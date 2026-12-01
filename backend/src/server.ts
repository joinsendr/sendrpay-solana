import app from './app.js';
import { config, hasCoingeckoKey } from './config.js';

app.listen(config.port, () => {
  console.log(`sendrpay-solana backend listening on :${config.port} (${config.appEnv})`);
  if (!hasCoingeckoKey()) {
    console.warn('COINGECKO_API_KEY not set — /api/coingecko/* will serve labelled Demo Mode data.');
  }
});
