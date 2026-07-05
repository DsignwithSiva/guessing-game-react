import { useState, useRef, useEffect, useCallback } from 'react'
import './App.css'

// Utility: pad number to 2 digits, same as String.format("%02d", n)
const pad2 = (n) => String(n).padStart(2, '0')

// Generates a random integer between 1 and 100 inclusive (same as random.nextInt(100)+1)
const rollRandomNumber = () => Math.floor(Math.random() * 100) + 1

export default function App() {
  // ----- Game state (mirrors the Java fields) -----
  const [randomNumber, setRandomNumber] = useState(rollRandomNumber)
  const [guessText, setGuessText] = useState('')
  const [attemptCount, setAttemptCount] = useState(0)
  const [scoreCount, setScoreCount] = useState(null) // highest score (fewest attempts to win)
  const [everWon, setEverWon] = useState(false) // mirrors `temp` counter (temp === 0 vs > 0)
  const [message, setMessage] = useState('') // textLabel5
  const [fieldEnabled, setFieldEnabled] = useState(true)
  const [minutes, setMinutes] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [running, setRunning] = useState(true)

  // ----- Modal state (mirrors JOptionPane.showMessageDialog) -----
  const [modal, setModal] = useState(null) // { title, text, type }

  const inputRef = useRef(null)
  const intervalRef = useRef(null)

  // ----- Timer: countDownTimer() equivalent -----
  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSeconds((prevSec) => {
          let m = minutesRef.current
          let s = prevSec + 1
          if (s === 60) {
            s = 0
            m += 1
            setMinutes(m)
            minutesRef.current = m
          }
          return s
        })
      }, 1000)
    }
    return () => clearInterval(intervalRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running])

  // keep a ref of minutes so the interval closure always has the latest value
  const minutesRef = useRef(0)
  useEffect(() => {
    minutesRef.current = minutes
  }, [minutes])

  const beep = () => {
    // Toolkit.getDefaultToolkit().beep() equivalent using WebAudio
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.frequency.value = 880
      gain.gain.value = 0.05
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      setTimeout(() => {
        osc.stop()
        ctx.close()
      }, 120)
    } catch {
      // ignore if audio isn't available
    }
  }

  // ----- JTextFieldCharLimit(2): digits only, max length 2 -----
  const handleGuessChange = (e) => {
    const raw = e.target.value
    const digitsOnly = raw.replace(/\D/g, '')
    if (digitsOnly.length > 2) {
      beep()
      return
    }
    setGuessText(digitsOnly)
  }

  // ----- Guess button -----
  const handleGuess = () => {
    if (guessText === '') {
      beep()
      setModal({ title: 'Error', text: 'Invalid Input' })
      return
    }

    const newAttemptCount = attemptCount + 1
    setAttemptCount(newAttemptCount)
    const number = parseInt(guessText, 10)

    if (randomNumber === number) {
      setRunning(false)
      setFieldEnabled(false)
      setMessage('')
      setGuessText('')

      let newScore = scoreCount
      if (!everWon) {
        newScore = newAttemptCount
        setEverWon(true)
        setScoreCount(newScore)
      } else if (newAttemptCount <= scoreCount) {
        newScore = newAttemptCount
        setScoreCount(newScore)
      }

      setModal({
        title: 'Victory',
        text: `YOU WIN! Correct Guess was ${randomNumber}\nClick on New Game to Play Again`,
      })
    } else if (randomNumber > number) {
      setMessage(`${number} is Low. Try Again!`)
    } else {
      setMessage(`${number} is High. Try Again!`)
    }
  }

  // ----- Give Up button -----
  const handleGiveUp = () => {
    setRunning(false)
    setMessage('')
    setGuessText('')
    setFieldEnabled(false)
    setModal({ title: 'Message', text: `${randomNumber} is the right guess` })
  }

  // ----- New Game button -----
  const handleNewGame = () => {
    setMinutes(0)
    setSeconds(0)
    minutesRef.current = 0
    setRunning(true)
    setAttemptCount(0)
    setMessage('')
    setGuessText('')
    setFieldEnabled(true)
    setRandomNumber(rollRandomNumber())
    requestAnimationFrame(() => inputRef.current?.focus())
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && fieldEnabled) handleGuess()
  }

  const closeModal = useCallback(() => setModal(null), [])

  // ----- Responsive scaling: keep the fixed 700x500 canvas fitting any screen -----
  const wrapperRef = useRef(null)
  useEffect(() => {
    const el = wrapperRef.current
    if (!el) return
    const resize = () => {
      const scale = Math.min(el.clientWidth / 900, el.clientHeight / 600, 1)
      el.style.setProperty('--scale', scale)
    }
    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])

  return (
    <div className="stage-wrapper" ref={wrapperRef}>
      <div className="stage">
        {/* Panel 1: purple left panel */}
        <div className="panel1">
          <div className="label-number">Number</div>
          <div className="label-guessing-game">Guessing Game</div>
          <img className="hero-image" src="/guessing-game.png" alt="Guessing Game" />
        </div>

        {/* Panel 2: pink stats panel */}
        <div className="panel2">
          <div className="stat-label attempts-label">Attempts Made</div>
          <div className="stat-label highscore-label">Highest Score</div>
          <div className="stat-label time-label">Time Taken (MM:SS)</div>

          <input className="stat-field attempts-field" value={attemptCount === 0 ? '' : attemptCount} readOnly />
          <input
            className="stat-field highscore-field"
            value={scoreCount === null ? '' : scoreCount}
            readOnly
          />
          <input
            className="stat-field time-field"
            value={`${pad2(minutes)}:${pad2(seconds)}`}
            readOnly
          />
        </div>

        {/* Right-side, directly on the frame background */}
        <div className="label-guess-title">Guess the Number</div>
        <div className="label-range">( B/W 0 to 100 )</div>

        <input
          ref={inputRef}
          className="guess-input"
          value={guessText}
          onChange={handleGuessChange}
          onKeyDown={handleKeyDown}
          disabled={!fieldEnabled}
          inputMode="numeric"
          autoFocus
        />

        <button className="btn guess-btn" onClick={handleGuess}>
          Guess
        </button>

        <div className="feedback-label">{message}</div>

        <button className="btn giveup-btn" onClick={handleGiveUp}>
          Give UP!
        </button>
        <button className="btn newgame-btn" onClick={handleNewGame}>
          New Game
        </button>

        {modal && (
          <div className="modal-overlay" onClick={closeModal}>
            <div className="modal-box" onClick={(e) => e.stopPropagation()}>
              <div className="modal-text">
                <div className="modal-titlebar">{modal.title}</div>
                {modal.text.split('\n').map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
              <button className="modal-ok" onClick={closeModal}>
                OK
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
