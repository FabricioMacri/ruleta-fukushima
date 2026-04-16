export type Difficulty = 'easy' | 'hard'
export type Category = 'context' | 'reactor' | 'consequences'

export const CATEGORY_LABEL: Record<Category, string> = {
  context: 'Contexto',
  reactor: 'Reactor',
  consequences: 'Consecuencias',
}

export const CATEGORY_ORDER: Category[] = [
  'context',
  'reactor',
  'consequences',
]

export type GamePhase =
  | 'idle'
  | 'spinning'
  | 'difficulty'
  | 'question'
  | 'revealed'
  | 'finished'

export interface Question {
  id: number
  prompt: string
  answer: string
  difficulty: Difficulty
  category: Category
}

export interface Participant {
  id: number
  name: string
  hasPlayed: boolean
}

export interface TurnRecord {
  participantId: number
  participantName: string
  questionId: number
  difficulty: Difficulty
  category: Category
  wasCorrect: boolean
}
