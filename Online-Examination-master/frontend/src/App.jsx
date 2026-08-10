import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import StudentDashboard from './pages/StudentDashboard'
import TeacherDashboard from './pages/TeacherDashboard'
import CreateExam from './pages/CreateExam'
import AddQuestions from './pages/AddQuestions'
import ExamInstructions from './pages/ExamInstructions'
import TakeExam from './pages/TakeExam'
import Results from './pages/Results'
import TeacherAttempts from './pages/TeacherAttempts'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            path="/student"
            element={
              <ProtectedRoute role="student">
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/exam/:examId/instructions"
            element={
              <ProtectedRoute role="student">
                <ExamInstructions />
              </ProtectedRoute>
            }
          />
          <Route
            path="/exam/:examId/take"
            element={
              <ProtectedRoute role="student">
                <TakeExam />
              </ProtectedRoute>
            }
          />
          <Route
            path="/results/:attemptId"
            element={
              <ProtectedRoute>
                <Results />
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher"
            element={
              <ProtectedRoute role="teacher">
                <TeacherDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/create-exam"
            element={
              <ProtectedRoute role="teacher">
                <CreateExam />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/exam/:examId/questions"
            element={
              <ProtectedRoute role="teacher">
                <AddQuestions />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/exam/:examId/attempts"
            element={
              <ProtectedRoute role="teacher">
                <TeacherAttempts />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
