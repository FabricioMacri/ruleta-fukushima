import { useMemo, useState } from 'react'
import './App.css'
import { DifficultyPicker } from './components/DifficultyPicker'
import { GameControls } from './components/GameControls'
import { QuestionCard } from './components/QuestionCard'
import { ResultsSidebar } from './components/ResultsSidebar'
import { Roulette } from './components/Roulette'
import { questions } from './data/questions'
import type {
  Category,
  Difficulty,
  GamePhase,
  Participant,
  Question,
  TurnRecord,
} from './types/game'
import { CATEGORY_LABEL } from './types/game'
import {
  countRemainingPlayers,
  countRemainingQuestionsByDifficulty,
  createParticipants,
  markParticipantAsPlayed,
  pickRandomQuestion,
  pickRandomUnusedParticipant,
  registerTurn,
  resolveCategoryFromRotation,
} from './utils/gameLogic'

const MIN_CONSECUTIVE_HARD_GUARANTEE = 10

function App() {
  const [participants, setParticipants] = useState<Participant[]>(() =>
    createParticipants(),
  )
  const [usedQuestionIds, setUsedQuestionIds] = useState<Set<number>>(() => new Set())
  const [turns, setTurns] = useState<TurnRecord[]>([])
  const [phase, setPhase] = useState<GamePhase>('idle')
  const [currentParticipant, setCurrentParticipant] = useState<Participant | null>(null)
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null)
  const [currentCategory, setCurrentCategory] = useState<Category | null>(null)
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | null>(null)
  const [spinRotation, setSpinRotation] = useState(0)
  const [isSpinning, setIsSpinning] = useState(false)
  const [statusMessage, setStatusMessage] = useState(
    'Gira la ruleta para elegir al siguiente participante.',
  )

  const remainingPlayers = useMemo(
    () => countRemainingPlayers(participants),
    [participants],
  )
  const remainingEasy = useMemo(
    () => countRemainingQuestionsByDifficulty(questions, usedQuestionIds, 'easy'),
    [usedQuestionIds],
  )
  const remainingHard = useMemo(
    () => countRemainingQuestionsByDifficulty(questions, usedQuestionIds, 'hard'),
    [usedQuestionIds],
  )

  const isGameFinished = phase === 'finished'
  const isDifficultyStage = phase === 'difficulty' && currentParticipant && currentCategory
  const isQuestionStage =
    (phase === 'question' || phase === 'revealed') &&
    currentParticipant &&
    currentQuestion &&
    selectedDifficulty

  if (isDifficultyStage) {
    return (
      <main className="question-stage">
        <DifficultyPicker
          participantName={currentParticipant.name}
          category={currentCategory}
          onSelect={handleSelectDifficulty}
        />
      </main>
    )
  }

  function handleSpin() {
    if (phase !== 'idle' || remainingPlayers === 0) {
      return
    }

    const participant = pickRandomUnusedParticipant(participants)
    if (!participant) {
      setPhase('finished')
      setStatusMessage('No quedan jugadores disponibles para girar.')
      return
    }

    const randomExtraRotation = 800 + Math.floor(Math.random() * 1200)
    const finalRotation = spinRotation + randomExtraRotation
    const selectedCategory = resolveCategoryFromRotation(finalRotation)

    setSpinRotation(finalRotation)
    setIsSpinning(true)
    setPhase('spinning')
    setStatusMessage('La ruleta esta girando...')

    window.setTimeout(() => {
      setCurrentParticipant(participant)
      setCurrentCategory(selectedCategory)
      setPhase('difficulty')
      setIsSpinning(false)
      setStatusMessage(
        `Turno de ${participant.name}. Categoria: ${CATEGORY_LABEL[selectedCategory]}. Elegi dificultad.`,
      )
    }, 2700)
  }

  function handleSelectDifficulty(difficulty: Difficulty) {
    if (!currentParticipant || !currentCategory || phase !== 'difficulty') {
      return
    }

    const requestedQuestion = pickRandomQuestion(
      questions,
      usedQuestionIds,
      difficulty,
      currentCategory,
    )
    const sameDifficultyAnyCategory = pickRandomQuestion(
      questions,
      usedQuestionIds,
      difficulty,
    )

    const preserveHardStreakPool =
      difficulty === 'easy' && remainingHard <= MIN_CONSECUTIVE_HARD_GUARANTEE

    const fallbackDifficulty: Difficulty = difficulty === 'easy' ? 'hard' : 'easy'
    const sameCategoryOtherDifficulty = preserveHardStreakPool
      ? null
      : pickRandomQuestion(
          questions,
          usedQuestionIds,
          fallbackDifficulty,
          currentCategory,
        )
    const anyCategoryOtherDifficulty = preserveHardStreakPool
      ? null
      : pickRandomQuestion(
          questions,
          usedQuestionIds,
          fallbackDifficulty,
        )

    const question =
      requestedQuestion ??
      sameDifficultyAnyCategory ??
      sameCategoryOtherDifficulty ??
      anyCategoryOtherDifficulty
    const finalDifficulty = question?.difficulty ?? fallbackDifficulty

    if (!question) {
      if (preserveHardStreakPool) {
        setStatusMessage(
          `No quedan preguntas faciles. Para asegurar al menos ${MIN_CONSECUTIVE_HARD_GUARANTEE} turnos seguidos en dificil, elegi dificultad dificil.`,
        )
        return
      }

      setPhase('finished')
      setStatusMessage('No quedan preguntas disponibles para continuar la partida.')
      return
    }

    setSelectedDifficulty(finalDifficulty)
    setCurrentQuestion(question)
    setPhase('question')

    if (!requestedQuestion) {
      setStatusMessage(
        `No quedaban preguntas ${difficulty === 'easy' ? 'faciles' : 'dificiles'} de ${CATEGORY_LABEL[currentCategory]}. Se cargo ${CATEGORY_LABEL[question.category]} (${question.difficulty === 'easy' ? 'facil' : 'dificil'}).`,
      )
      return
    }

    setStatusMessage(
      `Pregunta cargada (${CATEGORY_LABEL[question.category]}). Mostra la respuesta cuando quieran.`,
    )
  }

  function handleRevealAnswer() {
    if (phase !== 'question') {
      return
    }

    setPhase('revealed')
    setStatusMessage('Respuesta visible. Marca si fue correcta o incorrecta.')
  }

  function handleScoreTurn(wasCorrect: boolean) {
    if (
      !currentParticipant ||
      !currentQuestion ||
      !selectedDifficulty ||
      phase !== 'revealed'
    ) {
      return
    }

    setParticipants((previous) =>
      markParticipantAsPlayed(previous, currentParticipant.id),
    )
    setUsedQuestionIds((previous) => {
      const next = new Set(previous)
      next.add(currentQuestion.id)
      return next
    })

    if (wasCorrect) {
      setTurns((previous) =>
        registerTurn(previous, {
          participantId: currentParticipant.id,
          participantName: currentParticipant.name,
          questionId: currentQuestion.id,
          difficulty: selectedDifficulty,
          category: currentQuestion.category,
          wasCorrect,
        }),
      )
    }

    const wasLastPlayer = remainingPlayers <= 1
    const wasLastQuestion = usedQuestionIds.size + 1 >= questions.length

    if (wasLastPlayer || wasLastQuestion) {
      setPhase('finished')
      setStatusMessage('Partida finalizada. Puedes reiniciar o cerrar manualmente.')
    } else {
      setPhase('idle')
      setStatusMessage('Turno registrado. Gira la ruleta para el siguiente jugador.')
    }

    setCurrentQuestion(null)
    setCurrentParticipant(null)
    setCurrentCategory(null)
    setSelectedDifficulty(null)
  }

  function handleFinishGame() {
    setPhase('finished')
    setStatusMessage('Partida finalizada manualmente.')
  }

  function handleResetGame() {
    setParticipants(createParticipants())
    setUsedQuestionIds(new Set())
    setTurns([])
    setPhase('idle')
    setCurrentParticipant(null)
    setCurrentQuestion(null)
    setCurrentCategory(null)
    setSelectedDifficulty(null)
    setSpinRotation(0)
    setIsSpinning(false)
    setStatusMessage('Juego reiniciado. Gira la ruleta para comenzar.')
  }

  if (isQuestionStage) {
    return (
      <main className="question-stage">
        <QuestionCard
          participantName={currentParticipant.name}
          question={currentQuestion}
          difficulty={selectedDifficulty}
          category={currentQuestion.category}
          isAnswerVisible={phase === 'revealed'}
          onRevealAnswer={handleRevealAnswer}
          onMarkCorrect={() => handleScoreTurn(true)}
          onMarkIncorrect={() => handleScoreTurn(false)}
        />
      </main>
    )
  }

  return (
    <main className="game-shell">
      <section className="main-column">
        <header className="title-card card">
          <p className="eyebrow">Fukushima Daiichi</p>
          <h1>Ruleta de Preguntas</h1>
          <p>{statusMessage}</p>
          {isGameFinished && <p className="finished-label">Partida cerrada</p>}
        </header>

        <Roulette
          participants={participants}
          currentParticipant={currentParticipant}
          currentCategory={currentCategory}
          isSpinning={isSpinning}
          spinRotation={spinRotation}
          onSpin={handleSpin}
          disabled={phase !== 'idle' || remainingPlayers === 0}
        />

        <GameControls
          onFinish={handleFinishGame}
          onReset={handleResetGame}
          canFinish={!isGameFinished}
        />
      </section>

      <ResultsSidebar
        turns={turns}
        remainingPlayers={remainingPlayers}
        remainingEasy={remainingEasy}
      />
    </main>
  )
}

export default App
