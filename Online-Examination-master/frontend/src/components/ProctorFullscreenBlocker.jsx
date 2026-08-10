export default function ProctorFullscreenBlocker({ onEnterFullscreen }) {
  return (
    <div className="fullscreen-blocker">
      <div className="fullscreen-blocker-card">
        <h2>Proctoring violation</h2>
        <p>
          You left fullscreen mode (ESC or browser button). This has been logged.
          You must return to fullscreen to continue the exam.
        </p>
        <button type="button" className="btn btn-primary btn-lg" onClick={onEnterFullscreen}>
          Return to fullscreen
        </button>
      </div>
    </div>
  )
}
