import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import Layout from './components/layout/Layout'
import PortalLayout from './components/layout/PortalLayout'
import ProtectedRoute from './components/ProtectedRoute'

import Home from './pages/Home'
import Login from './pages/Login'
import NoEncontrado from './pages/NoEncontrado'

import Inicio from './pages/Inicio'
import Pacientes from './pages/Pacientes'
import Agenda from './pages/Agenda'
import FichaClinica from './pages/FichaClinica'
import Presupuestos from './pages/Presupuestos'
import Usuarios from './pages/Usuarios'
import Horarios from './pages/Horarios'
import Tratamientos from './pages/Tratamientos'
import Pagos from './pages/Pagos'
import Estadisticas from './pages/Estadisticas'

import PortalPaciente from './pages/PortalPaciente'
import MisCitas from './pages/MisCitas'
import ReservarCita from './pages/ReservarCita'
import MisAtenciones from './pages/MisAtenciones'
import MisPresupuestos from './pages/MisPresupuestos'
import MisPagos from './pages/MisPagos'
import MiPerfil from './pages/MiPerfil'
import Registro from './pages/Registro'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/reservar" element={<ReservarCita />} />

        <Route element={<ProtectedRoute allowedRoles={['PACIENTE']} />}>
          <Route path="/portal" element={<PortalLayout />}>
            <Route index element={<PortalPaciente />} />
            <Route path="citas" element={<MisCitas />} />
            <Route path="atenciones" element={<MisAtenciones />} />
            <Route path="presupuestos" element={<MisPresupuestos />} />
            <Route path="pagos" element={<MisPagos />} />
            <Route path="perfil" element={<MiPerfil />} />
          </Route>
          <Route path="/portal/reservar-cita" element={<ReservarCita />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'ODONTOLOGO', 'RECEPCIONISTA']} />}>
          <Route path="/gestion" element={<Layout />}>
            <Route index element={<Navigate to="/gestion/inicio" replace />} />

            <Route path="inicio" element={<Inicio />} />
            <Route path="pacientes" element={<Pacientes />} />
            <Route path="agenda" element={<Agenda />} />
            <Route path="horarios" element={<Horarios />} />

            <Route element={<ProtectedRoute allowedRoles={['ODONTOLOGO']} />}>
              <Route path="ficha-clinica" element={<FichaClinica />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'ODONTOLOGO']} />}>
              <Route path="tratamientos" element={<Tratamientos />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['ODONTOLOGO', 'RECEPCIONISTA']} />}>
              <Route path="presupuestos" element={<Presupuestos />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'RECEPCIONISTA']} />}>
              <Route path="pagos" element={<Pagos />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
              <Route path="usuarios" element={<Usuarios />} />
              <Route path="estadisticas" element={<Estadisticas />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<NoEncontrado />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
