/**
 * Procurement Recommendation Agent
 * Converts risk + simulation output into ranked sourcing/hedging actions.
 * In production this is an LLM tool-calling agent that reads the simulation
 * result + supplier/contract data from the KG and proposes actions grounded
 * in real contract terms; the rule-based version below keeps the API
 * runnable without a live model.
 */
export const procurementAgent = {
  name: 'procurement_agent',

  async recommend({ simulation }) {
    const recs = []

    if (simulation?.impact?.supplyGapDays > 0) {
      recs.push({
        action: `Draw down strategic reserve buffer by ${simulation.impact.supplyGapDays} days`,
        priority: simulation.impact.supplyGapDays > 7 ? 'High' : 'Medium',
        rationale: `Bridges the projected ${simulation.impact.supplyGapDays}-day supply gap under this scenario`,
        expectedRiskReduction: Math.min(20, simulation.impact.supplyGapDays * 1.2)
      })
    }

    if (simulation?.affectedSuppliers?.length) {
      recs.push({
        action: 'Diversify sourcing away from concentrated route exposure (10–15% of volume)',
        priority: 'High',
        rationale: `${simulation.affectedSuppliers.length} contracted supplier(s) are exposed to this route; pre-qualified alternates are available`,
        expectedRiskReduction: 18
      })
    }

    if (simulation?.impact?.priceDeltaPct?.p90 > 15) {
      recs.push({
        action: 'Lock forward hedge on Brent for next quarter at current curve',
        priority: 'Medium',
        rationale: `Limits exposure to the projected ${simulation.impact.priceDeltaPct.p10}–${simulation.impact.priceDeltaPct.p90}% price volatility band`,
        expectedRiskReduction: 9
      })
    }

    recs.push({
      action: 'Re-route near-term shipments via an alternate corridor',
      priority: 'Low',
      rationale: 'Avoids near-term congestion at the affected chokepoint at a modest transit-time cost',
      expectedRiskReduction: 5
    })

    return recs.sort((a, b) => b.expectedRiskReduction - a.expectedRiskReduction)
  }
}
