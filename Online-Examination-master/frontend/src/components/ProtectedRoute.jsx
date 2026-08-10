import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, role }) {
  const { user, ready } = useAuth()

  if (!ready) {
    return (
      <div className="page-center">
        <p className="muted">Loading...</p>
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />

  if (role && user.role !== role) {
    const redirect = user.role === 'teacher' ? '/teacher' : '/student'
    return <Navigate to={redirect} replace />
  }

  return children
}
