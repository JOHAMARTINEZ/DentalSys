import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

interface Props {
  titulo: string
  valor: ReactNode
  icono?: ReactNode
  detalle?: string
  cargando?: boolean
  indice?: number
  destacado?: boolean
  numero?: number
  formato?: (valor: number) => string
}

const formatoEntero = (valor: number) => Math.round(valor).toLocaleString('es-CL')

function useConteo(objetivo: number | null, duracion = 650): number | null {
  const [actual, setActual] = useState<number | null>(null)
  const anterior = useRef(0)

  useEffect(() => {
    if (objetivo === null) {
      setActual(null)
      return
    }
    const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const desde = anterior.current
    anterior.current = objetivo
    if (reducir || desde === objetivo) {
      setActual(objetivo)
      return
    }
    let cuadro = 0
    const inicio = performance.now()
    const paso = (ahora: number) => {
      const avance = Math.min(1, (ahora - inicio) / duracion)
      const suavizado = 1 - Math.pow(1 - avance, 3)
      setActual(desde + (objetivo - desde) * suavizado)
      if (avance < 1) cuadro = requestAnimationFrame(paso)
    }
    cuadro = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(cuadro)
  }, [objetivo, duracion])

  if (objetivo === null) return null
  return actual ?? 0
}

function Indicador({ titulo, valor, icono, detalle, cargando, indice = 0, destacado, numero, formato }: Props) {
  const objetivo = typeof numero === 'number' ? numero : typeof valor === 'number' ? valor : null
  const animado = useConteo(cargando ? null : objetivo)
  const contenido = objetivo !== null && animado !== null ? (formato ?? formatoEntero)(animado) : valor

  return (
    <Card
      sx={{
        p: 2,
        height: '100%',
        animation: `md-aparecer .45s ${indice * 60}ms cubic-bezier(.2,.8,.2,1) both`,
        '&:hover': { borderColor: 'primary.light', boxShadow: '0 12px 26px -20px var(--rol-sombra)' },
      }}
    >
      <Stack direction="row" spacing={1.5} sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
            {titulo}
          </Typography>
          {cargando ? (
            <Skeleton width={44} height={42} />
          ) : (
            <Typography sx={{ fontSize: '1.7rem', fontWeight: 800, lineHeight: 1.35, color: destacado ? 'primary.main' : 'text.primary' }}>
              {contenido}
            </Typography>
          )}
          {detalle && (
            <Typography variant="caption" color="text.secondary">
              {detalle}
            </Typography>
          )}
        </Box>
        {icono && (
          <Box
            sx={{
              width: 40,
              height: 40,
              flexShrink: 0,
              borderRadius: 2.5,
              display: 'grid',
              placeItems: 'center',
              color: 'var(--rol-main)',
              backgroundColor: 'var(--rol-tint)',
              '& svg': { fontSize: 22 },
            }}
          >
            {icono}
          </Box>
        )}
      </Stack>
    </Card>
  )
}

export default Indicador
