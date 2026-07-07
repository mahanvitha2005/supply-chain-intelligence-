import { supervisorAgent } from '../agents/supervisorAgent.js'
import { ValidationError } from '../domain/errors/AppError.js'

export const chatService = {
  async ask(message) {
    if (!message || typeof message !== 'string' || !message.trim()) {
      throw new ValidationError('message is required')
    }
    return supervisorAgent.handleChatQuery(message)
  }
}
