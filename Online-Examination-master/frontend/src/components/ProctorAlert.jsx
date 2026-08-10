import { useEffect } from 'react'

export default function ProctorAlert({ alert, onDismiss }) {
  useEffect(() => {
    if (!alert) return undefined
    const timer = setTimeout(() => onDismiss?.(), 6000)
    return () => clearTimeout(timer)
  }, [alert, onDismiss])

  if (!alert) return null

  const severityClass =
    alert.severity === 'critical'
      ? 'proctor-alert-critical'
      : alert.severity === 'warning'
        ? 'proctor-alert-warning'
        : 'proctor-alert-info'

  return (
    <div className={`proctor-alert-banner ${severityClass}`} role="alert">
      <div className="proctor-alert-icon">⚠</div>
      <div className="proctor-alert-body">
        <strong>Proctoring alert</strong>
        <p>{alert.message}</p>
      </div>
      <button type="button" className="proctor-alert-close" onClick={onDismiss} aria-label="Dismiss">
        ×
      </button>
    </div>
  )
}
