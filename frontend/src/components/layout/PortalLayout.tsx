import { useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'

import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Container from '@mui/material/Container'
import Divider from '@mui/material/Divider'
import Drawer from '@mui/material/Drawer'
import IconButton from '@mui/material/IconButton'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { ThemeProvider } from '@mui/material/styles'

import MenuRoundedIcon from '@mui/icons-material/MenuRounded'
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined'
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined'
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined'
import RequestQuoteOutlinedIcon from '@mui/icons-material/RequestQuoteOutlined'
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined'
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded'
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined'
import AddRoundedIcon from '@mui/icons-material/AddRounded'

import { cerrarSesion, getUsuarioSesion } from '../../services/api'
import Logo from '../marca/Logo'
import { COLORES, FONDO_OSCURO, GRADIENTE, temaPublico } from '../../tema/tema'

const MENU = [
  { label: 'Inicio', path: '/portal', icono: <HomeOutlinedIcon /> },
  { label: 'Mis citas', path: '/portal/citas', icono: <CalendarMonthOutlinedIcon /> },
  { label: 'Atenciones', path: '/portal/atenciones', icono: <HistoryOutlinedIcon /> },
  { label: 'Presupuestos', path: '/portal/presupuestos', icono: <RequestQuoteOutlinedIcon /> },
  { label: 'Pagos', path: '/portal/pagos', icono: <PaymentsOutlinedIcon /> },
  { label: 'Mi perfil', path: '/portal/perfil', icono: <PersonOutlineRoundedIcon /> },
]

const TITULOS: Record<string, { sobre: string; titulo: string; texto: string }> = {
  '/portal': { sobre: 'Tu portal', titulo: 'Hola', texto: 'Aquí tienes un resumen de tus horas, atenciones y pagos.' },
  '/portal/citas': { sobre: 'Mis horas', titulo: 'Mis citas', texto: 'Revisa tus próximas horas y el historial de tus visitas.' },
  '/portal/atenciones': { sobre: 'Mi historial', titulo: 'Mis atenciones', texto: 'Diagnósticos, indicaciones y tratamientos de tus atenciones.' },
  '/portal/presupuestos': { sobre: 'Mis tratamientos', titulo: 'Mis presupuestos', texto: 'Revisa, acepta o rechaza los presupuestos de tu odontólogo.' },
  '/portal/pagos': { sobre: 'Mis pagos', titulo: 'Pagos y comprobantes', texto: 'Tus saldos pendientes, pagos realizados y comprobantes.' },
  '/portal/perfil': { sobre: 'Mi cuenta', titulo: 'Mi perfil', texto: 'Tus datos de contacto, contraseña y notificaciones.' },
}

function PortalLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const usuario = getUsuarioSesion()
  const [menuMovil, setMenuMovil] = useState(false)
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)

  const ruta = location.pathname.replace(/\/$/, '') || '/portal'
  const encabezado = TITULOS[ruta] ?? TITULOS['/portal']
  const titulo = ruta === '/portal' ? `Hola, ${usuario.nombres || 'paciente'}` : encabezado.titulo
  const inicial = (usuario.nombres || usuario.username || 'P').charAt(0).toUpperCase()

  const salir = () => {
    cerrarSesion()
    navigate('/login', { replace: true })
  }

  const ir = (path: string) => {
    setMenuMovil(false)
    setAnchor(null)
    navigate(path)
  }

  return (
    <ThemeProvider theme={temaPublico}>
      <Box sx={{ minHeight: '100vh', bgcolor: COLORES.surface }}>
        <Box sx={{ position: 'relative', overflow: 'hidden', color: '#fff', pb: { xs: 11, md: 13 }, background: FONDO_OSCURO }}>
          <Box aria-hidden sx={{ position: 'absolute', top: -160, right: -120, width: 480, height: 480, borderRadius: '50%', background: 'radial-gradient(circle, rgba(37,99,235,.5), transparent 65%)', filter: 'blur(20px)' }} />
          <Box aria-hidden sx={{ position: 'absolute', bottom: -220, left: -140, width: 420, height: 420, borderRadius: '50%', background: 'radial-gradient(circle, rgba(34,211,238,.22), transparent 65%)', filter: 'blur(20px)' }} />

          <Container maxWidth="lg" sx={{ position: 'relative' }}>
            <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', py: 2.5, gap: 2 }}>
              <Logo oscuro onClick={() => ir('/portal')} />

              <Stack direction="row" spacing={0.5} sx={{ display: { xs: 'none', md: 'flex' } }}>
                {MENU.filter((m) => m.path !== '/portal/perfil').map((m) => {
                  const activo = ruta === m.path
                  return (
                    <Button
                      key={m.path}
                      onClick={() => ir(m.path)}
                      sx={{
                        color: activo ? '#fff' : 'rgba(255,255,255,.72)',
                        bgcolor: activo ? 'rgba(255,255,255,.1)' : 'transparent',
                        px: 1.75,
                        '&:hover': { bgcolor: 'rgba(255,255,255,.08)', color: '#fff' },
                      }}
                    >
                      {m.label}
                    </Button>
                  )
                })}
              </Stack>

              <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                <ButtonBase onClick={(e) => setAnchor(e.currentTarget)} sx={{ borderRadius: 999, display: { xs: 'none', md: 'flex' } }} aria-label="Opciones de la cuenta">
                  <Avatar sx={{ width: 38, height: 38, fontWeight: 800, background: GRADIENTE }}>{inicial}</Avatar>
                </ButtonBase>
                <IconButton onClick={() => setMenuMovil(true)} sx={{ color: '#fff', display: { md: 'none' } }} aria-label="Abrir menú">
                  <MenuRoundedIcon />
                </IconButton>
              </Stack>
            </Stack>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ justifyContent: 'space-between', alignItems: { sm: 'flex-end' }, mt: { xs: 3, md: 5 } }}>
              <Box>
                <Typography variant="overline" sx={{ color: COLORES.cyan }}>{encabezado.sobre}</Typography>
                <Typography variant="h1" sx={{ mt: 0.5, fontSize: { xs: '2rem', md: '2.7rem' } }}>{titulo}</Typography>
                <Typography sx={{ mt: 1, color: 'rgba(255,255,255,.72)', maxWidth: 560 }}>{encabezado.texto}</Typography>
              </Box>
              <Button
                variant="contained"
                size="large"
                startIcon={<AddRoundedIcon />}
                onClick={() => navigate('/portal/reservar-cita')}
                sx={{ background: GRADIENTE, boxShadow: '0 16px 36px -14px rgba(37,99,235,.8)', alignSelf: { xs: 'flex-start', sm: 'flex-end' }, whiteSpace: 'nowrap' }}
              >
                Reservar hora
              </Button>
            </Stack>
          </Container>
        </Box>

        <Container maxWidth="lg" sx={{ position: 'relative', mt: { xs: -8, md: -9 }, pb: 10 }}>
          <Box key={ruta} sx={{ animation: 'md-aparecer .35s cubic-bezier(.2,.8,.2,1)' }}>
            <Outlet />
          </Box>
        </Container>

        <Menu
          anchorEl={anchor}
          open={Boolean(anchor)}
          onClose={() => setAnchor(null)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          slotProps={{ paper: { sx: { mt: 1, minWidth: 220, borderRadius: 3 } } }}
        >
          <Box sx={{ px: 2, py: 1.25 }}>
            <Typography sx={{ fontWeight: 700 }}>{[usuario.nombres, usuario.apellidos].filter(Boolean).join(' ') || usuario.username}</Typography>
            <Typography variant="body2" color="text.secondary">{usuario.correo}</Typography>
          </Box>
          <Divider />
          <MenuItem onClick={() => ir('/portal/perfil')}>
            <ListItemIcon><PersonOutlineRoundedIcon fontSize="small" /></ListItemIcon>
            Mi perfil
          </MenuItem>
          <MenuItem onClick={salir} sx={{ color: 'error.main' }}>
            <ListItemIcon sx={{ color: 'inherit' }}><LogoutOutlinedIcon fontSize="small" /></ListItemIcon>
            Cerrar sesión
          </MenuItem>
        </Menu>

        <Drawer anchor="right" open={menuMovil} onClose={() => setMenuMovil(false)} slotProps={{ paper: { sx: { width: 280 } } }}>
          <Box sx={{ p: 2.5 }}>
            <Typography sx={{ fontWeight: 800 }}>{[usuario.nombres, usuario.apellidos].filter(Boolean).join(' ') || usuario.username}</Typography>
            <Typography variant="body2" color="text.secondary">Portal de pacientes</Typography>
          </Box>
          <Divider />
          <List sx={{ px: 1 }}>
            {MENU.map((m) => (
              <ListItemButton key={m.path} selected={ruta === m.path} onClick={() => ir(m.path)} sx={{ borderRadius: 2 }}>
                <ListItemIcon>{m.icono}</ListItemIcon>
                <ListItemText primary={m.label} />
              </ListItemButton>
            ))}
          </List>
          <Divider />
          <List sx={{ px: 1 }}>
            <ListItemButton onClick={salir} sx={{ borderRadius: 2, color: 'error.main' }}>
              <ListItemIcon sx={{ color: 'inherit' }}><LogoutOutlinedIcon /></ListItemIcon>
              <ListItemText primary="Cerrar sesión" />
            </ListItemButton>
          </List>
        </Drawer>
      </Box>
    </ThemeProvider>
  )
}

export default PortalLayout
