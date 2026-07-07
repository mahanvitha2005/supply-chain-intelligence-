import { simulationService } from '../services/simulation.service.js'
import { NotFoundError } from '../domain/errors/AppError.js'

export const simulateController = {
  async run(req, res, next) {
    try {
      const result = await simulationService.run(req.body)
      res.status(201).json(result)
    } catch (err) {
      next(err)
    }
  },

  async getById(req, res, next) {
    try {
      const result = await simulationService.getById(req.params.id)
      if (!result) throw new NotFoundError(`No simulation with id ${req.params.id}`)
      res.json(result)
    } catch (err) {
      next(err)
    }
  }
}
