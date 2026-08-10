import { useEffect, useState } from 'react'

function formatTime(seconds) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export default function Timer({ durationMinutes, onExpire, running }) {
  const [secondsLeft, setSecondsLeft] = useState(durationMinutes * 60)

  useEffect(() => {
    setSecondsLeft(durationMinutes * 60)
  }, [durationMinutes])

  useEffect(() => {
    if (!running || secondsLeft <= 0) return undefined

    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id)
          onExpire?.()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(id)
  }, [running, secondsLeft, onExpire])

  const urgent = secondsLeft <= 60

  return (
    <div className={`timer ${urgent ? 'timer-urgent' : ''}`}>
      <span className="timer-label">Time left</span>
      <span className="timer-value">{formatTime(secondsLeft)}</span>
    </div>
  )
}
