import { useEffect, useRef, useState } from 'react'

import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'

import { TINTA, textoSobre } from './paleta'

export interface ParteSegmentada {
  clave: string
  nombre: string
  valor: number
  color: string
}

interface BarraSegmentadaProps {
  partes: ParteSegmentada[]
  formato: (valor: number) => string
  descripcion: string
}

function BarraSegmentada({ partes, formato, descripcion }: BarraSegmentadaProps) {
  const contenedor = useRef<HTMLDivElement>(null)
  const [ancho, setAncho] = useState(0)

  useEffect(() => {
    const nodo = contenedor.current
    if (!nodo) return
    const observador = new ResizeObserver(([entrada]) => setAncho(entrada.contentRect.width))
    observador.observe(nodo)
    return () => observador.disconnect()
  }, [])

  const visibles = partes.filter((p) => p.valor > 0)
  const total = visibles.reduce((suma, p) => suma + p.valor, 0)
  const porcentaje = (valor: number) => (total > 0 ? Math.round((valor / total) * 100) : 0)
  const espacioUtil = Math.max(ancho - (visibles.length - 1) * 2, 0)

  return (
    <Box>
      <Box
        ref={contenedor}
        role="img"
        aria-label={`${descripcion}: ${visibles.map((p) => `${p.nombre} ${formato(p.valor)} (${porcentaje(p.valor)} %)`).join(', ')}`}
        sx={{ display: 'flex', gap: '2px', height: 28 }}
      >
        {total === 0 && <Box sx={{ flex: 1, borderRadius: '4px', bgcolor: '#eef2f7' }} />}
        {visibles.map((p) => {
          const anchoParte = (p.valor / total) * espacioUtil
          const etiqueta = `${porcentaje(p.valor)} %`
          const cabe = anchoParte >= etiqueta.length * 7.5 + 14
          return (
            <Tooltip key={p.clave} title={`${p.nombre}: ${formato(p.valor)} · ${porcentaje(p.valor)} %`}>
              <Box
                tabIndex={0}
                sx={{
                  flex: `${p.valor} 1 0`,
                  minWidth: 3,
                  borderRadius: '4px',
                  bgcolor: p.color,
                  color: textoSobre(p.color),
                  display: 'flex',
                  alignItems: 'center',
                  pl: 1,
                  fontSize: '0.76rem',
                  fontWeight: 800,
                  outline: 'none',
                  transition: 'filter .15s ease',
                  '&:hover, &:focus-visible': { filter: 'brightness(1.08)' },
                }}
              >
                {cabe ? etiqueta : null}
              </Box>
            </Tooltip>
          )
        })}
      </Box>
      <Stack direction="row" sx={{ flexWrap: 'wrap', columnGap: 2, rowGap: 0.5, mt: 1.25 }}>
        {partes.map((p) => (
          <Stack key={p.clave} direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
            <Box sx={{ width: 10, height: 10, borderRadius: '2px', bgcolor: p.color }} />
            <Typography variant="caption" sx={{ fontWeight: 600, color: TINTA.secundaria }}>
              {p.nombre} <Box component="span" sx={{ color: TINTA.primaria, fontWeight: 800 }}>{formato(p.valor)}</Box>
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Box>
  )
}

export default BarraSegmentada
