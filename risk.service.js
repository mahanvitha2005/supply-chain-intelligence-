import { geoRiskAgent } from '../agents/geoRiskAgent.js'
import { riskRepository } from '../repositories/risk.repository.js'
import { NotFoundError } from '../domain/errors/AppError.js'

export const riskService = {
  async getCurrentRisk() {
    return geoRiskAgent.assessCurrentRisk()
  },

  async getEntityHistory(entityId) {
    const history = await riskRepository.getHistory(entityId)
    if (!history?.length) throw new NotFoundError(`No risk history for entity ${entityId}`)
    return history
  }
}
