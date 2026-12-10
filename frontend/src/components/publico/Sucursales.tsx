import { useEffect, useState } from 'react'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Chip from '@mui/material/Chip'
import Grid from '@mui/material/Grid'
import Skeleton from '@mui/material/Skeleton'
import Snackbar from '@mui/material/Snackbar'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded'
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined'
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded'
import HealthAndSafetyOutlinedIcon from '@mui/icons-material/HealthAndSafetyOutlined'
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined'
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined'

import { IconoDiente } from '../marca/Logo'
import { COLORES, colorSucursal } from '../../tema/tema'
import { Reveal, Section, SectionTitle } from './bloques'
import {
  degradadoProfesional,
  descripcionEspecialidad,
  diasDeAtencion,
  estadoApertura,
  resumenHorario,
} from './clinica'
import type { ClinicaPublica, SucursalPublica } from './clinica'

interface Posicion {
  x: number
  y: number
  etiquetaIzquierda: boolean
}

const POSICIONES: Posicion[] = [
  { x: 200, y: 205, etiquetaIzquierda: false },
  { x: 565, y: 385, etiquetaIzquierda: true },
]

const MANZANAS = (() => {
  const lista: { x: number; y: number; w: number }[] = []
  for (let fila = -2; fila < 9; fila++) {
    for (let col = -2; col < 13; col++) {
      lista.push({ x: col * 92 + (fila % 2 ? 18 : 0), y: fila * 82, w: 74 + (Math.abs(col * 7 + fila * 3) % 3) * 4 })
    }
  }
  return lista
})()

const ARBOLES = [[640, 80], [700, 70], [730, 120], [670, 140], [620, 120], [690, 108]]

const RUTA_DIENTE = 'M12 5.3C10.4 4 8.3 3.4 6.4 4 4.4 4.7 3.5 6.8 3.7 9.3c.2 2 .9 3.6 1.6 5.4.7 1.8 1 3.7 1.6 5.5.3.8 1.4.9 1.8.1.7-1.5.9-3.2 1.7-4.6.4-.7 1.4-.7 1.8 0 .8 1.4 1 3.1 1.7 4.6.4.8 1.5.7 1.8-.1.6-1.8.9-3.7 1.6-5.5.7-1.8 1.4-3.4 1.6-5.4.2-2.5-.7-4.6-2.7-5.3-1.9-.6-4 0-5.6 1.3z'

function MapaReferencial({ sucursales, activa, onElegir }: {
  sucursales: SucursalPublica[]
  activa: number | null
  onElegir: (id: number) => void
}) {
  const [ahora, setAhora] = useState(() => new Date())

  useEffect(() => {
    const intervalo = setInterval(() => setAhora(new Date()), 60000)
    return () => clearInterval(intervalo)
  }, [])

  const pines = sucursales.slice(0, POSICIONES.length).map((s, i) => ({ sucursal: s, ...POSICIONES[i] }))

  return (
    <Box
      sx={{
        position: 'relative',
        height: '100%',
        minHeight: { xs: 380, md: 560 },
        borderRadius: 6,
        overflow: 'hidden',
        border: '1px solid #dbe6f5',
        bgcolor: '#e9f0fa',
      }}
    >
      <svg
        viewBox="0 0 860 620"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label="Mapa referencial de las sucursales en Puente Alto"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      >
        <defs>
          <filter id="md-sombra-mapa" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#0a1628" floodOpacity=".25" />
          </filter>
          <filter id="md-sombra-etiqueta" x="-20%" y="-40%" width="140%" height="200%">
            <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#0f1b33" floodOpacity=".22" />
          </filter>
        </defs>

        <g transform="rotate(-8 430 310)">
          {MANZANAS.map((m) => (
            <rect key={`${m.x}-${m.y}`} x={m.x} y={m.y} width={m.w} height={64} rx={10} fill="#f8fbff" stroke="#dde7f4" />
          ))}
        </g>

        <path d="M600 40c60-10 140 10 170 60s-20 90-80 96-130-20-140-70 0-76 50-86z" fill="#d7f0e0" stroke="#bfe5cc" />
        {ARBOLES.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={9} fill="#a7dcb9" />)}
        <path d="M-20 520C160 470 300 560 470 520s300-60 420 10" fill="none" stroke="#cfe3f8" strokeWidth={34} />
        <path d="M-20 520C160 470 300 560 470 520s300-60 420 10" fill="none" stroke="#e3effb" strokeWidth={2} strokeDasharray="10 12" />

        <path d="M60 -20L270 650" stroke="#fff" strokeWidth={22} strokeLinecap="round" />
        <path d="M60 -20L270 650" stroke="#f3d68a" strokeWidth={3} strokeDasharray="14 12" opacity={0.8} />
        <path d="M-20 300C200 260 420 290 900 220" stroke="#fff" strokeWidth={20} fill="none" />
        <path d="M440 -20C470 200 520 420 600 650" stroke="#fff" strokeWidth={16} fill="none" />

        {pines.length > 1 && (
          <path
            d={`M${pines[0].x} ${pines[0].y}C320 210 420 300 ${pines[1].x} ${pines[1].y}`}
            fill="none"
            stroke={COLORES.blue}
            strokeWidth={3}
            strokeDasharray="2 10"
            strokeLinecap="round"
            opacity={0.7}
          />
        )}

        {pines.map(({ sucursal, x, y, etiquetaIzquierda }) => {
          const color = colorSucursal(sucursal.idSucursal)
          const estado = estadoApertura(sucursal.horario, ahora)
          const elegida = activa === sucursal.idSucursal
          const ancho = 236
          const xEtiqueta = etiquetaIzquierda ? x - 34 - ancho : x + 34
          return (
            <g
              key={sucursal.idSucursal}
              onClick={() => onElegir(sucursal.idSucursal)}
              style={{ cursor: 'pointer' }}
              role="button"
              aria-label={`${sucursal.nombre}: ${estado.texto}`}
            >
              <g transform={`translate(${x} ${y})`} filter="url(#md-sombra-mapa)">
                <circle r={elegida ? 40 : 34} fill={color.main} opacity={0.12} style={{ transition: 'r .3s ease' }} />
                <circle r={22} fill={color.main} opacity={0.18} />
                <path
                  d="M0 18C-10 8-22-2-22-16a22 22 0 0 1 44 0C22-2 10 8 0 18Z"
                  fill={color.main}
                  stroke="#fff"
                  strokeWidth={3}
                  transform="translate(0 -18)"
                />
                <g transform="translate(-10 -46) scale(.85)" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                  <path d={RUTA_DIENTE} />
                </g>
              </g>
              <g transform={`translate(${xEtiqueta} ${y - 34})`} filter="url(#md-sombra-etiqueta)">
                <rect width={ancho} height={58} rx={14} fill="#fff" stroke={elegida ? color.main : '#fff'} strokeWidth={1.5} />
                <text x={14} y={24} fontSize={15} fontWeight={800} fill={COLORES.ink}>{sucursal.nombre}</text>
                <circle cx={18} cy={40} r={4} fill={estado.abierto ? '#059669' : '#94a3b8'} />
                <text x={28} y={44} fontSize={12.5} fontWeight={700} fill={estado.abierto ? '#047857' : '#64748b'}>
                  {estado.texto}
                  {estado.detalle && <tspan fontWeight={500} fill="#64748b">{` · ${estado.detalle}`}</tspan>}
                </text>
              </g>
            </g>
          )
        })}
      </svg>

      <Box
        sx={{
          position: 'absolute',
          left: 16,
          top: 16,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 1,
          px: 1.5,
          py: 0.9,
          borderRadius: 999,
          bgcolor: 'rgba(255,255,255,.92)',
          fontSize: '0.78rem',
          fontWeight: 700,
          color: '#475569',
          boxShadow: '0 8px 20px -14px rgba(15,27,51,.5)',
        }}
      >
        <PlaceOutlinedIcon sx={{ fontSize: 17, color: 'primary.main' }} />
        Mapa referencial · Puente Alto
      </Box>

      <Box
        sx={{
          position: 'absolute',
          right: 16,
          bottom: 16,
          left: { xs: 16, sm: 'auto' },
          display: 'flex',
          alignItems: 'center',
          gap: 1.25,
          px: 2,
          py: 1.5,
          borderRadius: 4,
          bgcolor: 'rgba(10,22,40,.88)',
          color: '#fff',
          fontSize: '0.82rem',
          lineHeight: 1.45,
          maxWidth: { sm: 320 },
        }}
      >
        <HealthAndSafetyOutlinedIcon sx={{ color: '#67e8f9', flexShrink: 0 }} />
        Si te atiendes en otra sede, tu ficha clínica ya estará ahí. No necesitas trasladar documentos.
      </Box>
    </Box>
  )
}

export function SeccionSucursales({ clinica, cargando, onReservar }: {
  clinica: ClinicaPublica | null
  cargando: boolean
  onReservar: (parametros: string) => void
}) {
  const [activa, setActiva] = useState<number | null>(null)
  const [copiada, setCopiada] = useState('')
  const [ahora, setAhora] = useState(() => new Date())

  useEffect(() => {
    const intervalo = setInterval(() => setAhora(new Date()), 60000)
    return () => clearInterval(intervalo)
  }, [])

  const sucursales = clinica?.sucursales ?? []
  const elegida = activa ?? sucursales[0]?.idSucursal ?? null

  const copiar = async (s: SucursalPublica) => {
    try {
      await navigator.clipboard.writeText(`${s.nombre}, ${s.direccion}`)
      setCopiada(`Dirección de ${s.nombre} copiada.`)
    } catch {
      setCopiada(s.direccion)
    }
  }

  const equipoDe = (idSucursal: number) => (clinica?.equipo ?? [])
    .map((p, i) => ({ p, i, atencion: p.atencion.find((a) => a.idSucursal === idSucursal) }))
    .filter((x) => x.atencion && x.atencion.dias.length > 0)

  return (
    <Section id="sucursales">
      <SectionTitle
        overline="Dónde atendemos"
        title="Dos sucursales,"
        destacado="una sola ficha clínica"
        subtitle="Atiéndete en la sede que te acomode. Tu historial, tus presupuestos y tus pagos están disponibles en ambas."
      />
      <Grid container spacing={3.5} sx={{ alignItems: 'stretch' }}>
        <Grid size={{ xs: 12, md: 6, lg: 5 }}>
          {cargando && <Stack spacing={2}>{[0, 1].map((i) => <Skeleton key={i} variant="rounded" height={250} sx={{ borderRadius: 5 }} />)}</Stack>}
          {!cargando && sucursales.length === 0 && (
            <Alert severity="info">No fue posible cargar la información de las sucursales. Intenta nuevamente en unos minutos.</Alert>
          )}
          <Stack spacing={2.25}>
            {sucursales.map((s, i) => {
              const color = colorSucursal(s.idSucursal)
              const estado = estadoApertura(s.horario, ahora)
              const esElegida = elegida === s.idSucursal
              return (
                <Reveal key={s.idSucursal} delay={i * 100}>
                  <Card
                    onMouseEnter={() => setActiva(s.idSucursal)}
                    sx={{
                      p: { xs: 2.5, sm: 3 },
                      borderRadius: 5,
                      borderColor: esElegida ? `${color.main}55` : 'divider',
                      boxShadow: esElegida ? `0 24px 48px -32px ${color.main}aa` : 'none',
                      transition: 'border-color .3s, box-shadow .3s',
                    }}
                  >
                    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                      <Box sx={{ width: 46, height: 46, flexShrink: 0, borderRadius: 3.5, display: 'grid', placeItems: 'center', background: `linear-gradient(135deg, ${color.main}, ${color.texto})` }}>
                        <IconoDiente tamano={24} />
                      </Box>
                      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                        <Typography sx={{ fontWeight: 800, fontSize: '1.15rem', lineHeight: 1.25 }}>{s.nombre}</Typography>
                        <Typography variant="body2" color="text.secondary">{s.direccion}</Typography>
                      </Box>
                    </Stack>

                    <Stack spacing={1} sx={{ my: 2, color: '#334155' }}>
                      <Box>
                        <Chip
                          size="small"
                          label={`${estado.texto}${estado.detalle ? ` · ${estado.detalle}` : ''}`}
                          icon={<Box component="span" sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: estado.abierto ? '#059669' : '#94a3b8', ml: '10px !important' }} />}
                          sx={{ bgcolor: estado.abierto ? '#ecfdf5' : '#f1f5f9', color: estado.abierto ? '#047857' : '#475569' }}
                        />
                      </Box>
                      <Stack direction="row" spacing={1.25} sx={{ alignItems: 'flex-start' }}>
                        <AccessTimeRoundedIcon sx={{ fontSize: 19, color: '#7a8aa3', mt: 0.2 }} />
                        <Typography variant="body2">
                          {s.horario.length ? resumenHorario(s.horario).join(' · ') : 'Horario por confirmar'}
                        </Typography>
                      </Stack>
                      {s.telefono && (
                        <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
                          <PhoneOutlinedIcon sx={{ fontSize: 19, color: '#7a8aa3' }} />
                          <Typography
                            variant="body2"
                            component="a"
                            href={`tel:${s.telefono.replace(/\s/g, '')}`}
                            sx={{ color: 'inherit', textDecoration: 'none', '&:hover': { color: 'primary.main' } }}
                          >
                            {s.telefono}
                          </Typography>
                        </Stack>
                      )}
                    </Stack>

                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2.25 }}>
                      {equipoDe(s.idSucursal).map(({ p, i: indice, atencion }) => (
                        <Box
                          key={p.idUsuario}
                          sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, pl: 0.5, pr: 1.25, py: 0.5, borderRadius: 999, bgcolor: '#f4f7fc', border: '1px solid', borderColor: 'divider', fontSize: '0.8rem', fontWeight: 700 }}
                        >
                          <Box component="span" sx={{ width: 26, height: 26, borderRadius: '50%', display: 'grid', placeItems: 'center', color: '#fff', fontSize: '0.66rem', fontWeight: 800, background: degradadoProfesional(indice) }}>
                            {`${p.nombres.charAt(0)}${p.apellidos.charAt(0)}`}
                          </Box>
                          {p.nombres.split(' ')[0]} {p.apellidos.split(' ')[0]}
                          <Box component="span" sx={{ color: 'text.secondary', fontWeight: 600 }}>{atencion ? diasDeAtencion(atencion.dias) : ''}</Box>
                        </Box>
                      ))}
                    </Box>

                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25}>
                      <Button
                        variant="contained"
                        startIcon={<CalendarMonthOutlinedIcon />}
                        onClick={() => onReservar(`sucursal=${s.idSucursal}`)}
                        sx={{ background: `linear-gradient(135deg, ${color.main}, ${color.texto})` }}
                      >
                        Reservar en {s.nombre.replace(/^Más Dent\s*/i, '') || s.nombre}
                      </Button>
                      <Button variant="outlined" startIcon={<ContentCopyRoundedIcon />} onClick={() => void copiar(s)}>
                        Copiar dirección
                      </Button>
                    </Stack>
                  </Card>
                </Reveal>
              )
            })}
          </Stack>
        </Grid>
        <Grid size={{ xs: 12, md: 6, lg: 7 }}>
          <Reveal delay={150} sx={{ height: '100%' }}>
            {sucursales.length > 0
              ? <MapaReferencial sucursales={sucursales} activa={elegida} onElegir={setActiva} />
              : <Skeleton variant="rounded" sx={{ height: { xs: 380, md: 560 }, borderRadius: 6 }} />}
          </Reveal>
        </Grid>
      </Grid>

      <Snackbar open={Boolean(copiada)} autoHideDuration={3000} onClose={() => setCopiada('')} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity="success" variant="filled" onClose={() => setCopiada('')}>{copiada}</Alert>
      </Snackbar>
    </Section>
  )
}

export function SeccionEquipo({ clinica, cargando, onReservar }: {
  clinica: ClinicaPublica | null
  cargando: boolean
  onReservar: (parametros: string) => void
}) {
  const equipo = clinica?.equipo ?? []

  return (
    <Section id="equipo" tone={COLORES.surface}>
      <SectionTitle
        overline="Nuestro equipo"
        title="Especialistas para"
        destacado="cada etapa"
        subtitle="Elige a tu profesional según el tratamiento que necesitas. Cada uno atiende en días distintos según la sucursal."
      />
      <Grid container spacing={2.5}>
        {cargando && [0, 1, 2, 3].map((i) => (
          <Grid key={i} size={{ xs: 12, sm: 6, lg: 3 }}>
            <Skeleton variant="rounded" height={340} sx={{ borderRadius: 5 }} />
          </Grid>
        ))}
        {equipo.map((p, i) => (
          <Grid key={p.idUsuario} size={{ xs: 12, sm: 6, lg: 3 }}>
            <Reveal delay={i * 90} sx={{ height: '100%' }}>
              <Card
                sx={{
                  p: 2.75,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  borderRadius: 5,
                  transition: 'transform .35s, box-shadow .35s',
                  '&:hover': { transform: 'translateY(-6px)', boxShadow: '0 30px 60px -36px rgba(37,99,235,.45)' },
                }}
              >
                <Box sx={{ width: 58, height: 58, borderRadius: 4.5, display: 'grid', placeItems: 'center', color: '#fff', fontWeight: 800, fontSize: '1.15rem', background: degradadoProfesional(i) }}>
                  {`${p.nombres.charAt(0)}${p.apellidos.charAt(0)}`}
                </Box>
                <Typography sx={{ mt: 2, fontWeight: 800, fontSize: '1.08rem', lineHeight: 1.3 }}>{p.nombres} {p.apellidos}</Typography>
                <Typography sx={{ fontSize: '0.84rem', fontWeight: 800, color: 'primary.dark' }}>{p.especialidad}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1.25, mb: 1.75, lineHeight: 1.6, flexGrow: 1 }}>
                  {descripcionEspecialidad(p.especialidad)}
                </Typography>
                <Stack spacing={0.75}>
                  {p.atencion.map((a) => {
                    const color = colorSucursal(a.idSucursal)
                    return (
                      <Stack key={a.idSucursal} direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', px: 1.25, py: 0.9, borderRadius: 2.5, bgcolor: '#f6f8fc', fontSize: '0.8rem', fontWeight: 700, color: '#334155' }}>
                        <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
                          <Box component="span" sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: color.main }} />
                          {a.sucursal.replace(/^Más Dent\s*/i, '') || a.sucursal}
                        </Box>
                        <Box component="span" sx={{ color: 'text.secondary', fontWeight: 600 }}>{diasDeAtencion(a.dias)}</Box>
                      </Stack>
                    )
                  })}
                  {p.atencion.length === 0 && (
                    <Typography variant="caption" color="text.secondary">Horario por confirmar</Typography>
                  )}
                </Stack>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => onReservar(`odontologo=${p.idUsuario}`)}
                  disabled={p.atencion.length === 0}
                  sx={{ mt: 2 }}
                >
                  Reservar con {p.nombres.split(' ')[0]}
                </Button>
              </Card>
            </Reveal>
          </Grid>
        ))}
      </Grid>
    </Section>
  )
}
