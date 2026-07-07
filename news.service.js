import { newsRepository } from '../repositories/news.repository.js'

export const newsService = {
  async getLatest(limit) {
    return newsRepository.list({ limit })
  }
}
