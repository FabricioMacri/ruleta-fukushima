interface GameControlsProps {
  onFinish: () => void
  onReset: () => void
  canFinish: boolean
}

export function GameControls({ onFinish, onReset, canFinish }: GameControlsProps) {
  return (
    <section className="card controls-card" aria-label="Controles de partida">
      <button type="button" className="danger-btn" onClick={onFinish} disabled={!canFinish}>
        Finalizar partida
      </button>
      <button type="button" className="secondary-btn" onClick={onReset}>
        Reiniciar juego
      </button>
    </section>
  )
}
