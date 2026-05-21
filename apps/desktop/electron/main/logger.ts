import pino from 'pino'
import pretty from 'pino-pretty'

// eslint-disable-next-line turbo/no-undeclared-env-vars
const isProduction = process.env.NODE_ENV === 'production'

const stream = isProduction
  ? pino.destination()
  : pretty({
      colorize: true
    })

const baseLogger = pino(
  {
    level: import.meta.env.MAIN_VITE_PINO_LOG_LEVEL || 'info',
    enabled: !(import.meta.env.MAIN_VITE_LOG_ENABLED === 'false')
    // ...prettyLogs
  },
  // TODO: look at using file stream for production stored in AppData
  stream
)
 

// baseLogger
export const logger = baseLogger
