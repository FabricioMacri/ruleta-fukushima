import type { Category, Difficulty } from '../types/game'
import { CATEGORY_LABEL } from '../types/game'

interface DifficultyPickerProps {
  onSelect: (difficulty: Difficulty) => void
  participantName?: string
  category?: Category
  disabled?: boolean
}

export function DifficultyPicker({
  onSelect,
  participantName,
  category,
  disabled = false,
}: DifficultyPickerProps) {
  return (
    <section className="card" aria-labelledby="difficulty-title">
      {participantName && <p className="eyebrow">Turno de {participantName}</p>}
      <h2 id="difficulty-title">Elegi dificultad</h2>
      {category && <p className="category-chip">Categoria: {CATEGORY_LABEL[category]}</p>}
      <p>Selecciona facil o dificil antes de mostrar la pregunta.</p>
      <div className="difficulty-actions">
        <button type="button" className="secondary-btn" onClick={() => onSelect('easy')} disabled={disabled}>
          Facil
        </button>
        <button type="button" className="danger-btn" onClick={() => onSelect('hard')} disabled={disabled}>
          Dificil
        </button>
      </div>
    </section>
  )
}
