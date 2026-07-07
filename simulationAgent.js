import { v4 as uuidv4 } from 'uuid'
import { marketAgent } from './marketAgent.js'
import { supplierRepository } from '../repositories/supplier.repository.js'

const ROUTE_TARGETS = {
  strait_of_hormuz: { route: 'Strait of Hormuz', baseGapDays: 9, basePremiumPct: 14 },
  suez_canal: { route: 'Suez Canal', baseGapDays: 4, basePremiumPct: 7 },
  e_europe_pipeline: { route: 'E. Europe Pipeline Corridor', baseGapDays: 6, basePremiumPct: 10 }
}

/**
 * Simulation Agent
 * Runs a lightweight Monte Carlo-style scenario model: samples price-delta
 * outcomes around a base premium (scaled by requested duration + assumptions),
 * and estimates supply-gap days and cost impact. Swap in a real discrete-event
 * or agent-based supply model for production use.
 */
export const simulationAgent = {
  name: 'simulation_agent',

  async run({ scenarioType, target, durationDays = 30, assumptions = {} }) {
    const targetMeta = ROUTE_TARGETS[target] ?? {
      route: target,
      baseGapDays: 5,
      basePremiumPct: 8
    }

    const marketSnapshot = await marketAgent.getSnapshot('brent')
    const affectedSuppliers = await supplierRepository.findByRoute(targetMeta.route)

    const durationFactor = Math.min(durationDays / 30, 3)
    const reroutePremium = assumptions.reroutePremiumPct ?? 0
    const basePremium = targetMeta.basePremiumPct * durationFactor + reroutePremium * 0.5

    const samples = monteCarlo(basePremium, marketSnapshot.volatility, 2000)
    const p10 = percentile(samples, 10)
    const p50 = percentile(samples, 50)
    const p90 = percentile(samples, 90)

    const supplyGapDays = Math.round(targetMeta.baseGapDays * durationFactor)
    const estimatedCostImpactUsd = Math.round(
      marketSnapshot.latest * (p50 / 100) * 1_000_000 * (durationDays / 30)
    )

    return {
      simulationId: `sim_${uuidv4().slice(0, 8)}`,
      scenarioType,
      target,
      durationDays,
      impact: {
        priceDeltaPct: { p10, p50, p90 },
        supplyGapDays,
        estimatedCostImpactUsd
      },
      affectedEntities: [
        `route_${target}`,
        'commodity_crude',
        ...affectedSuppliers.map((s) => `supplier_${s.id}`)
      ],
      affectedSuppliers,
      confidence: Number((0.55 + Math.min(0.35, marketSnapshot.volatility / 20)).toFixed(2))
    }
  }
}

function monteCarlo(basePremium, volatility, n) {
  const sigma = Math.max(volatility, 3)
  const out = []
  for (let i = 0; i < n; i++) {
    // Box-Muller transform for a normal sample
    const u1 = Math.random()
    const u2 = Math.random()
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
    out.push(Math.max(0, basePremium + z * (sigma / 2)))
  }
  return out.sort((a, b) => a - b)
}

function percentile(sortedSamples, p) {
  const idx = Math.floor((p / 100) * sortedSamples.length)
  return Number(sortedSamples[Math.min(idx, sortedSamples.length - 1)].toFixed(1))
}
