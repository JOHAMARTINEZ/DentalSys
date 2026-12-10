import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { ThemeProvider } from '@mui/material/styles'

import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded'
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined'

import { Marca } from './marca/Logo'
import { COLORES, FONDO_OSCURO, temaPublico } from '../tema/tema'

interface Props {
  children: ReactNode
}

interface Estado {
  error: Error | null
}

class ErrorBoundary extends Component<Props, Estado> {
  state: Estado = { error: null }

  static getDerivedStateFromError(error: Error): Estado {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Error no controlado en la interfaz', error, info.componentStack)
  }

  render() {
    if (!this.state.error) {
      return this.props.children
    }

    return (
      <ThemeProvider theme={temaPublico}>
        <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 3, background: FONDO_OSCURO, color: '#fff' }}>
          <Stack spacing={2.5} sx={{ maxWidth: 520, alignItems: 'center', textAlign: 'center' }}>
            <Marca tamano={64} />
            <Typography variant="h4" sx={{ fontSize: { xs: '1.7rem', sm: '2.1rem' } }}>
              Algo no salió como esperábamos
            </Typography>
            <Typography sx={{ color: 'rgba(255,255,255,.72)', lineHeight: 1.7 }}>
              Ocurrió un error inesperado al mostrar esta página. Tus datos están a salvo:
              vuelve a cargar la página o regresa al inicio para continuar.
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <Button
                variant="contained"
                size="large"
                startIcon={<RefreshRoundedIcon />}
                onClick={() => window.location.reload()}
                sx={{ background: `linear-gradient(135deg, ${COLORES.blue} 0%, ${COLORES.cyan} 100%)` }}
              >
                Volver a cargar
              </Button>
              <Button
                variant="outlined"
                size="large"
                startIcon={<HomeOutlinedIcon />}
                onClick={() => window.location.assign('/')}
                sx={{ color: '#fff', borderColor: 'rgba(255,255,255,.35)', '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,.06)' } }}
              >
                Ir al inicio
              </Button>
            </Stack>
          </Stack>
        </Box>
      </ThemeProvider>
    )
  }
}

export default ErrorBoundary
