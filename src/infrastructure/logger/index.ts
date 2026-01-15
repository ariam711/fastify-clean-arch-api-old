import { pino } from 'pino';
import { config } from '../config/index.js';

export const logger = pino({
  level: config.app.isProduction ? 'info' : 'debug',
  transport:
    !config.app.isProduction
      ? {
          target: 'pino-pretty',
          options: {
            colorize: true,
          },
        }
      : undefined,
});
