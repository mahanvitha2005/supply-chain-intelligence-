const levelColor = { info: '\x1b[36m', warn: '\x1b[33m', error: '\x1b[31m' }
const reset = '\x1b[0m'

function log(level, message, meta) {
  const ts = new Date().toISOString()
  const color = levelColor[level] ?? ''
  console.log(`${color}[${ts}] ${level.toUpperCase()}${reset} ${message}`, meta ?? '')
}

export const logger = {
  info: (msg, meta) => log('info', msg, meta),
  warn: (msg, meta) => log('warn', msg, meta),
  error: (msg, meta) => log('error', msg, meta)
}
