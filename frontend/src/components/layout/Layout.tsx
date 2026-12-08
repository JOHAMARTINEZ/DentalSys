import { useMemo, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'

import Box from '@mui/material/Box'
import GlobalStyles from '@mui/material/GlobalStyles'
import { ThemeProvider } from '@mui/material/styles'

import Sidebar, { SIDEBAR_WIDTH } from './Sidebar'
import Header from './Header'
import AsistenteIA from '../AsistenteIA'
import { temaDeRol, variablesCss } from './temaRol'
import { getRol } from '../../services/api'
import { COLORES, crearTema } from '../../tema/tema'

function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  const rol = getRol()
  const temaRol = temaDeRol(rol)
  const theme = useMemo(
    () => crearTema({ main: temaRol.main, dark: temaRol.dark, light: temaRol.light }),
    [temaRol.main, temaRol.dark, temaRol.light],
  )

  return (
    <ThemeProvider theme={theme}>
      <GlobalStyles styles={{ ':root': variablesCss(temaRol) }} />

      <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: COLORES.surface }}>
        <Sidebar
          mobileOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
        />

        <Box
          component="main"
          sx={{
            flexGrow: 1,
            minWidth: 0,
            width: { md: `calc(100% - ${SIDEBAR_WIDTH}px)` },
          }}
        >
          <Header onMenuClick={() => setMobileOpen((abierto) => !abierto)} />

          <Box
            key={location.pathname}
            sx={{
              px: { xs: 2, sm: 3, lg: 4 },
              pt: { xs: 2.5, sm: 3.5 },
              pb: 12,
              maxWidth: 1440,
              mx: 'auto',
              animation: 'md-aparecer .35s cubic-bezier(.2,.8,.2,1)',
            }}
          >
            <Outlet />
          </Box>
        </Box>

        <AsistenteIA />
      </Box>
    </ThemeProvider>
  )
}

export default Layout
