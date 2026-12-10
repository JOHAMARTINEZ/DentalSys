import { useEffect, useMemo, useState } from 'react'

import Box from '@mui/material/Box'
import ButtonBase from '@mui/material/ButtonBase'
import Card from '@mui/material/Card'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'

import AddRoundedIcon from '@mui/icons-material/AddRounded'
import EventBusyOutlinedIcon from '@mui/icons-material/EventBusyOutlined'
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded'
import LanguageRoundedIcon from '@mui/icons-material/LanguageRounded'

import { colorSucursal } from '../../tema/tema'

export interface CitaGrilla {
  idCita: number
  fechaHora: string
  fechaHoraFin: string
  estado: string
  tipoAtencion: string | null
  pacienteNombre: string
  idOdontologo: number
  idSucursal: number
  creadaPor: string | null
  comentario: string | null
}

export interface OdontologoGrilla {
  idUsuario: number
  nombres: string
  apellidos: string
  especialidad: string
}

export interface HorarioGrilla {
  idOdontologo: number
  idSucursal: number
  diaSemana: number
  horaInicio: string
  horaFin: string
  activo: boolean
}

export interface BloqueoGrilla {
  idBloqueo: number
  idOdontologo: number
  idSucursal: number
  fechaHoraInicio: string
  fechaHoraFin: string
  motivo: string | null
}

export interface SucursalGrilla {
  idSucursal: number
  nombre: string
}

interface EstiloEstado {
  label: string
  color: string
  fondo: string
  borde: string
}

const ESTILOS: Record<string, EstiloEstado> = {
  RESERVADA: { label: 'Reservada', color: '#b45309', fondo: '#fef3c7', borde: '#fbe1a1' },
  CONFIRMADA: { label: 'Confirmada', color: '#1d4ed8', fondo: '#e3ecfe', borde: '#c9dafc' },
  COMPLETADA: { label: 'Completada', color: '#047857', fondo: '#dcf7ea', borde: '#b9ecd2' },
  NO_ASISTIO: { label: 'No asistió', color: '#b91c1c', fondo: '#fdecec', borde: '#f8cfcf' },
  CANCELADA: { label: 'Cancelada', color: '#64748b', fondo: '#f1f5f9', borde: '#e2e8f0' },
}

const FILA = 60
const PASO = 30
const ANCHO_HORAS = 64

function minutos(hhmm: string): number {
  const [h, m] = hhmm.slice(0, 5).split(':').map(Number)
  return h * 60 + m
}

function minutosDe(fechaHora: string): number {
  return minutos(fechaHora.slice(11, 16))
}

function texto(min: number): string {
  return `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`
}

function diaSemanaDe(iso: string): number {
  const [a, m, d] = iso.split('-').map(Number)
  const dia = new Date(a, m - 1, d).getDay()
  return dia === 0 ? 7 : dia
}

function iniciales(nombres: string, apellidos: string): string {
  return `${nombres.charAt(0)}${apellidos.charAt(0)}`.toUpperCase()
}

interface Tramo {
  inicio: number
  fin: number
}

interface Columna {
  clave: string
  idOdontologo: number
  idSucursal: number
  nombre: string
  especialidad: string
  iniciales: string
  tramos: Tramo[]
}

interface AgendaPorHorasProps<T extends CitaGrilla> {
  fecha: string
  hoy: string
  citas: T[]
  odontologos: OdontologoGrilla[]
  horarios: HorarioGrilla[]
  bloqueos: BloqueoGrilla[]
  sucursales: SucursalGrilla[]
  filtroOdontologo: number | ''
  filtroSucursal: number | ''
  puedeAgendar: boolean
  cargando: boolean
  onCita: (cita: T) => void
  onAgendar: (idOdontologo: number, idSucursal: number, hora: string) => void
}

function AgendaPorHoras<T extends CitaGrilla>({
  fecha,
  hoy,
  citas,
  odontologos,
  horarios,
  bloqueos,
  sucursales,
  filtroOdontologo,
  filtroSucursal,
  puedeAgendar,
  cargando,
  onCita,
  onAgendar,
}: AgendaPorHorasProps<T>) {
  const [ahora, setAhora] = useState(() => new Date())

  useEffect(() => {
    const intervalo = setInterval(() => setAhora(new Date()), 60000)
    return () => clearInterval(intervalo)
  }, [])

  const dia = diaSemanaDe(fecha)
  const esHoy = fecha === hoy
  const minutoActual = ahora.getHours() * 60 + ahora.getMinutes()

  const columnas = useMemo<Columna[]>(() => {
    const mapa = new Map<string, Columna>()
    const agregar = (idOdontologo: number, idSucursal: number) => {
      const clave = `${idOdontologo}-${idSucursal}`
      if (mapa.has(clave)) return mapa.get(clave) as Columna
      const o = odontologos.find((x) => x.idUsuario === idOdontologo)
      const columna: Columna = {
        clave,
        idOdontologo,
        idSucursal,
        nombre: o ? `${o.nombres} ${o.apellidos}` : 'Odontólogo',
        especialidad: o?.especialidad ?? '',
        iniciales: o ? iniciales(o.nombres, o.apellidos) : '?',
        tramos: [],
      }
      mapa.set(clave, columna)
      return columna
    }
    const coincide = (idOdontologo: number, idSucursal: number) =>
      (!filtroOdontologo || filtroOdontologo === idOdontologo) && (!filtroSucursal || filtroSucursal === idSucursal)

    horarios
      .filter((h) => h.activo && h.diaSemana === dia && coincide(h.idOdontologo, h.idSucursal))
      .forEach((h) => agregar(h.idOdontologo, h.idSucursal).tramos.push({ inicio: minutos(h.horaInicio), fin: minutos(h.horaFin) }))
    citas
      .filter((c) => coincide(c.idOdontologo, c.idSucursal))
      .forEach((c) => agregar(c.idOdontologo, c.idSucursal))

    return [...mapa.values()]
      .map((c) => ({ ...c, tramos: [...c.tramos].sort((a, b) => a.inicio - b.inicio) }))
      .sort((a, b) => a.idSucursal - b.idSucursal || a.nombre.localeCompare(b.nombre))
  }, [horarios, citas, odontologos, dia, filtroOdontologo, filtroSucursal])

  const rango = useMemo(() => {
    let inicio = Infinity
    let fin = -Infinity
    for (const c of columnas) {
      for (const t of c.tramos) {
        inicio = Math.min(inicio, t.inicio)
        fin = Math.max(fin, t.fin)
      }
    }
    for (const c of citas) {
      inicio = Math.min(inicio, minutosDe(c.fechaHora))
      fin = Math.max(fin, minutosDe(c.fechaHoraFin))
    }
    if (!Number.isFinite(inicio)) return { inicio: 9 * 60, fin: 18 * 60 }
    return { inicio: Math.floor(inicio / 60) * 60, fin: Math.ceil(fin / 60) * 60 }
  }, [columnas, citas])

  const alto = ((rango.fin - rango.inicio) / PASO) * FILA
  const y = (min: number) => ((min - rango.inicio) / PASO) * FILA
  const marcas = Array.from({ length: (rango.fin - rango.inicio) / PASO }, (_, i) => rango.inicio + i * PASO)

  const bloqueosDe = (columna: Columna) => bloqueos
    .filter((b) => b.idOdontologo === columna.idOdontologo && b.idSucursal === columna.idSucursal)
    .filter((b) => b.fechaHoraInicio.slice(0, 10) <= fecha && b.fechaHoraFin.slice(0, 10) >= fecha)
    .map((b) => ({
      ...b,
      inicio: b.fechaHoraInicio.slice(0, 10) < fecha ? rango.inicio : Math.max(rango.inicio, minutosDe(b.fechaHoraInicio)),
      fin: b.fechaHoraFin.slice(0, 10) > fecha ? rango.fin : Math.min(rango.fin, minutosDe(b.fechaHoraFin)),
    }))
    .filter((b) => b.fin > b.inicio)

  const citasDe = (columna: Columna) => citas.filter((c) => c.idOdontologo === columna.idOdontologo && c.idSucursal === columna.idSucursal)

  const fueraDeHorario = (columna: Columna): (Tramo & { etiqueta: string })[] => {
    if (columna.tramos.length === 0) return [{ inicio: rango.inicio, fin: rango.fin, etiqueta: 'Sin horario este día' }]
    const huecos: (Tramo & { etiqueta: string })[] = []
    let cursor = rango.inicio
    for (const [i, t] of columna.tramos.entries()) {
      if (t.inicio > cursor) {
        huecos.push({ inicio: cursor, fin: t.inicio, etiqueta: i === 0 ? `Atiende desde las ${texto(t.inicio)}` : 'Colación' })
      }
      cursor = Math.max(cursor, t.fin)
    }
    if (cursor < rango.fin) huecos.push({ inicio: cursor, fin: rango.fin, etiqueta: `Atiende hasta las ${texto(cursor)}` })
    return huecos
  }

  const libresDe = (columna: Columna, ocupados: Tramo[]): number[] => {
    if (!puedeAgendar || fecha < hoy) return []
    const libres: number[] = []
    for (const t of columna.tramos) {
      for (let m = Math.ceil(t.inicio / PASO) * PASO; m + PASO <= t.fin; m += PASO) {
        if (esHoy && m <= minutoActual) continue
        if (ocupados.some((o) => o.inicio < m + PASO && o.fin > m)) continue
        libres.push(m)
      }
    }
    return libres
  }

  if (cargando) {
    return (
      <Card sx={{ p: 2 }}>
        <Stack direction="row" spacing={1.5}>
          {[0, 1, 2].map((i) => <Skeleton key={i} variant="rounded" height={360} sx={{ flex: 1, borderRadius: 3 }} />)}
        </Stack>
      </Card>
    )
  }

  if (columnas.length === 0) {
    return (
      <Card sx={{ p: 6, textAlign: 'center', color: 'text.secondary' }}>
        <EventBusyOutlinedIcon sx={{ fontSize: 46, color: '#c3cbe0' }} />
        <Typography sx={{ mt: 1, fontWeight: 700, color: 'text.primary' }}>Nadie atiende este día</Typography>
        <Typography variant="body2">
          {filtroOdontologo || filtroSucursal
            ? 'No hay horarios ni citas con los filtros elegidos. Prueba con otra sucursal u otro odontólogo.'
            : 'No hay horarios de atención configurados para este día de la semana.'}
        </Typography>
      </Card>
    )
  }

  const plantilla = `${ANCHO_HORAS}px repeat(${columnas.length}, minmax(210px, 1fr))`
  const lineaAhora = esHoy && minutoActual >= rango.inicio && minutoActual <= rango.fin

  return (
    <Card sx={{ overflow: 'hidden' }}>
      <Box sx={{ overflowX: 'auto' }}>
        <Box sx={{ minWidth: ANCHO_HORAS + columnas.length * 210 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: plantilla, borderBottom: '1px solid', borderColor: 'divider', bgcolor: '#fbfcfe' }}>
            <Box />
            {columnas.map((columna) => {
              const color = colorSucursal(columna.idSucursal)
              const cantidad = citasDe(columna).filter((c) => c.estado !== 'CANCELADA').length
              const sucursal = sucursales.find((s) => s.idSucursal === columna.idSucursal)
              return (
                <Stack key={columna.clave} direction="row" spacing={1.25} sx={{ alignItems: 'center', px: 1.5, py: 1.25, borderLeft: '1px solid', borderColor: 'divider', minWidth: 0 }}>
                  <Box
                    sx={{
                      width: 38,
                      height: 38,
                      flexShrink: 0,
                      borderRadius: '12px',
                      display: 'grid',
                      placeItems: 'center',
                      color: '#fff',
                      fontWeight: 800,
                      fontSize: '0.82rem',
                      background: `linear-gradient(135deg, ${color.main}, ${color.main}aa)`,
                    }}
                  >
                    {columna.iniciales}
                  </Box>
                  <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                    <Typography sx={{ fontWeight: 700, fontSize: '0.88rem', lineHeight: 1.25 }} noWrap>{columna.nombre}</Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.3 }} noWrap>
                      {columna.especialidad}
                    </Typography>
                    <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, mt: 0.25, fontSize: '0.7rem', fontWeight: 700, color: color.texto }}>
                      <Box component="span" sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: color.main }} />
                      {sucursal?.nombre ?? 'Sucursal'}
                    </Box>
                  </Box>
                  <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
                    <Typography sx={{ fontWeight: 800, lineHeight: 1.1 }}>{cantidad}</Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.1 }}>
                      {cantidad === 1 ? 'cita' : 'citas'}
                    </Typography>
                  </Box>
                </Stack>
              )
            })}
          </Box>

          <Box sx={{ position: 'relative', display: 'grid', gridTemplateColumns: plantilla }}>
            <Box sx={{ position: 'relative', height: alto }}>
              {marcas.map((m) => (
                <Typography
                  key={m}
                  sx={{
                    position: 'absolute',
                    top: y(m),
                    right: 10,
                    transform: m === rango.inicio ? 'translateY(2px)' : 'translateY(-50%)',
                    fontSize: '0.72rem',
                    fontWeight: m % 60 === 0 ? 800 : 600,
                    color: m % 60 === 0 ? '#64748b' : '#a3b1c6',
                  }}
                >
                  {texto(m)}
                </Typography>
              ))}
            </Box>

            {columnas.map((columna) => {
              const propias = citasDe(columna)
              const bloqueosColumna = bloqueosDe(columna)
              const ocupados: Tramo[] = [
                ...propias.filter((c) => c.estado !== 'CANCELADA').map((c) => ({ inicio: minutosDe(c.fechaHora), fin: minutosDe(c.fechaHoraFin) })),
                ...bloqueosColumna,
              ]
              const libres = libresDe(columna, ocupados)
              return (
                <Box
                  key={columna.clave}
                  sx={{
                    position: 'relative',
                    height: alto,
                    borderLeft: '1px solid',
                    borderColor: 'divider',
                    backgroundImage: `repeating-linear-gradient(180deg, transparent 0, transparent ${FILA * 2 - 1}px, #e8edf5 ${FILA * 2 - 1}px, #e8edf5 ${FILA * 2}px), repeating-linear-gradient(180deg, transparent 0, transparent ${FILA - 1}px, #f3f6fa ${FILA - 1}px, #f3f6fa ${FILA}px)`,
                  }}
                >
                  {fueraDeHorario(columna).map((h) => (
                    <Box
                      key={`f-${h.inicio}`}
                      sx={{
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        top: y(h.inicio),
                        height: y(h.fin) - y(h.inicio),
                        background: 'repeating-linear-gradient(135deg, #f7f9fc 0, #f7f9fc 8px, #eff3f8 8px, #eff3f8 16px)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 0.75,
                        color: '#94a3b8',
                        fontSize: '0.74rem',
                        fontWeight: 700,
                        overflow: 'hidden',
                      }}
                    >
                      {y(h.fin) - y(h.inicio) >= 28 && (
                        <>
                          <AccessTimeRoundedIcon sx={{ fontSize: 16 }} />
                          {h.etiqueta}
                        </>
                      )}
                    </Box>
                  ))}

                  {bloqueosColumna.map((b) => (
                    <Tooltip key={`b-${b.idBloqueo}`} title={`Bloqueo ${texto(b.inicio)}–${texto(b.fin)}${b.motivo ? ` · ${b.motivo}` : ''}`}>
                      <Box
                        sx={{
                          position: 'absolute',
                          left: 0,
                          right: 0,
                          top: y(b.inicio),
                          height: y(b.fin) - y(b.inicio),
                          zIndex: 1,
                          background: 'repeating-linear-gradient(135deg, #eef1f6 0, #eef1f6 8px, #e2e7ef 8px, #e2e7ef 16px)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 0.75,
                          px: 1,
                          color: '#64748b',
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          textAlign: 'center',
                          overflow: 'hidden',
                        }}
                      >
                        <EventBusyOutlinedIcon sx={{ fontSize: 17 }} />
                        <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.motivo || 'Bloqueo de agenda'}</Box>
                      </Box>
                    </Tooltip>
                  ))}

                  {libres.map((m) => (
                    <ButtonBase
                      key={`l-${m}`}
                      onClick={() => onAgendar(columna.idOdontologo, columna.idSucursal, texto(m))}
                      aria-label={`Agendar a las ${texto(m)} con ${columna.nombre}`}
                      sx={{
                        position: 'absolute',
                        left: 8,
                        right: 8,
                        top: y(m) + 3,
                        height: FILA - 6,
                        zIndex: 1,
                        borderRadius: '12px',
                        border: '1.5px dashed transparent',
                        color: '#b6c2d3',
                        fontWeight: 800,
                        fontSize: '0.78rem',
                        gap: 0.5,
                        transition: 'all .15s ease',
                        '& .md-agendar': { display: 'none' },
                        '&:hover, &:focus-visible': {
                          borderColor: 'var(--rol-main)',
                          bgcolor: 'var(--rol-tint)',
                          color: 'var(--rol-dark)',
                          '& .md-agendar': { display: 'inline' },
                        },
                      }}
                    >
                      <AddRoundedIcon sx={{ fontSize: 17 }} />
                      <span className="md-agendar">Agendar</span>
                      {texto(m)}
                    </ButtonBase>
                  ))}

                  {propias.map((c) => {
                    const estilo = ESTILOS[c.estado] ?? ESTILOS.RESERVADA
                    const inicio = minutosDe(c.fechaHora)
                    const fin = Math.max(minutosDe(c.fechaHoraFin), inicio + 15)
                    const altoCita = y(fin) - y(inicio) - 6
                    const cancelada = c.estado === 'CANCELADA'
                    const online = !c.creadaPor
                    return (
                      <ButtonBase
                        key={c.idCita}
                        onClick={() => onCita(c)}
                        sx={{
                          position: 'absolute',
                          left: 8,
                          right: 8,
                          top: y(inicio) + 3,
                          height: altoCita,
                          zIndex: cancelada ? 1 : 2,
                          display: 'block',
                          textAlign: 'left',
                          borderRadius: '12px',
                          border: '1px solid',
                          borderColor: estilo.borde,
                          bgcolor: estilo.fondo,
                          opacity: cancelada ? 0.6 : 1,
                          pl: 1.6,
                          pr: 1.1,
                          py: altoCita < 44 ? 0.4 : 0.9,
                          overflow: 'hidden',
                          boxShadow: '0 6px 16px -12px rgba(15,27,51,.35)',
                          transition: 'transform .15s ease, box-shadow .15s ease',
                          '&::before': { content: '""', position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, bgcolor: estilo.color },
                          '&:hover, &:focus-visible': { transform: 'translateY(-1px)', boxShadow: '0 12px 22px -14px rgba(15,27,51,.5)', zIndex: 3 },
                        }}
                      >
                        <Stack direction="row" sx={{ justifyContent: 'space-between', gap: 1 }}>
                          <Typography sx={{ fontSize: '0.7rem', fontWeight: 800, color: estilo.color }}>
                            {texto(inicio)} – {texto(minutosDe(c.fechaHoraFin))}
                          </Typography>
                          <Typography sx={{ fontSize: '0.7rem', fontWeight: 800, color: estilo.color }} noWrap>
                            {estilo.label}
                          </Typography>
                        </Stack>
                        <Typography
                          sx={{
                            fontSize: '0.84rem',
                            fontWeight: 800,
                            color: c.estado === 'NO_ASISTIO' || cancelada ? '#64748b' : '#0b1220',
                            textDecoration: c.estado === 'NO_ASISTIO' || cancelada ? 'line-through' : 'none',
                            lineHeight: 1.3,
                          }}
                          noWrap
                        >
                          {c.pacienteNombre}
                        </Typography>
                        {altoCita >= 58 && (
                          <Typography sx={{ fontSize: '0.74rem', color: '#475569', lineHeight: 1.3 }} noWrap>
                            {c.tipoAtencion || 'Atención dental'}
                          </Typography>
                        )}
                        {altoCita >= 84 && online && (
                          <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.4, mt: 0.6, px: 0.8, py: 0.1, borderRadius: 999, bgcolor: 'rgba(255,255,255,.75)', fontSize: '0.66rem', fontWeight: 800, color: '#334155' }}>
                            <LanguageRoundedIcon sx={{ fontSize: 12 }} />
                            Reserva web
                          </Box>
                        )}
                      </ButtonBase>
                    )
                  })}
                </Box>
              )
            })}

            {lineaAhora && (
              <Box sx={{ position: 'absolute', left: ANCHO_HORAS - 4, right: 0, top: y(minutoActual), height: 0, borderTop: '2px solid #ef4444', zIndex: 4, pointerEvents: 'none' }}>
                <Box sx={{ position: 'absolute', left: -5, top: -6, width: 10, height: 10, borderRadius: '50%', bgcolor: '#ef4444' }} />
                <Box sx={{ position: 'absolute', left: -(ANCHO_HORAS - 6), top: -10, px: 0.75, borderRadius: 1.5, bgcolor: '#ef4444', color: '#fff', fontSize: '0.68rem', fontWeight: 800, lineHeight: '18px' }}>
                  {texto(minutoActual)}
                </Box>
              </Box>
            )}
          </Box>
        </Box>
      </Box>
    </Card>
  )
}

export default AgendaPorHoras
