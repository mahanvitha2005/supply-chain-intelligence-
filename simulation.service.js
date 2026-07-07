import { simulationAgent } from '../agents/simulationAgent.js'

// In-memory store of past simulation runs, keyed by simulationId. A real
// deployment persists these to the `simulations` table (see ARCHITECTURE.md).
const store = new Map()

export const simulationService = {
  async run(scenario) {
    const result = await simulationAgent.run(scenario)
    store.set(result.simulationId, result)
    return result
  },

  async getById(id) {
    return store.get(id) ?? null
  }
}
