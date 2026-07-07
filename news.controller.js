import { newsService } from '../services/news.service.js'

export const newsController = {
  async getLatest(req, res, next) {
    try {
      const limit = req.query.limit ? Number(req.query.limit) : 20
      const news = await newsService.getLatest(limit)
      res.json({ items: news, count: news.length })
    } catch (err) {
      next(err)
    }
  }
}
