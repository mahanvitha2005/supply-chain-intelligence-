import http from 'http'
import { createApp } from './app.js'
import { attachWebSocketGateway } from './websocket/wsGateway.js'
import { config } from './config/index.js'
import { logger } from './utils/logger.js'

const app = createApp()
const server = http.createServer(app)

attachWebSocketGateway(server)

server.listen(config.port, () => {
  logger.info(`Energy Resilience API listening on port ${config.port}`)
  logger.info(`REST base: http://localhost:${config.port}/api`)
  logger.info(`WS channel: ws://localhost:${config.port}/ws`)
})
