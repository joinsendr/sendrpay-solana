import 'dotenv/config';

function parseOrigins(value: string | undefined): string[] {
  if (!value) return ['http://localhost:5173'];
  return value.split(',').map((o) => o.trim()).filter(Boolean);
}

export const config = {
  port: Number(process.env.PORT ?? 4100),
  appEnv: process.env.APP_ENV ?? 'development',
  solanaNetwork: process.env.SOLANA_NETWORK ?? 'devnet',
  solanaRpcUrl: process.env.SOLANA_RPC_URL ?? 'https://api.devnet.solana.com',

  coingeckoApiKey: process.env.COINGECKO_API_KEY ?? '',
  // This project's own key is Pro-tier, so Pro is the default. A Demo-plan
  // key instead needs COINGECKO_API_BASE_URL=https://api.coingecko.com/api/v3
  // and COINGECKO_API_KEY_HEADER=x-cg-demo-api-key in backend/.env.
  coingeckoApiBaseUrl: process.env.COINGECKO_API_BASE_URL ?? 'https://pro-api.coingecko.com/api/v3',
  coingeckoApiKeyHeader: process.env.COINGECKO_API_KEY_HEADER ?? 'x-cg-pro-api-key',

  jupiterApiKey: process.env.JUPITER_API_KEY ?? '',
  jupiterApiBaseUrl: process.env.JUPITER_API_BASE_URL ?? 'https://quote-api.jup.ag/v6',

  corsAllowedOrigins: parseOrigins(process.env.CORS_ALLOWED_ORIGINS),
};

export const hasCoingeckoKey = (): boolean => config.coingeckoApiKey.length > 0;
