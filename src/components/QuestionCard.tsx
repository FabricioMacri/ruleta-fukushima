import type { Category, Difficulty, Question } from '../types/game'
import { CATEGORY_LABEL } from '../types/game'

interface QuestionCardProps {
  participantName: string
  question: Question
  difficulty: Difficulty
  category: Category
  isAnswerVisible: boolean
  onRevealAnswer: () => void
  onMarkCorrect: () => void
  onMarkIncorrect: () => void
}

export function QuestionCard({
  participantName,
  question,
  difficulty,
  category,
  isAnswerVisible,
  onRevealAnswer,
  onMarkCorrect,
  onMarkIncorrect,
}: QuestionCardProps) {
  const difficultyLabel = difficulty === 'easy' ? 'facil' : 'dificil'

  return (
    <section className={`card question-card ${difficulty === 'hard' ? 'hard' : ''}`} aria-live="polite">
      <p className="eyebrow">Turno de {participantName}</p>
      <h2>
        Pregunta <span className="difficulty-label">{difficultyLabel}</span>
      </h2>
      <p className="category-chip">Categoria: {CATEGORY_LABEL[category]}</p>
      <p className="question-text">{question.prompt}</p>

      {!isAnswerVisible && (
        <button type="button" className="primary-btn" onClick={onRevealAnswer}>
          Mostrar respuesta
        </button>
      )}

      {isAnswerVisible && (
        <>
          <div className="answer-box">
            <h3>Respuesta</h3>
            <p>{question.answer}</p>
          </div>
          <div className="result-actions">
            <button type="button" className="success-btn" onClick={onMarkCorrect}>
              Contesto bien
            </button>
            <button type="button" className="secondary-btn" onClick={onMarkIncorrect}>
              Contesto mal
            </button>
          </div>
        </>
      )}
    </section>
  )
}
