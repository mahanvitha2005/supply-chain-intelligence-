import { priceRepository } from '../repositories/price.repository.js'

/**
 * Market/Price Agent
 * Tracks commodity prices, computes short-horizon volatility, and supplies
 * baseline series to the Simulation Agent.
 */
export const marketAgent = {
  name: 'market_agent',

  async getSnapshot(commodity = 'brent') {
    const latest = await priceRepository.getLatest(commodity)
    const history = await priceRepository.getHistory(commodity)
    const volatility = computeVolatility(history)
    return { commodity, latest, history, volatility }
  }
}

function computeVolatility(series) {
  if (series.length < 2) return 0
  const returns = series.slice(1).map((v, i) => (v - series[i]) / series[i])
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length
  const variance = returns.reduce((a, b) => a + (b - mean) ** 2, 0) / returns.length
  return Number((Math.sqrt(variance) * 100).toFixed(2)) // % stdev
}
