import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Layout({ children, title }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-left">
          <Link to="/" className="brand">
            ExamGuard
          </Link>
          {title && <span className="header-title">{title}</span>}
        </div>
        <div className="header-right">
          <Link to="/" className="btn btn-ghost btn-sm">
            Home
          </Link>
          <span className="user-badge">
            {user?.name} ({user?.email}) · <em>{user?.role}</em>
          </span>
          <button type="button" className="btn btn-ghost" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>
      <main className="app-main">{children}</main>
    </div>
  )
}
