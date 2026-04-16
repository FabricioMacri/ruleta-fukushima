import type { Participant } from '../types/game'
import type { Category } from '../types/game'
import { CATEGORY_LABEL } from '../types/game'
import reactorIcon from '../assets/reactor.svg'
import governmentIcon from '../assets/government.svg'
import nuclearPlantIcon from '../assets/nuclear-plant.svg'
import newsPaperIcon from '../assets/news-paper.svg'

interface RouletteProps {
  participants: Participant[]
  currentParticipant: Participant | null
  currentCategory: Category | null
  isSpinning: boolean
  spinRotation: number
  onSpin: () => void
  disabled: boolean
}

export function Roulette({
  participants,
  currentParticipant,
  currentCategory,
  isSpinning,
  spinRotation,
  onSpin,
  disabled,
}: RouletteProps) {
  const totalParticipants = participants.length
  const playedCount = participants.filter((participant) => participant.hasPlayed).length

  return (
    <section className="roulette-panel card" aria-labelledby="roulette-title">
      <div className="roulette-header">
        <h2 id="roulette-title">Ruleta de turnos</h2>
        <p>
          Girados: {playedCount}/{totalParticipants}
        </p>
      </div>

      <div className="roulette-wrap">
        <div className="roulette-pointer" aria-hidden="true" />
        <div
          className={`roulette-wheel ${isSpinning ? 'is-spinning' : ''}`}
          style={{ transform: `rotate(${spinRotation}deg)` }}
          role="img"
          aria-label="Ruleta de participantes"
        >
          <div className="roulette-sectors" aria-hidden="true" />
          <img className="roulette-sector-icon icon-context" src={governmentIcon} alt="" />
          <img className="roulette-sector-icon icon-reactor" src={nuclearPlantIcon} alt="" />
          <img className="roulette-sector-icon icon-consequences" src={newsPaperIcon} alt="" />

          <span className="roulette-center">
            <img className="roulette-center-icon" src={reactorIcon} alt="Icono reactor" />
            {currentCategory && (
              <small className="roulette-category-label">
                {CATEGORY_LABEL[currentCategory]}
              </small>
            )}
            {currentParticipant && (
              <small className="roulette-center-label">{currentParticipant.name}</small>
            )}
          </span>
        </div>
      </div>

      <button type="button" className="primary-btn" onClick={onSpin} disabled={disabled}>
        {isSpinning ? 'Girando...' : 'Girar ruleta'}
      </button>
    </section>
  )
}
