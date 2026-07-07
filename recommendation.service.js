import { procurementAgent } from '../agents/procurementAgent.js'
import { simulationService } from './simulation.service.js'
import { ValidationError } from '../domain/errors/AppError.js'

export const recommendationService = {
  async recommend({ simulationId, scenario }) {
    let simulation = null

    if (simulationId) {
      simulation = await simulationService.getById(simulationId)
      if (!simulation) {
        throw new ValidationError(`Unknown simulationId: ${simulationId}`)
      }
    } else if (scenario) {
      // Allow callers to skip the simulate step and pass a scenario directly.
      simulation = await simulationService.run(scenario)
    } else {
      throw new ValidationError('Provide either simulationId or scenario')
    }

    const recommendations = await procurementAgent.recommend({ simulation })
    return { simulationId: simulation.simulationId, recommendations }
  }
}
