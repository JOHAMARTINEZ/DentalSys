import { useState } from 'react'
import type { ChangeEvent, FormEvent, ReactNode } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import CircularProgress from '@mui/material/CircularProgress'
import FormControlLabel from '@mui/material/FormControlLabel'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { ThemeProvider } from '@mui/material/styles'

import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded'
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined'
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import MedicalInformationOutlinedIcon from '@mui/icons-material/MedicalInformationOutlined'
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined'
import PersonAddAltOutlinedIcon from '@mui/icons-material/PersonAddAltOutlined'
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined'
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined'
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined'

import { API_URL, getRol, getToken } from '../services/api'
import Logo from '../components/marca/Logo'
import { COLORES, GRADIENTE, GRADIENTE_TEXTO, temaPublico } from '../tema/tema'

interface LoginForm {
  identifier: string
  password: string
}

interface LoginResponse {
  token?: string
  username?: string
  rol?: string
  idUsuario?: number
  correo?: string
  rut?: string
  nombres?: string
  apellidos?: string
  message?: string
}

function sesionVigente(): boolean {
  const token = getToken()
  if (!token) return false
  try {
    const carga = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const datos = JSON.parse(atob(carga)) as { exp?: number }
    return typeof datos.exp === 'number' && datos.exp * 1000 > Date.now()
  } catch {
    return false
  }
}

function Ventaja({ icono, texto }: { icono: ReactNode; texto: string }) {
  return (
    <Stack direction="row" spacing={1.75} sx={{ alignItems: 'center' }}>
      <Box
        sx={{
          width: 42,
          height: 42,
          flexShrink: 0,
          borderRadius: 3,
          display: 'grid',
          placeItems: 'center',
          bgcolor: 'rgba(255,255,255,.08)',
          border: '1px solid rgba(255,255,255,.12)',
          color: '#67e8f9',
          '& svg': { fontSize: 21 },
        }}
      >
        {icono}
      </Box>
      <Typography sx={{ fontWeight: 600, color: 'rgba(255,255,255,.9)' }}>{texto}</Typography>
    </Stack>
  )
}

function Login() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const sesionExpirada = searchParams.get('sesion') === 'expirada'

  const usuarioRecordado = localStorage.getItem('dentalsys_remembered_user') || ''

  const [formData, setFormData] = useState<LoginForm>({ identifier: usuarioRecordado, password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [rememberUser, setRememberUser] = useState(Boolean(usuarioRecordado))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const rolActual = getRol()
  if (!sesionExpirada && rolActual && sesionVigente()) {
    return <Navigate to={rolActual === 'PACIENTE' ? '/portal' : '/gestion/inicio'} replace />
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target
    setFormData((previo) => ({ ...previo, [name]: value }))
    if (error) setError('')
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!formData.identifier.trim()) {
      setError('Ingresa tu usuario, correo o RUT.')
      return
    }

    if (!formData.password) {
      setError('Ingresa tu contraseña.')
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identificador: formData.identifier.trim(), password: formData.password }),
      })

      let data: LoginResponse | null = null
      try {
        data = await response.json()
      } catch {
        data = null
      }

      if (!response.ok) {
        if (response.status === 401) throw new Error('El usuario o la contraseña no son correctos.')
        if (response.status === 403) throw new Error(data?.message || 'Tu cuenta no tiene acceso al sistema. Consulta con administración.')
        throw new Error(data?.message || 'No fue posible iniciar sesión. Intenta nuevamente.')
      }

      if (!data?.token) {
        throw new Error('El servidor no entregó un token de autenticación.')
      }

      localStorage.setItem('dentalsys_token', data.token)
      localStorage.setItem('dentalsys_username', data.username || data.correo || formData.identifier.trim())
      if (data.rol) localStorage.setItem('dentalsys_rol', data.rol)
      localStorage.setItem('dentalsys_usuario', JSON.stringify({
        idUsuario: data.idUsuario,
        username: data.username,
        correo: data.correo,
        rut: data.rut,
        nombres: data.nombres,
        apellidos: data.apellidos,
        rol: data.rol,
      }))

      if (rememberUser) {
        localStorage.setItem('dentalsys_remembered_user', formData.identifier.trim())
      } else {
        localStorage.removeItem('dentalsys_remembered_user')
      }

      navigate(data.rol === 'PACIENTE' ? '/portal' : '/gestion/inicio', { replace: true })
    } catch (err) {
      if (err instanceof TypeError) {
        setError('No fue posible conectar con el servidor. Revisa que el backend esté encendido.')
      } else {
        setError(err instanceof Error ? err.message : 'No fue posible iniciar sesión.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <ThemeProvider theme={temaPublico}>
      <Box sx={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.08fr 1fr' }, bgcolor: '#fff' }}>
        <Box
          sx={{
            position: 'relative',
            overflow: 'hidden',
            color: '#fff',
            display: { xs: 'none', md: 'flex' },
            flexDirection: 'column',
            px: { md: 6, lg: 8 },
            py: 6,
            background: `linear-gradient(160deg, ${COLORES.navy} 0%, ${COLORES.navy2} 58%, ${COLORES.blueDark} 140%)`,
          }}
        >
          <Box
            aria-hidden
            sx={{
              position: 'absolute',
              inset: 0,
              backgroundImage: 'linear-gradient(rgba(255,255,255,.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.045) 1px, transparent 1px)',
              backgroundSize: '44px 44px',
              maskImage: 'radial-gradient(circle at 30% 40%, #000 0, transparent 75%)',
              WebkitMaskImage: 'radial-gradient(circle at 30% 40%, #000 0, transparent 75%)',
            }}
          />
          <Box aria-hidden sx={{ position: 'absolute', width: 420, height: 420, right: -140, top: -120, borderRadius: '50%', background: 'radial-gradient(circle, rgba(34,211,238,.35), transparent 65%)' }} />
          <Box aria-hidden sx={{ position: 'absolute', width: 520, height: 520, left: -200, bottom: -240, borderRadius: '50%', background: 'radial-gradient(circle, rgba(37,99,235,.45), transparent 65%)' }} />

          <Box sx={{ position: 'relative' }}>
            <Logo oscuro tamano={46} subtitulo="DentalSys · Clínica dental en Puente Alto" onClick={() => navigate('/')} />
          </Box>

          <Box sx={{ position: 'relative', my: 'auto', py: 6, animation: 'md-aparecer .6s ease-out both' }}>
            <Typography variant="h1" sx={{ fontSize: { md: '2.6rem', lg: '3.1rem' }, maxWidth: 560 }}>
              Toda la clínica, <Box component="span" sx={GRADIENTE_TEXTO}>en un solo lugar</Box>
            </Typography>
            <Typography sx={{ mt: 2, mb: 4.5, color: 'rgba(255,255,255,.72)', fontSize: '1.05rem', lineHeight: 1.65, maxWidth: 520 }}>
              Agenda de ambas sucursales, ficha clínica con odontograma, presupuestos y pagos. Cada perfil ve solo lo que necesita.
            </Typography>
            <Stack spacing={1.75}>
              <Ventaja icono={<CalendarMonthOutlinedIcon />} texto="Agenda por sucursal y odontólogo" />
              <Ventaja icono={<MedicalInformationOutlinedIcon />} texto="Ficha clínica y odontograma digital" />
              <Ventaja icono={<PaymentsOutlinedIcon />} texto="Presupuestos, abonos y comprobantes" />
            </Stack>
          </Box>

          <Typography variant="body2" sx={{ position: 'relative', color: 'rgba(255,255,255,.45)' }}>
            © {new Date().getFullYear()} Clínica Más Dent · Plataforma DentalSys
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', flexDirection: 'column', px: { xs: 3, sm: 6, lg: 9 }, py: { xs: 3, md: 5 } }}>
          <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <Button startIcon={<ArrowBackRoundedIcon />} onClick={() => navigate('/')} sx={{ ml: -1, color: 'text.secondary', fontWeight: 700 }}>
              Volver al sitio
            </Button>
            <Box sx={{ display: { md: 'none' } }}>
              <Logo tamano={36} subtitulo="DentalSys" onClick={() => navigate('/')} />
            </Box>
          </Stack>

          <Box sx={{ my: 'auto', py: 4, width: '100%', maxWidth: 440, alignSelf: 'center', animation: 'md-aparecer .5s ease-out both' }}>
            <Typography variant="h4" sx={{ fontSize: { xs: '1.75rem', sm: '2rem' } }}>Te damos la bienvenida</Typography>
            <Typography color="text.secondary" sx={{ mt: 1, mb: 3.5 }}>Ingresa con tu usuario, correo o RUT.</Typography>

            {sesionExpirada && !error && (
              <Alert severity="info" sx={{ mb: 3, borderRadius: 3 }}>
                Tu sesión expiró. Inicia sesión nuevamente para continuar.
              </Alert>
            )}

            {error && (
              <Alert severity="error" sx={{ mb: 3, borderRadius: 3 }}>{error}</Alert>
            )}

            <Box component="form" onSubmit={handleSubmit} noValidate>
              <Stack spacing={2.25}>
                <TextField
                  label="Usuario, correo o RUT"
                  name="identifier"
                  size="medium"
                  value={formData.identifier}
                  onChange={handleChange}
                  autoComplete="username"
                  autoFocus={!usuarioRecordado}
                  disabled={loading}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonOutlineOutlinedIcon sx={{ color: '#7a8aa3' }} />
                        </InputAdornment>
                      ),
                      sx: { borderRadius: 3.5 },
                    },
                  }}
                />

                <TextField
                  label="Contraseña"
                  name="password"
                  size="medium"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  autoFocus={Boolean(usuarioRecordado)}
                  disabled={loading}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockOutlinedIcon sx={{ color: '#7a8aa3' }} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowPassword((previo) => !previo)}
                            edge="end"
                            disabled={loading}
                            aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                          >
                            {showPassword ? <VisibilityOffOutlinedIcon /> : <VisibilityOutlinedIcon />}
                          </IconButton>
                        </InputAdornment>
                      ),
                      sx: { borderRadius: 3.5 },
                    },
                  }}
                />

                <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}>
                  <FormControlLabel
                    control={<Checkbox checked={rememberUser} onChange={(event) => setRememberUser(event.target.checked)} disabled={loading} />}
                    label="Recordar usuario"
                  />
                  <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
                    ¿Problemas? Habla con administración
                  </Typography>
                </Stack>

                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  size="large"
                  disabled={loading}
                  endIcon={loading ? <CircularProgress size={20} color="inherit" /> : <ArrowForwardRoundedIcon />}
                  sx={{
                    height: 54,
                    borderRadius: 3.5,
                    fontWeight: 800,
                    background: GRADIENTE,
                    boxShadow: '0 18px 36px -16px rgba(37,99,235,.8)',
                    '& .MuiButton-endIcon': { transition: 'transform .2s' },
                    '&:hover .MuiButton-endIcon': { transform: 'translateX(3px)' },
                  }}
                >
                  {loading ? 'Ingresando…' : 'Ingresar'}
                </Button>
              </Stack>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.75, my: 3.5, color: '#94a3b8', fontSize: '0.82rem', fontWeight: 700, '&::before, &::after': { content: '""', height: '1px', bgcolor: 'divider', flex: 1 } }}>
              ¿Eres paciente?
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
              <Button variant="outlined" startIcon={<PersonAddAltOutlinedIcon />} onClick={() => navigate('/registro')} sx={{ height: 48, borderRadius: 3.5, fontWeight: 700 }}>
                Crear mi cuenta
              </Button>
              <Button variant="outlined" startIcon={<EventAvailableOutlinedIcon />} onClick={() => navigate('/reservar')} sx={{ height: 48, borderRadius: 3.5, fontWeight: 700 }}>
                Reservar sin cuenta
              </Button>
            </Box>

            <Stack direction="row" spacing={1} sx={{ mt: 3.5, justifyContent: 'center', alignItems: 'center', color: '#94a3b8' }}>
              <LockOutlinedIcon sx={{ fontSize: 16 }} />
              <Typography variant="caption" sx={{ fontWeight: 600 }}>
                Conexión protegida · tu sesión se cierra sola después de 1 hora
              </Typography>
            </Stack>
          </Box>
        </Box>
      </Box>
    </ThemeProvider>
  )
}

export default Login
