import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

import { COLORES, GRADIENTE } from '../../tema/tema'

export function IconoDiente({ tamano = 22, color = '#fff', grosor = 2 }: { tamano?: number; color?: string; grosor?: number }) {
  return (
    <svg width={tamano} height={tamano} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={grosor}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: 'block' }}>
      <path d="M12 5.3C10.4 4 8.3 3.4 6.4 4 4.4 4.7 3.5 6.8 3.7 9.3c.2 2 .9 3.6 1.6 5.4.7 1.8 1 3.7 1.6 5.5.3.8 1.4.9 1.8.1.7-1.5.9-3.2 1.7-4.6.4-.7 1.4-.7 1.8 0 .8 1.4 1 3.1 1.7 4.6.4.8 1.5.7 1.8-.1.6-1.8.9-3.7 1.6-5.5.7-1.8 1.4-3.4 1.6-5.4.2-2.5-.7-4.6-2.7-5.3-1.9-.6-4 0-5.6 1.3z" />
      <path d="M8.6 8.6c1.1.8 2.2 1.1 3.4 1.1s2.3-.3 3.4-1.1" opacity=".75" />
    </svg>
  )
}

interface MarcaProps {
  tamano?: number
  gradiente?: string
  sombra?: string
}

export function Marca({ tamano = 40, gradiente = GRADIENTE, sombra = 'rgba(37,99,235,.7)' }: MarcaProps) {
  return (
    <Box
      sx={{
        width: tamano,
        height: tamano,
        flexShrink: 0,
        borderRadius: `${Math.round(tamano * 0.3)}px`,
        display: 'grid',
        placeItems: 'center',
        background: gradiente,
        boxShadow: `0 8px 24px -8px ${sombra}`,
      }}
    >
      <IconoDiente tamano={Math.round(tamano * 0.56)} />
    </Box>
  )
}

interface LogoProps {
  oscuro?: boolean
  subtitulo?: string
  onClick?: () => void
  tamano?: number
}

function Logo({ oscuro = false, subtitulo = 'Portal de pacientes · DentalSys', onClick, tamano = 40 }: LogoProps) {
  return (
    <Box
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) onClick()
      }}
      sx={{ display: 'flex', alignItems: 'center', gap: 1.5, cursor: onClick ? 'pointer' : 'default', outline: 'none' }}
    >
      <Marca tamano={tamano} />
      <Box>
        <Typography sx={{ fontWeight: 800, fontSize: '1.15rem', lineHeight: 1.2, color: oscuro ? '#fff' : COLORES.ink, transition: 'color .3s' }}>
          Más Dent
        </Typography>
        <Typography variant="caption" sx={{ color: oscuro ? 'rgba(255,255,255,.6)' : 'text.secondary', transition: 'color .3s' }}>
          {subtitulo}
        </Typography>
      </Box>
    </Box>
  )
}

export default Logo
