import { useNavigate } from 'react-router-dom'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { ThemeProvider } from '@mui/material/styles'

import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined'

import Logo from '../components/marca/Logo'
import { getRol } from '../services/api'
import { COLORES, FONDO_OSCURO, GRADIENTE, GRADIENTE_TEXTO, temaPublico } from '../tema/tema'

function NoEncontrado() {
  const navigate = useNavigate()
  const rol = getRol()
  const inicio = rol === 'PACIENTE' ? '/portal' : rol ? '/gestion/inicio' : '/'
  const textoInicio = rol === 'PACIENTE' ? 'Ir a mi portal' : rol ? 'Ir al panel de gestión' : 'Ir al inicio'

  return (
    <ThemeProvider theme={temaPublico}>
      <Box sx={{ minHeight: '100vh', position: 'relative', overflow: 'hidden', color: '#fff', background: FONDO_OSCURO }}>
        <Box aria-hidden sx={{ position: 'absolute', top: -160, right: -120, width: 520, height: 520, borderRadius: '50%', background: 'radial-gradient(circle, rgba(37,99,235,.5), transparent 65%)', filter: 'blur(20px)' }} />
        <Box aria-hidden sx={{ position: 'absolute', bottom: -200, left: -140, width: 460, height: 460, borderRadius: '50%', background: 'radial-gradient(circle, rgba(34,211,238,.22), transparent 65%)', filter: 'blur(20px)' }} />

        <Box sx={{ position: 'relative', px: { xs: 3, md: 6 }, py: 3 }}>
          <Logo oscuro onClick={() => navigate('/')} />
        </Box>

        <Stack spacing={3} sx={{ position: 'relative', alignItems: 'center', textAlign: 'center', px: 3, pt: { xs: 8, md: 12 }, pb: 10 }}>
          <Typography sx={{ fontWeight: 800, fontSize: { xs: '6rem', md: '8.5rem' }, lineHeight: 1, letterSpacing: '-0.05em', ...GRADIENTE_TEXTO }}>
            404
          </Typography>
          <Typography variant="h2" sx={{ fontSize: { xs: '1.8rem', md: '2.4rem' } }}>
            No encontramos esta página
          </Typography>
          <Typography sx={{ maxWidth: 520, color: 'rgba(255,255,255,.72)', fontSize: '1.05rem', lineHeight: 1.7 }}>
            Es posible que el enlace esté incompleto o que la página haya cambiado de lugar.
            Puedes volver al inicio o reservar tu hora directamente.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <Button variant="contained" size="large" startIcon={<ArrowBackRoundedIcon />} onClick={() => navigate(inicio)}
              sx={{ background: GRADIENTE, boxShadow: '0 16px 36px -12px rgba(37,99,235,.9)' }}>
              {textoInicio}
            </Button>
            {rol !== 'ADMIN' && rol !== 'RECEPCIONISTA' && rol !== 'ODONTOLOGO' && (
              <Button variant="outlined" size="large" startIcon={<EventAvailableOutlinedIcon />}
                onClick={() => navigate(rol === 'PACIENTE' ? '/portal/reservar-cita' : '/reservar')}
                sx={{ color: '#fff', borderColor: 'rgba(255,255,255,.3)', '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,.06)' } }}>
                Reservar hora
              </Button>
            )}
          </Stack>
          <Typography variant="caption" sx={{ color: COLORES.blueLight, pt: 2 }}>
            Clínica Más Dent · Plataforma DentalSys
          </Typography>
        </Stack>
      </Box>
    </ThemeProvider>
  )
}

export default NoEncontrado
