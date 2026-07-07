import { chatService } from '../services/chat.service.js'

export const chatController = {
  async ask(req, res, next) {
    try {
      const result = await chatService.ask(req.body.message)
      res.json(result)
    } catch (err) {
      next(err)
    }
  }
}
