import { useMemo, useState } from 'react'
import type { KeyboardEvent } from 'react'

import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'

import CloseRoundedIcon from '@mui/icons-material/CloseRounded'

import DibujoPieza from './DibujoPieza'
import {
  ALTO_SUPERIOR,
  ALTO_TOTAL,
  ANCHO,
  CARAS,
  NOMBRE_CARA,
  PIEZAS,
  SEPARACION,
  anchoArcada,
  carasDePieza,
  esTemporal,
  nombrePieza,
  ordenarPiezas,
  posicionesArcada,
} from './geometria'
import type { Denticion } from './geometria'
import { agruparPorPieza, piezaAusente } from './registros'
import type { PiezaRegistrada, RegistroPieza } from './registros'

interface SelectorPiezasProps {
  piezas: PiezaRegistrada[]
  onChange: (piezas: PiezaRegistrada[]) => void
  registros?: RegistroPieza[]
  color?: string
  fondo?: string
}

function carasDe(p: PiezaRegistrada): string[] {
  return (p.superficies ?? '').split(',').filter(Boolean)
}

function unirCaras(caras: string[]): string | null {
  const ordenadas = CARAS.filter((c) => caras.includes(c))
  return ordenadas.length ? ordenadas.join(',') : null
}

function SelectorPiezas({ piezas, onChange, registros = [], color = '#2563eb', fondo = '#eef4ff' }: SelectorPiezasProps) {
  const [denticion, setDenticion] = useState<Denticion>(
    piezas.length > 0 && piezas.every((p) => esTemporal(p.pieza)) ? 'temporal' : 'permanente',
  )

  const porPieza = useMemo(() => agruparPorPieza(registros), [registros])
  const elegidas = new Map(piezas.map((p) => [p.pieza, p]))

  const ordenar = (lista: PiezaRegistrada[]) => [...lista].sort((a, b) => ordenarPiezas(a.pieza, b.pieza))

  const alternarPieza = (pieza: string) => {
    onChange(elegidas.has(pieza)
      ? piezas.filter((p) => p.pieza !== pieza)
      : ordenar([...piezas, { pieza, superficies: null }]))
  }

  const alternarCara = (pieza: string, cara: string) => {
    const actual = elegidas.get(pieza)
    if (!actual) {
      onChange(ordenar([...piezas, { pieza, superficies: cara }]))
      return
    }
    const caras = carasDe(actual)
    const nuevas = caras.includes(cara) ? caras.filter((c) => c !== cara) : [...caras, cara]
    onChange(piezas.map((p) => (p.pieza === pieza ? { ...p, superficies: unirCaras(nuevas) } : p)))
  }

  const teclado = (pieza: string) => (evento: KeyboardEvent) => {
    if (evento.key === 'Enter' || evento.key === ' ') {
      evento.preventDefault()
      alternarPieza(pieza)
    }
  }

  const cantidad = PIEZAS[denticion].superior.length
  const ancho = anchoArcada(cantidad)
  const lineaMedia = (cantidad / 2) * ANCHO + 6

  const arcada = (lista: string[], y: number) => posicionesArcada(lista).map(({ pieza, x }) => {
    const elegida = elegidas.get(pieza)
    const previos = porPieza.get(pieza) ?? []
    return (
      <g
        key={pieza}
        className="md-pieza"
        transform={`translate(${x} ${y})`}
        role="checkbox"
        aria-checked={Boolean(elegida)}
        aria-label={`Pieza ${pieza}, ${nombrePieza(pieza)}`}
        tabIndex={0}
        onClick={() => alternarPieza(pieza)}
        onKeyDown={teclado(pieza)}
      >
        <DibujoPieza
          pieza={pieza}
          registros={previos}
          ausente={piezaAusente(previos)}
          seleccionada={Boolean(elegida)}
          colorSeleccion={color}
          fondoSeleccion={fondo}
          carasMarcadas={elegida ? carasDe(elegida) : []}
          colorMarca={color}
          onCara={(cara) => alternarCara(pieza, cara)}
          tenue
        />
      </g>
    )
  })

  const otras = piezas.filter((p) => esTemporal(p.pieza) !== (denticion === 'temporal')).length

  return (
    <Box>
      <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5, mb: 1.5, flexWrap: 'wrap' }}>
        <ToggleButtonGroup size="small" exclusive value={denticion} onChange={(_, v: Denticion | null) => v && setDenticion(v)}>
          <ToggleButton value="permanente">Permanente</ToggleButton>
          <ToggleButton value="temporal">Temporal</ToggleButton>
        </ToggleButtonGroup>
        {otras > 0 && (
          <Typography variant="caption" color="text.secondary">
            {otras} pieza{otras > 1 ? 's' : ''} elegida{otras > 1 ? 's' : ''} en la otra dentición
          </Typography>
        )}
      </Stack>

      <Box
        sx={{
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: '14px',
          background: 'linear-gradient(180deg, #fbfcfe, #f7f9fd)',
          px: { xs: 1, sm: 2 },
          py: 1,
          overflowX: 'auto',
          '& .md-pieza': { cursor: 'pointer', outline: 'none' },
          '& .md-hover': { opacity: 0, transition: 'opacity .15s ease' },
          '& .md-pieza:hover .md-hover, & .md-pieza:focus-visible .md-hover': { opacity: 1 },
          '& .md-cara': { cursor: 'pointer', transition: 'fill .12s ease' },
          '& .md-cara:hover': { fill: fondo },
        }}
      >
        <svg
          viewBox={`-4 -4 ${ancho + 8} ${ALTO_TOTAL + 8}`}
          style={{ display: 'block', margin: '0 auto', width: `${(ancho / anchoArcada(16)) * 100}%`, minWidth: denticion === 'permanente' ? 600 : 380 }}
          aria-label="Selección de piezas dentales"
        >
          <path d={`M${lineaMedia} 0V${ALTO_TOTAL}`} stroke="#c7d4e8" strokeDasharray="4 4" />
          <path d={`M0 ${ALTO_SUPERIOR + SEPARACION / 2}H${ancho}`} stroke="#dbe3ef" />
          <g>{arcada(PIEZAS[denticion].superior, 0)}</g>
          <g>{arcada(PIEZAS[denticion].inferior, ALTO_SUPERIOR + SEPARACION)}</g>
        </svg>
      </Box>

      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
        Toca el número o la silueta para elegir la pieza, y las caras del cuadro para marcar las superficies tratadas.
        {registros.length > 0 ? ' Los tratamientos anteriores del paciente se ven atenuados como referencia.' : ''}
      </Typography>

      {piezas.length > 0 && (
        <Stack spacing={1} sx={{ mt: 2 }}>
          <Typography variant="body2" sx={{ fontWeight: 700 }}>Piezas elegidas</Typography>
          {piezas.map((p) => {
            const caras = carasDe(p)
            return (
              <Stack key={p.pieza} direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 0.5 }}>
                <Chip label={`Pieza ${p.pieza}`} size="small" sx={{ minWidth: 82, fontWeight: 800, bgcolor: fondo, color }} />
                {carasDePieza(p.pieza).map((cara) => {
                  const activa = caras.includes(cara)
                  return (
                    <Tooltip key={cara} title={NOMBRE_CARA[cara]}>
                      <Chip
                        label={cara}
                        size="small"
                        variant={activa ? 'filled' : 'outlined'}
                        onClick={() => alternarCara(p.pieza, cara)}
                        sx={activa ? { bgcolor: color, color: '#fff', '&:hover': { bgcolor: color } } : undefined}
                      />
                    </Tooltip>
                  )
                })}
                <Typography variant="caption" color="text.secondary" sx={{ flexGrow: 1 }}>
                  {nombrePieza(p.pieza)}
                </Typography>
                <IconButton size="small" onClick={() => alternarPieza(p.pieza)} aria-label={`Quitar pieza ${p.pieza}`}>
                  <CloseRoundedIcon fontSize="small" />
                </IconButton>
              </Stack>
            )
          })}
        </Stack>
      )}
    </Box>
  )
}

export default SelectorPiezas
