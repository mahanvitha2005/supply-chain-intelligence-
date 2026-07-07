import 'dotenv/config'

export const config = {
  env: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 4000),
  anthropicApiKey: process.env.ANTHROPIC_API_KEY ?? '',
  db: {
    url: process.env.DATABASE_URL ?? ''
  },
  neo4j: {
    uri: process.env.NEO4J_URI ?? '',
    user: process.env.NEO4J_USER ?? '',
    password: process.env.NEO4J_PASSWORD ?? ''
  },
  redisUrl: process.env.REDIS_URL ?? '',
  feeds: {
    newsApiKey: process.env.NEWS_API_KEY ?? '',
    eiaApiKey: process.env.EIA_API_KEY ?? ''
  }
}
