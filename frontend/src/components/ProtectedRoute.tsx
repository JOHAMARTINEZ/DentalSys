import { Navigate, Outlet } from 'react-router-dom'

import { cerrarSesion, getRol, getToken } from '../services/api'
import type { Rol } from '../services/api'

interface ProtectedRouteProps {
  allowedRoles?: Rol[]
}

function ProtectedRoute({
  allowedRoles,
}: ProtectedRouteProps) {
  const token = getToken()
  const rol = getRol()

  if (!token) {
    return <Navigate to="/login" replace />
  }

  if (!rol) {
    cerrarSesion()
    return <Navigate to="/login" replace />
  }

  if (!allowedRoles || allowedRoles.length === 0) {
    return <Outlet />
  }

  if (!allowedRoles.includes(rol)) {
    if (rol === 'PACIENTE') {
      return <Navigate to="/portal" replace />
    }

    return <Navigate to="/gestion/inicio" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
