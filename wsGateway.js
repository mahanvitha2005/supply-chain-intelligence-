import { WebSocketServer } from 'ws'
import { logger } from '../utils/logger.js'
import { riskRepository } from '../repositories/risk.repository.js'

/**
 * Live channel used by the dashboard for `risk:update`, `news:new`,
 * `price:tick`, and `simulation:progress` events. In production these
 * messages are published by the ingestion workers via Redis Pub/Sub and
 * fanned out here; a lightweight interval stands in for that during local
 * development so the frontend has something to subscribe to.
 */
export function attachWebSocketGateway(server) {
  const wss = new WebSocketServer({ server, path: '/ws' })

  wss.on('connection', (ws) => {
    logger.info('WS client connected')
    ws.send(JSON.stringify({ channel: 'connection', payload: { status: 'connected' } }))

    ws.on('close', () => logger.info('WS client disconnected'))
  })

  const interval = setInterval(async () => {
    if (!wss.clients.size) return
    const risk = await riskRepository.getCurrentComposite()
    const message = JSON.stringify({ channel: 'risk:update', payload: risk })
    wss.clients.forEach((client) => {
      if (client.readyState === client.OPEN) client.send(message)
    })
  }, 15000)

  wss.on('close', () => clearInterval(interval))

  return wss
}
