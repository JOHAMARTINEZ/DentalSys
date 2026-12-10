import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

import Box from '@mui/material/Box'
import Container from '@mui/material/Container'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import type { SxProps, Theme } from '@mui/material/styles'
import type { SvgIconComponent } from '@mui/icons-material'

import { COLORES } from '../../tema/tema'

export function Reveal({ children, delay = 0, sx }: { children: ReactNode; delay?: number; sx?: SxProps<Theme> }) {
  const ref = useRef<HTMLDivElement>(null)
  const reducir = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const nodo = ref.current
    if (!nodo || reducir) return
    const observador = new IntersectionObserver(([entrada]) => {
      if (entrada.isIntersecting) {
        setVisible(true)
        observador.disconnect()
      }
    }, { threshold: 0.15 })
    observador.observe(nodo)
    return () => observador.disconnect()
  }, [reducir])

  const mostrar = visible || reducir
  return (
    <Box
      ref={ref}
      sx={[
        {
          opacity: mostrar ? 1 : 0,
          transform: mostrar ? 'none' : 'translateY(28px)',
          transition: `opacity .8s ease ${delay}ms, transform .8s cubic-bezier(.2,.7,.2,1) ${delay}ms`,
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {children}
    </Box>
  )
}

export function IconBadge({ icon: Icono, size = 52, className, dark = false }: { icon: SvgIconComponent; size?: number; className?: string; dark?: boolean }) {
  return (
    <Box
      className={className}
      sx={{
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: 3.5,
        display: 'grid',
        placeItems: 'center',
        bgcolor: dark ? 'rgba(255,255,255,.08)' : COLORES.tint,
        color: dark ? COLORES.cyan : 'primary.main',
        border: dark ? '1px solid rgba(255,255,255,.12)' : 'none',
        transition: 'background .3s, color .3s',
      }}
    >
      <Icono fontSize={size < 50 ? 'small' : 'medium'} />
    </Box>
  )
}

export function Section({ id, tone = '#ffffff', children }: { id?: string; tone?: string; children: ReactNode }) {
  return (
    <Box component="section" id={id} sx={{ py: { xs: 9, md: 13 }, bgcolor: tone, scrollMarginTop: 64 }}>
      <Container maxWidth="lg">{children}</Container>
    </Box>
  )
}

export function SectionTitle({ overline, title, destacado, subtitle, left = false }: {
  overline: string
  title: string
  destacado?: string
  subtitle?: string
  left?: boolean
}) {
  return (
    <Reveal sx={{ textAlign: left ? 'left' : 'center', maxWidth: left ? 'none' : 680, mx: left ? 0 : 'auto', mb: { xs: 5, md: 7 } }}>
      <Typography
        variant="overline"
        sx={{ display: 'inline-block', color: 'primary.main', bgcolor: COLORES.tint, px: 1.5, py: 0.25, borderRadius: 999 }}
      >
        {overline}
      </Typography>
      <Typography variant="h2" sx={{ mt: 2, fontSize: { xs: '2rem', md: '2.75rem' } }}>
        {title}
        {destacado && (
          <>
            {' '}
            <Box
              component="span"
              sx={{
                background: `linear-gradient(90deg, ${COLORES.blue}, ${COLORES.cyan})`,
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                color: 'transparent',
              }}
            >
              {destacado}
            </Box>
          </>
        )}
      </Typography>
      {subtitle && (
        <Typography sx={{ mt: 2, color: 'text.secondary', fontSize: '1.08rem', lineHeight: 1.7 }}>{subtitle}</Typography>
      )}
    </Reveal>
  )
}
