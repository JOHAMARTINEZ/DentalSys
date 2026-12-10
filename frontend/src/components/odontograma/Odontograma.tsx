import { useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import ButtonBase from '@mui/material/ButtonBase'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'

import AddRoundedIcon from '@mui/icons-material/AddRounded'
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined'
import RequestQuoteOutlinedIcon from '@mui/icons-material/RequestQuoteOutlined'
import TouchAppOutlinedIcon from '@mui/icons-material/TouchAppOutlined'

import DibujoPieza from './DibujoPieza'
import {
  ALTO_SUPERIOR,
  ALTO_TOTAL,
  ANCHO,
  NOMBRE_CARA,
  PIEZAS,
  SEPARACION,
  anchoArcada,
  esTemporal,
  nombrePieza,
  ordenarPiezas,
  posicionesArcada,
} from './geometria'
import type { Denticion } from './geometria'
import {
  COLOR_ESTADO,
  NOMBRE_TIPO,
  agruparPorPieza,
  fechaCorta,
  piezaAusente,
} from './registros'
import type { EstadoRegistro, RegistroPieza, TipoRegistro } from './registros'
import { imprimirOdontograma } from '../../services/imprimir'

const pesos = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 })

type Filtro = 'todo' | EstadoRegistro

interface OdontogramaProps {
  registros: RegistroPieza[]
  denticionInicial?: Denticion
  pacienteNombre?: string
  pacienteRut?: string
  onRegistrar?: (pieza: string, planificados: RegistroPieza[]) => void
  onVerPresupuesto?: (idPresupuesto: number) => void
  textoVacio?: string
}

const ICONO_LEYENDA: { texto: string; svg: ReactNode }[] = [
  { texto: 'Realizado', svg: <rect x={3} y={3} width={14} height={14} rx={3} fill={COLOR_ESTADO.realizado} /> },
  { texto: 'Planificado en presupuesto', svg: <rect x={3} y={3} width={14} height={14} rx={3} fill={COLOR_ESTADO.planificado} /> },
  {
    texto: 'Restauración',
    svg: (
      <>
        <path d="M2 2h16v16H2z" fill="#fff" stroke="#b6c3d6" />
        <path d="M7 7h6v6H7z" fill="#64748b" />
      </>
    ),
  },
  {
    texto: 'Sellante',
    svg: <text x={10} y={15} textAnchor="middle" fontSize={14} fontWeight={800} fill="#64748b">S</text>,
  },
  { texto: 'Endodoncia', svg: <path d="M10 2v16" stroke="#64748b" strokeWidth={2.6} strokeLinecap="round" /> },
  { texto: 'Corona', svg: <circle cx={10} cy={10} r={7.5} fill="none" stroke="#64748b" strokeWidth={2} /> },
  { texto: 'Exodoncia', svg: <path d="M4 4l12 12M16 4L4 16" stroke="#64748b" strokeWidth={2.4} strokeLinecap="round" /> },
  {
    texto: 'Implante',
    svg: (
      <>
        <path d="M7 2.5h6l-.8 13H7.8z" fill="#e2e8f0" stroke="#64748b" strokeWidth={1.3} />
        <path d="M6.8 6h6.4M7 9.5h6M7.3 13h5.4" stroke="#64748b" strokeWidth={1.1} />
      </>
    ),
  },
  {
    texto: 'Espiga muñón',
    svg: (
      <>
        <path d="M10 2.5V13" stroke="#64748b" strokeWidth={2.6} strokeLinecap="round" />
        <path d="M6.5 12.5h7l-1 5h-5z" fill="#e2e8f0" stroke="#64748b" strokeWidth={1.2} />
      </>
    ),
  },
  { texto: 'Otro registro', svg: <circle cx={10} cy={10} r={4} fill="#64748b" /> },
]

const FEMENINOS: TipoRegistro[] = ['restauracion', 'endodoncia', 'corona', 'exodoncia', 'espiga']

function etiquetaResumen(r: RegistroPieza): string {
  const femenino = FEMENINOS.includes(r.tipo)
  const estado = r.estado === 'realizado' ? 'realizad' : 'planificad'
  return `${NOMBRE_TIPO[r.tipo]} ${estado}${femenino ? 'a' : 'o'}`
}

function resumenCaras(r: RegistroPieza): string {
  if (r.caras.length === 0 || (r.tipo !== 'restauracion' && r.tipo !== 'sellante')) return ''
  return r.caras.map((c) => NOMBRE_CARA[c] ?? c).join(', ')
}

function Odontograma({
  registros,
  denticionInicial,
  pacienteNombre,
  pacienteRut,
  onRegistrar,
  onVerPresupuesto,
  textoVacio = 'Aún no hay tratamientos registrados en piezas dentales.',
}: OdontogramaProps) {
  const svgRef = useRef<SVGSVGElement>(null)

  const porDenticion = useMemo(() => ({
    permanente: registros.filter((r) => !esTemporal(r.pieza)),
    temporal: registros.filter((r) => esTemporal(r.pieza)),
  }), [registros])

  const [denticion, setDenticion] = useState<Denticion>(
    denticionInicial ?? (porDenticion.permanente.length === 0 && porDenticion.temporal.length > 0 ? 'temporal' : 'permanente'),
  )
  const [filtro, setFiltro] = useState<Filtro>('todo')
  const [seleccionada, setSeleccionada] = useState<string | null>(null)

  const visibles = useMemo(
    () => registros.filter((r) => filtro === 'todo' || r.estado === filtro),
    [registros, filtro],
  )
  const porPieza = useMemo(() => agruparPorPieza(visibles), [visibles])
  const todosPorPieza = useMemo(() => agruparPorPieza(registros), [registros])

  const conteo = {
    todo: registros.length,
    realizado: registros.filter((r) => r.estado === 'realizado').length,
    planificado: registros.filter((r) => r.estado === 'planificado').length,
  }

  const superior = posicionesArcada(PIEZAS[denticion].superior)
  const inferior = posicionesArcada(PIEZAS[denticion].inferior)
  const cantidad = PIEZAS[denticion].superior.length
  const ancho = anchoArcada(cantidad)
  const anchoMaximo = anchoArcada(16)
  const lineaMedia = (cantidad / 2) * ANCHO + 6

  const piezasDenticion = [...PIEZAS[denticion].superior, ...PIEZAS[denticion].inferior]
  const ausentes = piezasDenticion.filter((p) => piezaAusente(todosPorPieza.get(p) ?? [])).length
  const conRegistros = piezasDenticion.filter((p) => (todosPorPieza.get(p) ?? []).length > 0).length

  const realizados = registros.filter((r) => r.estado === 'realizado')
  const planificados = registros.filter((r) => r.estado === 'planificado')
  const ultimoRealizado = realizados.reduce<string | null>((max, r) => (!max || r.fecha > max ? r.fecha : max), null)
  const montoPlan = planificados.reduce((suma, r) => suma + (r.monto ?? 0), 0)
  const presupuestosPlan = [...new Set(planificados.map((r) => r.idPresupuesto).filter((id): id is number => id !== null))]

  const registrosSeleccion = seleccionada ? todosPorPieza.get(seleccionada) ?? [] : []
  const planSeleccion = registrosSeleccion.filter((r) => r.estado === 'planificado')

  const elegir = (pieza: string) => setSeleccionada((actual) => (actual === pieza ? null : pieza))

  const teclado = (pieza: string) => (evento: KeyboardEvent) => {
    if (evento.key === 'Enter' || evento.key === ' ') {
      evento.preventDefault()
      elegir(pieza)
    }
  }

  const cambiarDenticion = (valor: Denticion | null) => {
    if (!valor) return
    setDenticion(valor)
    setSeleccionada(null)
  }

  const imprimir = () => {
    if (!svgRef.current) return
    const copia = svgRef.current.cloneNode(true) as SVGSVGElement
    copia.querySelectorAll('.md-hover, .md-seleccion').forEach((nodo) => nodo.remove())
    copia.removeAttribute('style')
    copia.setAttribute('width', '100%')
    imprimirOdontograma({
      pacienteNombre: pacienteNombre ?? '',
      pacienteRut: pacienteRut ?? '',
      denticion: denticion === 'permanente' ? 'Dentición permanente' : 'Dentición temporal',
      svg: copia.outerHTML,
      registros: [...registros].sort((a, b) => ordenarPiezas(a.pieza, b.pieza) || a.fecha.localeCompare(b.fecha)).map((r) => ({
        pieza: r.pieza,
        tratamiento: r.tratamiento,
        caras: resumenCaras(r),
        estado: r.estado === 'realizado' ? 'Realizado' : 'Planificado',
        fecha: fechaCorta(r.fecha),
        detalle: r.estado === 'realizado' ? `${r.profesional} · ${r.sucursal}` : `Presupuesto N° ${r.idPresupuesto} · ${r.profesional}`,
      })),
    })
  }

  const arcada = (lista: { pieza: string; x: number }[], y: number) => lista.map(({ pieza, x }) => {
    const propios = porPieza.get(pieza) ?? []
    const todos = todosPorPieza.get(pieza) ?? []
    const ausente = piezaAusente(propios)
    const activa = seleccionada === pieza
    return (
      <Tooltip
        key={pieza}
        placement="top"
        disableInteractive
        title={(
          <Box sx={{ py: 0.25 }}>
            <Typography sx={{ fontWeight: 800, fontSize: '0.8rem' }}>{pieza} · {nombrePieza(pieza)}</Typography>
            {todos.length === 0 && <Typography sx={{ fontSize: '0.76rem', opacity: 0.8 }}>Sin registros</Typography>}
            {todos.slice(0, 5).map((r) => (
              <Stack key={r.clave} direction="row" spacing={0.75} sx={{ alignItems: 'center', mt: 0.4 }}>
                <Box sx={{ width: 8, height: 8, borderRadius: '50%', flexShrink: 0, bgcolor: r.estado === 'realizado' ? '#60a5fa' : '#f87171' }} />
                <Typography sx={{ fontSize: '0.76rem' }}>
                  {r.tratamiento}{resumenCaras(r) ? ` (${r.caras.join(', ')})` : ''}
                </Typography>
              </Stack>
            ))}
            {todos.length > 5 && <Typography sx={{ fontSize: '0.72rem', opacity: 0.8, mt: 0.4 }}>y {todos.length - 5} más…</Typography>}
          </Box>
        )}
      >
        <g
          className="md-pieza"
          transform={`translate(${x} ${y})`}
          role="button"
          tabIndex={0}
          aria-label={`Pieza ${pieza}, ${nombrePieza(pieza)}${todos.length ? `, ${todos.length} registros` : ', sin registros'}`}
          aria-pressed={activa}
          onClick={() => elegir(pieza)}
          onKeyDown={teclado(pieza)}
        >
          <DibujoPieza pieza={pieza} registros={propios} ausente={ausente} seleccionada={activa} />
        </g>
      </Tooltip>
    )
  })

  const etiquetaLado = {
    position: 'absolute',
    top: '50%',
    fontSize: '0.66rem',
    fontWeight: 800,
    letterSpacing: '0.1em',
    color: '#a3b1c6',
    textTransform: 'uppercase',
    writingMode: 'vertical-rl',
  } as const

  return (
    <Box>
      <Stack direction="row" sx={{ alignItems: 'center', gap: 1, mb: 1.75, flexWrap: 'wrap' }}>
        <ToggleButtonGroup size="small" exclusive value={denticion} onChange={(_, v: Denticion | null) => cambiarDenticion(v)}>
          <ToggleButton value="permanente" sx={{ px: 1.75 }}>
            Permanente{porDenticion.permanente.length > 0 && denticion !== 'permanente' ? ` · ${porDenticion.permanente.length}` : ''}
          </ToggleButton>
          <ToggleButton value="temporal" sx={{ px: 1.75 }}>
            Temporal{porDenticion.temporal.length > 0 && denticion !== 'temporal' ? ` · ${porDenticion.temporal.length}` : ''}
          </ToggleButton>
        </ToggleButtonGroup>

        {([
          ['todo', 'Todo', null],
          ['realizado', 'Realizados', COLOR_ESTADO.realizado],
          ['planificado', 'Planificados', COLOR_ESTADO.planificado],
        ] as [Filtro, string, string | null][]).map(([valor, texto, color]) => (
          <Chip
            key={valor}
            clickable
            onClick={() => setFiltro(valor)}
            variant={filtro === valor ? 'filled' : 'outlined'}
            icon={color ? <Box component="span" sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: color, ml: '10px !important' }} /> : undefined}
            label={(
              <span>
                {texto} <b>{conteo[valor]}</b>
              </span>
            )}
            sx={{
              height: 32,
              bgcolor: filtro === valor ? 'var(--rol-tint)' : '#fff',
              color: filtro === valor ? 'var(--rol-dark)' : 'text.secondary',
              borderColor: filtro === valor ? 'transparent' : 'divider',
            }}
          />
        ))}

        <Box sx={{ flexGrow: 1 }} />
        <Button size="small" variant="outlined" startIcon={<PrintOutlinedIcon />} onClick={imprimir}>
          Imprimir
        </Button>
      </Stack>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) 320px' },
          gap: 2.5,
          alignItems: 'start',
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Box
            sx={{
              position: 'relative',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: '14px',
              background: 'linear-gradient(180deg, #fbfcfe, #f7f9fd)',
              px: { xs: 3, sm: 4 },
              pt: 1.75,
              pb: 1.5,
            }}
          >
            <Typography component="span" sx={{ ...etiquetaLado, left: 6, transform: 'translateY(-50%) rotate(180deg)' }}>
              Derecha
            </Typography>
            <Typography component="span" sx={{ ...etiquetaLado, right: 6, transform: 'translateY(-50%)' }}>
              Izquierda
            </Typography>
            <Typography sx={{ textAlign: 'center', fontSize: '0.66rem', fontWeight: 800, letterSpacing: '0.12em', color: '#a3b1c6', textTransform: 'uppercase' }}>
              Arcada superior
            </Typography>
            <Box
              sx={{
                overflowX: 'auto',
                mx: -1,
                px: 1,
                '& .md-pieza': { cursor: 'pointer', outline: 'none' },
                '& .md-hover': { opacity: 0, transition: 'opacity .15s ease' },
                '& .md-pieza:hover .md-hover, & .md-pieza:focus-visible .md-hover': { opacity: 1 },
                '& .md-seleccion': { animation: 'md-escala .2s ease-out', transformBox: 'fill-box', transformOrigin: 'center' },
              }}
            >
              <svg
                ref={svgRef}
                viewBox={`-4 -4 ${ancho + 8} ${ALTO_TOTAL + 8}`}
                role="group"
                aria-label={`Odontograma, dentición ${denticion}`}
                style={{
                  display: 'block',
                  margin: '6px auto',
                  width: `${(ancho / anchoMaximo) * 100}%`,
                  minWidth: denticion === 'permanente' ? 600 : 380,
                }}
              >
                <path d={`M${lineaMedia} 0V${ALTO_TOTAL}`} stroke="#c7d4e8" strokeDasharray="4 4" />
                <path d={`M0 ${ALTO_SUPERIOR + SEPARACION / 2}H${ancho}`} stroke="#dbe3ef" />
                <g>{arcada(superior, 0)}</g>
                <g>{arcada(inferior, ALTO_SUPERIOR + SEPARACION)}</g>
              </svg>
            </Box>
            <Typography sx={{ textAlign: 'center', fontSize: '0.66rem', fontWeight: 800, letterSpacing: '0.12em', color: '#a3b1c6', textTransform: 'uppercase' }}>
              Arcada inferior
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 2.25, rowGap: 1, mt: 1.5 }}>
            {ICONO_LEYENDA.map((item) => (
              <Stack key={item.texto} direction="row" spacing={0.9} sx={{ alignItems: 'center' }}>
                <svg width={18} height={18} viewBox="0 0 20 20" aria-hidden="true">{item.svg}</svg>
                <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary' }}>{item.texto}</Typography>
              </Stack>
            ))}
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 1.5, mt: 2 }}>
            <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px', p: 1.75, bgcolor: '#fff' }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>Piezas con registros</Typography>
              <Typography sx={{ fontSize: '1.35rem', fontWeight: 800, lineHeight: 1.3 }}>{conRegistros}</Typography>
              <Typography variant="caption" color="text.secondary">
                de {piezasDenticion.length - ausentes} piezas presentes{ausentes > 0 ? ` · ${ausentes} ausente${ausentes > 1 ? 's' : ''}` : ''}
              </Typography>
            </Box>
            <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px', p: 1.75, bgcolor: '#fff' }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>Tratamientos realizados</Typography>
              <Typography sx={{ fontSize: '1.35rem', fontWeight: 800, lineHeight: 1.3, color: COLOR_ESTADO.realizado }}>{realizados.length}</Typography>
              <Typography variant="caption" color="text.secondary">
                {ultimoRealizado ? `Último el ${fechaCorta(ultimoRealizado)}` : 'Sin registros en piezas'}
              </Typography>
            </Box>
            <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px', p: 1.75, bgcolor: '#fff' }}>
              <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary' }}>Plan pendiente</Typography>
              <Typography sx={{ fontSize: '1.35rem', fontWeight: 800, lineHeight: 1.3, color: planificados.length ? COLOR_ESTADO.planificado : 'text.primary' }}>
                {pesos.format(montoPlan)}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {planificados.length === 0
                  ? 'Sin tratamientos planificados'
                  : `${planificados.length} tratamiento${planificados.length > 1 ? 's' : ''} · ${presupuestosPlan.length === 1 ? `presupuesto N° ${presupuestosPlan[0]}` : `${presupuestosPlan.length} presupuestos`}`}
              </Typography>
            </Box>
          </Box>

          {registros.length === 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>{textoVacio}</Typography>
          )}
        </Box>

        <Box
          sx={{
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: '14px',
            bgcolor: '#fcfdff',
            p: 2.25,
            position: { lg: 'sticky' },
            top: { lg: 96 },
          }}
        >
          {!seleccionada && (
            <Box sx={{ textAlign: 'center', py: { xs: 2, lg: 5 }, color: 'text.secondary' }}>
              <TouchAppOutlinedIcon sx={{ fontSize: 40, color: '#c3cbe0' }} />
              <Typography sx={{ mt: 1, fontWeight: 700, color: 'text.primary' }}>Selecciona una pieza</Typography>
              <Typography variant="body2">Toca una pieza del odontograma para ver su historial y los tratamientos planificados.</Typography>
            </Box>
          )}

          {seleccionada && (
            <Box key={seleccionada} sx={{ animation: 'md-aparecer .25s ease-out' }}>
              <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: '14px',
                    display: 'grid',
                    placeItems: 'center',
                    fontWeight: 800,
                    fontSize: '1.15rem',
                    color: '#1d4ed8',
                    bgcolor: '#eef4ff',
                    border: '1.5px solid #2563eb',
                    flexShrink: 0,
                  }}
                >
                  {seleccionada}
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 800, lineHeight: 1.25 }}>{nombrePieza(seleccionada)}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {registrosSeleccion.length === 0
                      ? 'Sin registros en esta pieza'
                      : `${registrosSeleccion.length} registro${registrosSeleccion.length > 1 ? 's' : ''}`}
                    {piezaAusente(registrosSeleccion) ? ' · pieza ausente' : ''}
                  </Typography>
                </Box>
              </Stack>

              {registrosSeleccion.length > 0 && (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 1.5 }}>
                  {[...new Map(registrosSeleccion.map((r) => [`${r.tipo}-${r.estado}`, r])).values()].map((r) => (
                    <Chip
                      key={`${r.tipo}-${r.estado}`}
                      size="small"
                      label={etiquetaResumen(r)}
                      sx={{
                        bgcolor: r.estado === 'realizado' ? '#eef4ff' : '#fef2f2',
                        color: r.estado === 'realizado' ? '#1d4ed8' : '#b91c1c',
                      }}
                    />
                  ))}
                </Box>
              )}

              {registrosSeleccion.length > 0 && (
                <>
                  <Typography sx={{ mt: 2.25, mb: 1.25, fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#8a98ae' }}>
                    Historial de la pieza
                  </Typography>
                  <Box sx={{ position: 'relative', pl: 2.75, '&::before': { content: '""', position: 'absolute', left: 6, top: 8, bottom: 8, width: 2, bgcolor: '#e3e9f3' } }}>
                    {registrosSeleccion.map((r) => {
                      const color = COLOR_ESTADO[r.estado]
                      const caras = resumenCaras(r)
                      return (
                        <Box
                          key={r.clave}
                          sx={{
                            position: 'relative',
                            p: 1.4,
                            mb: 1.25,
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: '12px',
                            bgcolor: '#fff',
                            '&::before': {
                              content: '""',
                              position: 'absolute',
                              left: -21,
                              top: 15,
                              width: 12,
                              height: 12,
                              borderRadius: '50%',
                              bgcolor: color,
                              border: '2.5px solid #fff',
                              boxShadow: '0 0 0 1px #d6deeb',
                            },
                          }}
                        >
                          <Typography sx={{ fontSize: '0.68rem', fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase', color }}>
                            {r.estado === 'realizado' ? 'Realizado' : r.estadoPresupuesto === 'ACEPTADO' ? 'Planificado · aceptado' : 'Planificado · por aceptar'}
                          </Typography>
                          <Typography sx={{ fontWeight: 700, fontSize: '0.9rem', mt: 0.25 }}>{r.tratamiento}</Typography>
                          {caras && <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary' }}>Caras: {caras}</Typography>}
                          <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary' }}>
                            {r.estado === 'realizado'
                              ? `${fechaCorta(r.fecha)} · ${r.profesional}`
                              : `Presupuesto N° ${r.idPresupuesto} · ${fechaCorta(r.fecha)}`}
                          </Typography>
                          <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary' }}>
                            {r.estado === 'realizado' ? (
                              r.sucursal
                            ) : (
                              <>
                                {r.monto !== null && <Box component="span" sx={{ fontWeight: 800, color: 'text.primary' }}>{pesos.format(r.monto)}</Box>}
                                {r.monto !== null ? ' · ' : ''}{r.profesional}
                              </>
                            )}
                          </Typography>
                          {r.observacion && (
                            <Typography variant="caption" sx={{ display: 'block', mt: 0.5, fontStyle: 'italic' }}>{r.observacion}</Typography>
                          )}
                        </Box>
                      )
                    })}
                  </Box>
                </>
              )}

              {(onVerPresupuesto || onRegistrar) && (
                <Stack spacing={1} sx={{ mt: 1.5 }}>
                  {onVerPresupuesto && planSeleccion.length > 0 && planSeleccion[0].idPresupuesto !== null && (
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<RequestQuoteOutlinedIcon />}
                      onClick={() => onVerPresupuesto(planSeleccion[0].idPresupuesto as number)}
                    >
                      Ver presupuesto
                    </Button>
                  )}
                  {onRegistrar && (
                    <Button
                      size="small"
                      variant="contained"
                      startIcon={<AddRoundedIcon />}
                      onClick={() => onRegistrar(seleccionada, planSeleccion)}
                      sx={{ background: 'var(--rol-gradiente)' }}
                    >
                      Registrar en atención
                    </Button>
                  )}
                </Stack>
              )}

              <ButtonBase
                onClick={() => setSeleccionada(null)}
                sx={{ mt: 1.5, width: '100%', py: 0.75, borderRadius: 2, fontSize: '0.8rem', fontWeight: 600, color: 'text.secondary', '&:hover': { bgcolor: '#f1f5fb' } }}
              >
                Quitar selección
              </ButtonBase>
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  )
}

export default Odontograma
