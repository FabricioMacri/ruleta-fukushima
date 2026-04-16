import { CATEGORY_LABEL } from '../types/game'
import type { TurnRecord } from '../types/game'

interface ResultsSidebarProps {
  turns: TurnRecord[]
  remainingPlayers: number
  remainingEasy: number
}

export function ResultsSidebar({
  turns,
  remainingPlayers,
}: ResultsSidebarProps) {
  const correctCount = turns.filter((turn) => turn.wasCorrect).length
  const hardCorrectCount = turns.filter(
    (turn) => turn.wasCorrect && turn.difficulty === 'hard',
  ).length

  return (
    <aside className="results-panel card" aria-labelledby="results-title">
      <section className="macro-section" aria-labelledby="results-title">
        <h2 id="results-title">Indicadores</h2>
        <div className="stat-grid">
          <p>
            Jugadores restantes <strong>{remainingPlayers}</strong>
          </p>
          <p>
            Aciertos dificiles <strong>{hardCorrectCount}</strong>
          </p>
          <p>
            Aciertos totales <strong>{correctCount}</strong>
          </p>
        </div>
      </section>

      <section className="participants-section" aria-labelledby="table-title">
        <h3 id="table-title" className="table-title">Tabla de participacion</h3>
        {turns.length === 0 ? (
          <p className="empty-state">Aun no hay turnos registrados.</p>
        ) : (
          <div className="table-wrap">
            <table className="turn-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Jugador</th>
                  <th>Categoria</th>
                  <th>Dificultad</th>
                  <th>Resultado</th>
                </tr>
              </thead>
              <tbody>
                {turns.map((turn, index) => (
                  <tr
                    key={`${turn.participantId}-${turn.questionId}-${index}`}
                    className={turn.difficulty === 'hard' && turn.wasCorrect ? 'hard-correct-row' : ''}
                  >
                    <td>{index + 1}</td>
                    <td>{turn.participantName}</td>
                    <td>{CATEGORY_LABEL[turn.category]}</td>
                    <td>{turn.difficulty === 'hard' ? 'Dificil' : 'Facil'}</td>
                    <td>{turn.wasCorrect ? 'Bien' : 'Mal'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </aside>
  )
}
