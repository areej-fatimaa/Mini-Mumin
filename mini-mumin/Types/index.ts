export interface StoryRequest {
  query: string
  language: 'en' | 'ur' | 'ar'
}

export interface StoryResponse {
  story: string
  error?: string
}

export interface GameConfig {
  maxMatches: number
  pointsPerMatch: number
  shuffleDelay: number
}