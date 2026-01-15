import { cleanEnv, port, str, url } from 'envalid';

const env = cleanEnv(process.env, {
  // Application
  APP_ENV: str({
    choices: ['development', 'test', 'production', 'staging'],
    default: 'development',
    desc: 'Application environment environment (overrides NODE_ENV if set)',
  }),
  API_PORT: port({
    default: 3000,
    desc: 'Port for the API server to listen on',
  }),

  // Database (MongoDB)
  DB_MONGO_URI: url({
    desc: 'Connection string for MongoDB (e.g. mongodb://user:pass@host:port/db)',
    example: 'mongodb://localhost:27017/clean-arch-api',
  }),
  DB_MONGO_NAME: str({
    default: 'clean-arch-api',
    desc: 'Name of the MongoDB database to use',
  }),
});

export const config = {
  app: {
    env: env.APP_ENV,
    port: env.API_PORT,
    isProduction: env.APP_ENV === 'production',
    isDevelopment: env.APP_ENV === 'development',
    isTest: env.APP_ENV === 'test',
  },
  db: {
    mongo: {
      uri: env.DB_MONGO_URI,
      name: env.DB_MONGO_NAME,
    },
  },
};
