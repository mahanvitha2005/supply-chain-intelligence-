import { riskService } from '../services/risk.service.js'

export const riskController = {
  async getCurrent(req, res, next) {
    try {
      const risk = await riskService.getCurrentRisk()
      res.json(risk)
    } catch (err) {
      next(err)
    }
  },

  async getHistory(req, res, next) {
    try {
      const history = await riskService.getEntityHistory(req.params.entityId)
      res.json({ entityId: req.params.entityId, history })
    } catch (err) {
      next(err)
    }
  }
}
