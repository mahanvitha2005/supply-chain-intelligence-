import { retrieve } from '../rag/retriever.js'

/**
 * Retrieval/RAG Agent
 * Given a natural-language query, returns grounding context (documents +
 * knowledge-graph facts) for the Chat/Conversation Agent to synthesize from.
 */
export const retrievalAgent = {
  name: 'retrieval_agent',

  async gatherContext(query) {
    return retrieve(query, { topK: 6, topN: 3 })
  }
}
