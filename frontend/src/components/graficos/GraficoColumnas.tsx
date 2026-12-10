import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'

import { TINTA, techoAmigable } from './paleta'

export interface SerieColumnas {
  clave: string
  nombre: string
  color: string
  valores: number[]
}

interface GraficoColumnasProps {
  categorias: string[]
  titulos: string[]
  series: SerieColumnas[]
  formato: (valor: number) => string
  formatoEje: (valor: number) => string
  descripcion: string
  alto?: number
  notaUltima?: string
}

const ANCHO = 640
const MARGEN = { arriba: 24, derecha: 8, abajo: 30, izquierda: 56 }

function rutaColumna(x: number, y: number, ancho: number, alto: number, redondeo: number): string {
  const r = Math.min(redondeo, alto / 2, ancho / 2)
  const abajo = y + alto
  return `M${x} ${abajo}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + ancho - r}Q${x + ancho} ${y} ${x + ancho} ${y + r}V${abajo}Z`
}

function GraficoColumnas({ categorias, titulos, series, formato, formatoEje, descripcion, alto = 250, notaUltima }: GraficoColumnasProps) {
  const totales = categorias.map((_, i) => series.reduce((suma, s) => suma + (s.valores[i] ?? 0), 0))
  const techo = techoAmigable(Math.max(...totales, 0))
  const anchoPlot = ANCHO - MARGEN.izquierda - MARGEN.derecha
  const altoPlot = alto - MARGEN.arriba - MARGEN.abajo
  const banda = anchoPlot / Math.max(categorias.length, 1)
  const anchoBarra = Math.min(24, banda * 0.5)
  const escala = (valor: number) => (valor / techo) * altoPlot
  const base = MARGEN.arriba + altoPlot
  const marcas = [0, 1, 2, 3, 4].map((i) => (techo / 4) * i)

  return (
    <Box>
      {series.length > 1 && (
        <Stack direction="row" sx={{ flexWrap: 'wrap', columnGap: 2, rowGap: 0.5, mb: 1.25 }}>
          {series.map((s) => (
            <Stack key={s.clave} direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
              <Box sx={{ width: 10, height: 10, borderRadius: '2px', bgcolor: s.color }} />
              <Typography variant="caption" sx={{ fontWeight: 600, color: TINTA.secundaria }}>{s.nombre}</Typography>
            </Stack>
          ))}
        </Stack>
      )}
      <Box
        sx={{
          '& .md-banda': { fill: 'transparent', transition: 'fill .15s ease', outline: 'none', cursor: 'default' },
          '& .md-banda:hover, & .md-banda:focus-visible': { fill: 'rgba(15,23,42,.045)' },
        }}
      >
        <svg viewBox={`0 0 ${ANCHO} ${alto}`} width="100%" role="img" aria-label={descripcion} style={{ display: 'block', overflow: 'visible' }}>
          {marcas.map((m) => {
            const y = base - escala(m)
            return (
              <g key={m}>
                {m > 0 && <line x1={MARGEN.izquierda} x2={ANCHO - MARGEN.derecha} y1={y} y2={y} stroke={TINTA.grilla} strokeWidth={1} />}
                <text x={MARGEN.izquierda - 8} y={y + 4} textAnchor="end" fontSize={11} fill={TINTA.secundaria} style={{ fontVariantNumeric: 'tabular-nums' }}>
                  {formatoEje(m)}
                </text>
              </g>
            )
          })}
          <line x1={MARGEN.izquierda} x2={ANCHO - MARGEN.derecha} y1={base} y2={base} stroke={TINTA.base} strokeWidth={1} />

          {categorias.map((categoria, i) => {
            const centro = MARGEN.izquierda + banda * i + banda / 2
            const x = centro - anchoBarra / 2
            const visibles = series.filter((s) => (s.valores[i] ?? 0) > 0)
            const ultima = visibles[visibles.length - 1]
            return (
              <g key={categoria + i}>
                <Tooltip
                  placement="top"
                  title={(
                    <Box sx={{ py: 0.25, minWidth: 170 }}>
                      <Typography sx={{ fontSize: '0.74rem', opacity: 0.8, textTransform: 'capitalize' }}>{titulos[i]}</Typography>
                      <Typography sx={{ fontWeight: 800, fontSize: '0.95rem' }}>{formato(totales[i])} en total</Typography>
                      {series.map((s) => (
                        <Stack key={s.clave} direction="row" spacing={1} sx={{ alignItems: 'center', mt: 0.4 }}>
                          <Box sx={{ width: 12, height: 3, borderRadius: 2, bgcolor: s.color, flexShrink: 0 }} />
                          <Typography sx={{ fontWeight: 800, fontSize: '0.8rem' }}>{formato(s.valores[i] ?? 0)}</Typography>
                          <Typography sx={{ fontSize: '0.76rem', opacity: 0.8 }}>{s.nombre}</Typography>
                        </Stack>
                      ))}
                    </Box>
                  )}
                >
                  <rect
                    className="md-banda"
                    x={MARGEN.izquierda + banda * i + 2}
                    y={MARGEN.arriba - 10}
                    width={banda - 4}
                    height={altoPlot + 10}
                    rx={8}
                    tabIndex={0}
                    aria-label={`${titulos[i]}: ${series.map((s) => `${s.nombre} ${formato(s.valores[i] ?? 0)}`).join(', ')}`}
                  />
                </Tooltip>
                <g pointerEvents="none">
                  {series.map((s, k) => {
                    const valor = s.valores[i] ?? 0
                    if (valor <= 0) return null
                    const debajo = series.slice(0, k).reduce((suma, otra) => suma + (otra.valores[i] ?? 0), 0)
                    const altoSegmento = escala(valor)
                    const yInferior = base - escala(debajo)
                    const separacion = altoSegmento > 3 && debajo > 0 ? 2 : 0
                    const altoVisible = Math.max(altoSegmento - separacion, 0.5)
                    const yTope = yInferior - altoSegmento
                    return s === ultima
                      ? <path key={s.clave} d={rutaColumna(x, yTope, anchoBarra, altoVisible, 4)} fill={s.color} />
                      : <rect key={s.clave} x={x} y={yTope} width={anchoBarra} height={altoVisible} fill={s.color} />
                  })}
                  {totales[i] > 0 && (
                    <text x={centro} y={base - escala(totales[i]) - 7} textAnchor="middle" fontSize={11} fontWeight={700} fill={TINTA.primaria}>
                      {formatoEje(totales[i])}
                    </text>
                  )}
                  <text x={centro} y={base + 18} textAnchor="middle" fontSize={11.5} fontWeight={600} fill={TINTA.secundaria}>
                    {categoria}{notaUltima && i === categorias.length - 1 ? '*' : ''}
                  </text>
                </g>
              </g>
            )
          })}
        </svg>
      </Box>
      {notaUltima && (
        <Typography variant="caption" sx={{ display: 'block', mt: 0.5, color: TINTA.secundaria }}>* {notaUltima}</Typography>
      )}
    </Box>
  )
}

export default GraficoColumnas
