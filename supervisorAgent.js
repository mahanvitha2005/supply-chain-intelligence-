import { geoRiskAgent } from './geoRiskAgent.js'
import { retrievalAgent } from './retrievalAgent.js'

/**
 * Supervisor Agent
 * Entry point for conversational queries. Plans which specialist agents to
 * consult, merges their output, and (in production) hands the assembled
 * context to an LLM generation call for the final natural-language answer
 * with citations. The synthesis step below is template-based so the chat
 * endpoint is runnable without a configured LLM API key.
 */
export const supervisorAgent = {
  name: 'supervisor_agent',

  async handleChatQuery(message) {
    const [risk, ragContext] = await Promise.all([
      geoRiskAgent.assessCurrentRisk(),
      retrievalAgent.gatherContext(message)
    ])

    const answer = synthesize(message, risk, ragContext)

    const citations = [
      ...ragContext.documents.map((d) => ({
        source: d.source,
        url: d.url,
        publishedAt: d.publishedAt
      })),
      ...ragContext.graphContext.map((g) => ({
        graphFact: `${g.source} -${g.rel}-> ${g.target}`
      }))
    ]

    return { answer, citations }
  }
}

function synthesize(message, risk, ragContext) {
  const topDriver = risk.breakdown[0]
  const docTitles = ragContext.documents.map((d) => d.title)

  let answer = `Current composite risk score is ${risk.overallScore} (${topDriver.region}: ${topDriver.driver}). `

  if (docTitles.length) {
    answer += `Relevant recent developments: ${docTitles.join('; ')}. `
  }

  if (ragContext.graphContext.length) {
    const facts = ragContext.graphContext
      .slice(0, 3)
      .map((g) => `${g.source} ${g.rel.replace(/_/g, ' ').toLowerCase()} ${g.target}`)
      .join('; ')
    answer += `Related graph context: ${facts}.`
  }

  return answer.trim()
}
