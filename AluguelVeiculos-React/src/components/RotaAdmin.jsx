import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function RotaAdmin({ children }) {
  const { autenticado, isAdmin } = useAuth()

  if (!autenticado) {
    return <Navigate to="/login" replace />
  }

  if (!isAdmin) {
    return <Navigate to="/veiculos" replace />
  }

  return children
}