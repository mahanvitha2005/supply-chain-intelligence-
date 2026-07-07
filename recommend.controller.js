import { recommendationService } from '../services/recommendation.service.js'

export const recommendController = {
  async recommend(req, res, next) {
    try {
      const result = await recommendationService.recommend(req.body)
      res.json(result)
    } catch (err) {
      next(err)
    }
  }
}
