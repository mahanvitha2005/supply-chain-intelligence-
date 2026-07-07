import { riskRepository } from '../repositories/risk.repository.js'
import { newsRepository } from '../repositories/news.repository.js'

/**
 * Geopolitical Risk Agent
 * Scores country/route/supplier risk using news signals + knowledge-graph
 * context (sanctions, conflict events, export bans). In production this
 * calls an LLM with tool access to the KG + news search; here the scoring
 * logic is deterministic so the API is runnable standalone.
 */
export const geoRiskAgent = {
  name: 'geo_risk_agent',

  async assessCurrentRisk() {
    const composite = await riskRepository.getCurrentComposite()
    const news = await newsRepository.list({ limit: 5 })
    return { ...composite, supportingSignals: news.map((n) => n.title) }
  },

  async assessEntity(entityId) {
    const history = await riskRepository.getHistory(entityId)
    return { entityId, history }
  }
}
