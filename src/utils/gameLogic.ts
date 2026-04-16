import type { Category, Difficulty, Participant, Question, TurnRecord } from '../types/game'
import { CATEGORY_ORDER } from '../types/game'

export const PARTICIPANT_COUNT = 30

export function createParticipants(): Participant[] {
  return Array.from({ length: PARTICIPANT_COUNT }, (_, index) => ({
    id: index + 1,
    name: `Jugador ${index + 1}`,
    hasPlayed: false,
  }))
}

export function pickRandomUnusedParticipant(
  participants: Participant[],
): Participant | null {
  const available = participants.filter((participant) => !participant.hasPlayed)
  if (available.length === 0) {
    return null
  }

  const index = Math.floor(Math.random() * available.length)
  return available[index]
}

export function pickRandomQuestion(
  allQuestions: Question[],
  usedQuestionIds: Set<number>,
  difficulty: Difficulty,
  category?: Category,
): Question | null {
  const byDifficulty = allQuestions.filter(
    (question) => {
      const matchesDifficulty = question.difficulty === difficulty
      const notUsed = !usedQuestionIds.has(question.id)
      const matchesCategory = category ? question.category === category : true

      return matchesDifficulty && notUsed && matchesCategory
    },
  )

  if (byDifficulty.length === 0) {
    return null
  }

  const index = Math.floor(Math.random() * byDifficulty.length)
  return byDifficulty[index]
}

export function markParticipantAsPlayed(
  participants: Participant[],
  participantId: number,
): Participant[] {
  return participants.map((participant) =>
    participant.id === participantId
      ? { ...participant, hasPlayed: true }
      : participant,
  )
}

export function registerTurn(
  turns: TurnRecord[],
  newTurn: TurnRecord,
): TurnRecord[] {
  return [...turns, newTurn]
}

export function resolveCategoryFromRotation(rotation: number): Category {
  const normalizedRotation = ((rotation % 360) + 360) % 360
  const pointedAngle = (360 - normalizedRotation) % 360
  const sectorSize = 360 / CATEGORY_ORDER.length
  const index = Math.floor(pointedAngle / sectorSize)
  return CATEGORY_ORDER[index]
}

export function countRemainingPlayers(participants: Participant[]): number {
  return participants.filter((participant) => !participant.hasPlayed).length
}

export function countRemainingQuestionsByDifficulty(
  allQuestions: Question[],
  usedQuestionIds: Set<number>,
  difficulty: Difficulty,
): number {
  return allQuestions.filter(
    (question) =>
      question.difficulty === difficulty && !usedQuestionIds.has(question.id),
  ).length
}
