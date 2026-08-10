import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Home() {
  const { user, ready, logout } = useAuth()

  const dashboardPath = user?.role === 'teacher' ? '/teacher' : '/student'

  return (
    <div className="home-page">
      <header className="home-header">
        <Link to="/" className="brand">
          ExamGuard
        </Link>
        <nav className="home-nav">
          {ready && user ? (
            <>
              <Link to={dashboardPath} className="btn btn-ghost">
                Dashboard
              </Link>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  logout()
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary">
                Register
              </Link>
            </>
          )}
        </nav>
      </header>

      <section className="home-hero">
        <div className="home-hero-text">
          <h1>Online Examination System with Proctoring</h1>
          <p>
            Secure online exams for students and teachers. Take timed tests with webcam
            monitoring, tab detection, and instant auto-grading.
          </p>
          <div className="home-hero-actions">
            {user ? (
              <Link to={dashboardPath} className="btn btn-primary btn-lg">
                Go to dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn btn-primary btn-lg">
                  Login
                </Link>
                <Link to="/register" className="btn btn-secondary btn-lg">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="home-features">
        <h2>Features</h2>
        <div className="home-feature-grid">
          <article className="home-feature-card">
            <h3>For Students</h3>
            <p>Take exams online with a timer, MCQ questions, and instant results.</p>
          </article>
          <article className="home-feature-card">
            <h3>For Teachers</h3>
            <p>Create exams, add questions, and review student scores and proctor logs.</p>
          </article>
          <article className="home-feature-card">
            <h3>Proctoring</h3>
            <p>Webcam face detection, fullscreen lock, ESC/tab alerts, and copy/paste block.</p>
          </article>
        </div>
      </section>

      <footer className="home-footer">
        <p>ExamGuard — Capstone Project</p>
      </footer>
    </div>
  )
}
