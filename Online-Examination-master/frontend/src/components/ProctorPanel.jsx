export default function ProctorPanel({
  videoRef,
  warnings,
  tabSwitches,
  fullscreen,
  webcamOk,
  faceCount = 0,
  faceScanReady = false,
}) {
  const faceStatus = !webcamOk
    ? 'warn'
    : !faceScanReady
      ? 'warn'
      : faceCount === 0
        ? 'danger'
        : faceCount > 1
          ? 'danger'
          : 'ok'

  const faceLabel = !webcamOk
    ? 'Webcam not connected'
    : !faceScanReady
      ? 'Face scan loading...'
      : faceCount === 0
        ? 'No face detected'
        : faceCount === 1
          ? 'Single face OK'
          : `${faceCount} faces — ALERT!`

  return (
    <aside className="proctor-panel">
      <h4>Proctoring active</h4>

      <div className="proctor-status">
        <span className={`status-dot ${fullscreen ? 'ok' : 'warn'}`} />
        Fullscreen {fullscreen ? 'active' : 'required'}
      </div>
      <div className="proctor-status">
        <span className={`status-dot ${webcamOk ? 'ok' : 'warn'}`} />
        Webcam {webcamOk ? 'active' : 'not connected'}
      </div>
      <div className="proctor-status">
        <span className={`status-dot ${faceStatus}`} />
        {faceLabel}
      </div>
      <div className="proctor-status">
        <span className={`status-dot ${tabSwitches === 0 ? 'ok' : 'danger'}`} />
        Tab switches: {tabSwitches}
      </div>

      <div className="webcam-box">
        <video ref={videoRef} autoPlay muted playsInline className="webcam-feed" />
        {!webcamOk && <p className="webcam-placeholder">Camera preview</p>}
      </div>

      {faceScanReady && faceCount > 1 && (
        <div className="warning-item warning-item-live">
          LIVE: {faceCount} faces detected — violation!
        </div>
      )}

      {warnings.length > 0 && (
        <div className="warnings-list">
          <p className="warnings-title">Recent warnings</p>
          {warnings.map((w) => (
            <p key={w.id} className="warning-item">
              {w.message}
            </p>
          ))}
        </div>
      )}
    </aside>
  )
}
