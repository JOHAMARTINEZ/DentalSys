import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent, ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Chip from '@mui/material/Chip'
import Container from '@mui/material/Container'
import Grid from '@mui/material/Grid'
import MenuItem from '@mui/material/MenuItem'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { ThemeProvider } from '@mui/material/styles'

import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined'
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded'
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined'
import BoltRoundedIcon from '@mui/icons-material/BoltRounded'

import { API_URL } from '../services/api'
import Logo from '../components/marca/Logo'
import { COLORES, FONDO_OSCURO, GRADIENTE, temaPublico } from '../tema/tema'

type Odontologo = {
  idUsuario: number
  nombres: string
  apellidos: string
  especialidad?: string
  sucursales: number[]
}

type Sucursal = {
  idSucursal: number
  nombre: string
  direccion: string
}

type MotivoCita = {
  idMotivo: number
  nombre: string
  duracionMinutos?: number
}

type Disponibilidad = {
  horarioConfigurado: boolean
  duracionMinutos: number
  bloques: { hora: string; disponible: boolean }[]
}

type DiaDisponible = {
  fecha: string
  horasLibres: number
  primeraHora: string | null
}

type CitaCreada = {
  idCita: number
  fechaHora: string
  fechaHoraFin: string
  tipoAtencion: string | null
  odontologoNombre: string
  sucursalNombre: string
  sucursalDireccion: string
}

type FormularioCita = {
  idMotivo: string
  idOdontologo: string
  idSucursal: string
  fecha: string
  hora: string
  motivo: string
  rut: string
  nombres: string
  apellidos: string
  fechaNacimiento: string
  telefono: string
  correo: string
}

const FORMULARIO_VACIO: FormularioCita = {
  idMotivo: '',
  idOdontologo: '',
  idSucursal: '',
  fecha: '',
  hora: '',
  motivo: '',
  rut: '',
  nombres: '',
  apellidos: '',
  fechaNacimiento: '',
  telefono: '',
  correo: '',
}

function hoyISO() {
  const ahora = new Date()
  return new Date(ahora.getTime() - ahora.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10)
}

function diaCorto(iso: string) {
  const [a, m, d] = iso.split('-').map(Number)
  return new Date(a, m - 1, d).toLocaleDateString('es-CL', { weekday: 'short', day: 'numeric', month: 'short' })
}

async function leerMensajeError(respuesta: Response, porDefecto: string) {
  try {
    const datos = await respuesta.json()
    const mensaje = typeof datos?.message === 'string' ? datos.message.trim() : ''
    if (!mensaje) return porDefecto
    if (mensaje.startsWith('Validation failed')) return 'Revisa los datos ingresados.'
    return mensaje
  } catch {
    return porDefecto
  }
}

function textoIcs(valor: string) {
  return valor.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')
}

function fechaIcs(valor: string) {
  return valor.slice(0, 19).replace(/[-:]/g, '')
}

function descargarCalendario(cita: CitaCreada) {
  const ahora = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)
  const lineas = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Clinica Mas Dent//DentalSys//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:cita-${cita.idCita}@dentalsys.masdent.cl`,
    `DTSTAMP:${ahora}Z`,
    `DTSTART:${fechaIcs(cita.fechaHora)}`,
    `DTEND:${fechaIcs(cita.fechaHoraFin)}`,
    `SUMMARY:${textoIcs(`Hora dental · ${cita.tipoAtencion || 'Atención dental'}`)}`,
    `LOCATION:${textoIcs(`${cita.sucursalNombre}, ${cita.sucursalDireccion}`)}`,
    `DESCRIPTION:${textoIcs(`Atención con ${cita.odontologoNombre} en Clínica Más Dent. Te recomendamos llegar 10 minutos antes.`)}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT2H',
    'ACTION:DISPLAY',
    'DESCRIPTION:Recordatorio de tu hora dental',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
  const archivo = new Blob([lineas.join('\r\n')], { type: 'text/calendar;charset=utf-8' })
  const enlace = document.createElement('a')
  enlace.href = URL.createObjectURL(archivo)
  enlace.download = `hora-masdent-${fechaIcs(cita.fechaHora).slice(0, 13)}.ics`
  document.body.appendChild(enlace)
  enlace.click()
  enlace.remove()
  setTimeout(() => URL.revokeObjectURL(enlace.href), 1000)
}

function ReservarCita() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const token = localStorage.getItem('dentalsys_token')
  const rol = localStorage.getItem('dentalsys_rol')
  const conSesion = Boolean(token) && rol === 'PACIENTE'

  const [odontologos, setOdontologos] = useState<Odontologo[]>([])
  const [sucursales, setSucursales] = useState<Sucursal[]>([])
  const [motivos, setMotivos] = useState<MotivoCita[]>([])
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [reservada, setReservada] = useState<CitaCreada | null>(null)
  const [formulario, setFormulario] = useState<FormularioCita>(FORMULARIO_VACIO)
  const preseleccionAplicada = useRef(false)

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        setCargando(true)
        setError('')

        const [respuestaMotivos, respuestaOdontologos, respuestaSucursales] = await Promise.all([
          fetch(`${API_URL}/api/motivos-cita`),
          fetch(`${API_URL}/api/odontologos`),
          fetch(`${API_URL}/api/sucursales`),
        ])

        if (!respuestaMotivos.ok || !respuestaOdontologos.ok || !respuestaSucursales.ok) {
          throw new Error('Error al cargar los datos')
        }

        setMotivos(await respuestaMotivos.json())
        setOdontologos(await respuestaOdontologos.json())
        setSucursales(await respuestaSucursales.json())
      } catch {
        setError('No fue posible cargar los tipos de atención, odontólogos y sucursales. Revisa tu conexión e intenta nuevamente.')
      } finally {
        setCargando(false)
      }
    }

    void cargarDatos()
  }, [])

  useEffect(() => {
    if (preseleccionAplicada.current || odontologos.length === 0 || sucursales.length === 0) return
    preseleccionAplicada.current = true
    const idOdontologo = Number(searchParams.get('odontologo'))
    const idSucursal = Number(searchParams.get('sucursal'))
    const odontologo = odontologos.find((o) => o.idUsuario === idOdontologo)
    const sucursal = sucursales.find((s) => s.idSucursal === idSucursal)

    if (odontologo) {
      const sucursalElegida = sucursal && odontologo.sucursales.includes(sucursal.idSucursal)
        ? sucursal.idSucursal
        : odontologo.sucursales.find((id) => sucursales.some((s) => s.idSucursal === id))
      setFormulario((actual) => ({
        ...actual,
        idSucursal: sucursalElegida ? String(sucursalElegida) : actual.idSucursal,
        idOdontologo: sucursalElegida ? String(odontologo.idUsuario) : actual.idOdontologo,
      }))
    } else if (sucursal) {
      setFormulario((actual) => ({ ...actual, idSucursal: String(sucursal.idSucursal) }))
    }
  }, [odontologos, sucursales, searchParams])

  const manejarCambio = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target
    setFormulario((actual) => {
      const nuevo = { ...actual, [name]: value }
      if (name === 'idSucursal') {
        nuevo.idOdontologo = ''
        nuevo.hora = ''
      }
      if (name === 'idOdontologo' || name === 'fecha' || name === 'idMotivo') {
        nuevo.hora = ''
      }
      return nuevo
    })
  }

  const elegirDia = (fecha: string) => setFormulario((actual) => ({ ...actual, fecha, hora: '' }))

  const odontologosSucursal = odontologos.filter(
    (o) => !formulario.idSucursal || o.sucursales.includes(Number(formulario.idSucursal)),
  )

  const reservarCita = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    if (!formulario.idMotivo || !formulario.idOdontologo || !formulario.idSucursal || !formulario.fecha) {
      setError('Completa todos los campos obligatorios.')
      return
    }

    if (!formulario.hora) {
      setError('Elige una de las horas disponibles.')
      return
    }

    if (!conSesion && (!formulario.rut.trim() || !formulario.nombres.trim()
      || !formulario.apellidos.trim() || !formulario.fechaNacimiento)) {
      setError('Completa tus datos personales.')
      return
    }

    const datosCita = {
      idMotivo: Number(formulario.idMotivo),
      idOdontologo: Number(formulario.idOdontologo),
      idSucursal: Number(formulario.idSucursal),
      fechaHora: `${formulario.fecha}T${formulario.hora}:00`,
      motivo: formulario.motivo.trim(),
    }

    const url = conSesion ? `${API_URL}/api/citas/reservar` : `${API_URL}/api/citas/reserva-publica`

    const cuerpo = conSesion
      ? datosCita
      : {
          ...datosCita,
          rut: formulario.rut.trim(),
          nombres: formulario.nombres.trim(),
          apellidos: formulario.apellidos.trim(),
          fechaNacimiento: formulario.fechaNacimiento,
          telefono: formulario.telefono.trim() || null,
          correo: formulario.correo.trim() || null,
        }

    try {
      setGuardando(true)

      const respuesta = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(conSesion ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(cuerpo),
      })

      if (conSesion && respuesta.status === 401) {
        localStorage.removeItem('dentalsys_token')
        navigate('/login?sesion=expirada', { replace: true })
        return
      }

      if (!respuesta.ok) {
        setError(await leerMensajeError(respuesta, 'No fue posible reservar la cita.'))
        return
      }

      setReservada((await respuesta.json()) as CitaCreada)
      setFormulario(FORMULARIO_VACIO)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch {
      setError('No fue posible conectar con el servidor. Intenta nuevamente en unos minutos.')
    } finally {
      setGuardando(false)
    }
  }

  const bloqueado = cargando || guardando

  return (
    <ThemeProvider theme={temaPublico}>
      <Box sx={{ minHeight: '100vh', bgcolor: COLORES.surface, color: 'text.primary' }}>
        <Box sx={{ position: 'relative', overflow: 'hidden', color: '#fff', pt: 3, pb: { xs: 14, md: 16 }, background: FONDO_OSCURO }}>
          <Box aria-hidden sx={{ position: 'absolute', top: -160, right: -120, width: 480, height: 480, borderRadius: '50%', background: 'radial-gradient(circle, rgba(37,99,235,.5), transparent 65%)', filter: 'blur(20px)' }} />
          <Box aria-hidden sx={{ position: 'absolute', bottom: -200, left: -140, width: 420, height: 420, borderRadius: '50%', background: 'radial-gradient(circle, rgba(34,211,238,.25), transparent 65%)', filter: 'blur(20px)' }} />

          <Container maxWidth="md" sx={{ position: 'relative' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
              <Logo oscuro onClick={() => navigate('/')} />
              <Button
                startIcon={<ArrowBackRoundedIcon />}
                onClick={() => navigate(conSesion ? '/portal' : '/')}
                sx={{ color: 'rgba(255,255,255,.8)', '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,.06)' } }}
              >
                {conSesion ? 'Volver al portal' : 'Volver al inicio'}
              </Button>
            </Box>

            <Typography variant="overline" sx={{ display: 'block', mt: { xs: 6, md: 8 }, color: COLORES.cyan }}>
              Reserva de hora
            </Typography>
            <Typography variant="h1" sx={{ mt: 1, fontSize: { xs: '2.2rem', md: '3rem' } }}>
              {reservada ? '¡Tu hora quedó reservada!' : 'Reserva tu hora'}
            </Typography>
            <Typography sx={{ mt: 1.5, color: 'rgba(255,255,255,.72)', fontSize: '1.05rem', maxWidth: 560 }}>
              {reservada
                ? 'Te esperamos. Puedes agregarla a tu calendario para que no se te olvide.'
                : 'Elige el tipo de atención, la sucursal y el odontólogo. Te mostraremos solo las horas que están libres.'}
            </Typography>
          </Container>
        </Box>

        <Container maxWidth="md" sx={{ position: 'relative', mt: { xs: -10, md: -11 }, pb: 10 }}>
          <Card sx={{ p: { xs: 3, md: 5 }, boxShadow: '0 40px 80px -50px rgba(11,18,32,.45)' }}>
            {reservada ? (
              <ReservaExitosa
                cita={reservada}
                conSesion={conSesion}
                onOtraReserva={() => setReservada(null)}
                onIr={(ruta) => navigate(ruta)}
              />
            ) : (
              <Box component="form" onSubmit={reservarCita} noValidate>
                {!conSesion && (
                  <Alert severity="info" icon={<PersonOutlineRoundedIcon />} sx={{ mb: 4, borderRadius: 3 }}>
                    ¿Ya tienes cuenta?{' '}
                    <Box
                      component="button"
                      type="button"
                      onClick={() => navigate('/login')}
                      sx={{ p: 0, border: 0, bgcolor: 'transparent', color: 'primary.main', fontWeight: 700, font: 'inherit', cursor: 'pointer', textDecoration: 'underline' }}
                    >
                      Inicia sesión
                    </Box>{' '}
                    para reservar con tus datos guardados.
                  </Alert>
                )}

                {error && <Alert severity="error" sx={{ mb: 4, borderRadius: 3 }}>{error}</Alert>}

                <Stack spacing={5}>
                  {!conSesion && (
                    <Bloque numero={1} titulo="Tus datos">
                      <Grid container spacing={2.5}>
                        <Grid size={{ xs: 12, sm: 6 }}>
                          <TextField fullWidth required label="RUT" name="rut" placeholder="12.345.678-5"
                            value={formulario.rut} onChange={manejarCambio} disabled={bloqueado}
                            slotProps={{ htmlInput: { maxLength: 12 } }} />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                          <TextField fullWidth required label="Fecha de nacimiento" name="fechaNacimiento" type="date"
                            value={formulario.fechaNacimiento} onChange={manejarCambio} disabled={bloqueado}
                            slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: hoyISO() } }} />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                          <TextField fullWidth required label="Nombres" name="nombres"
                            value={formulario.nombres} onChange={manejarCambio} disabled={bloqueado}
                            slotProps={{ htmlInput: { maxLength: 100 } }} />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                          <TextField fullWidth required label="Apellidos" name="apellidos"
                            value={formulario.apellidos} onChange={manejarCambio} disabled={bloqueado}
                            slotProps={{ htmlInput: { maxLength: 100 } }} />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                          <TextField fullWidth label="Teléfono" name="telefono" type="tel" placeholder="+56 9 1234 5678"
                            value={formulario.telefono} onChange={manejarCambio} disabled={bloqueado}
                            slotProps={{ htmlInput: { maxLength: 20 } }} />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                          <TextField fullWidth label="Correo" name="correo" type="email"
                            value={formulario.correo} onChange={manejarCambio} disabled={bloqueado}
                            slotProps={{ htmlInput: { maxLength: 150 } }} />
                        </Grid>
                      </Grid>
                    </Bloque>
                  )}

                  <Bloque numero={conSesion ? 1 : 2} titulo="Tu atención">
                    <Grid container spacing={2.5}>
                      <Grid size={{ xs: 12 }}>
                        <TextField select fullWidth required label="Tipo de atención" name="idMotivo"
                          value={formulario.idMotivo} onChange={manejarCambio} disabled={bloqueado}>
                          {motivos.length === 0 ? (
                            <MenuItem disabled value="">No hay tipos de atención disponibles</MenuItem>
                          ) : (
                            motivos.map((m) => (
                              <MenuItem key={m.idMotivo} value={String(m.idMotivo)}>
                                {m.nombre}{m.duracionMinutos ? ` · ${m.duracionMinutos} min` : ''}
                              </MenuItem>
                            ))
                          )}
                        </TextField>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField select fullWidth required label="Sucursal" name="idSucursal"
                          value={formulario.idSucursal} onChange={manejarCambio} disabled={bloqueado}>
                          {sucursales.length === 0 ? (
                            <MenuItem disabled value="">No hay sucursales disponibles</MenuItem>
                          ) : (
                            sucursales.map((s) => (
                              <MenuItem key={s.idSucursal} value={String(s.idSucursal)}>
                                {s.nombre} · {s.direccion}
                              </MenuItem>
                            ))
                          )}
                        </TextField>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField select fullWidth required label="Odontólogo" name="idOdontologo"
                          value={formulario.idOdontologo} onChange={manejarCambio}
                          disabled={bloqueado || !formulario.idSucursal}
                          helperText={!formulario.idSucursal ? 'Primero elige la sucursal' : ' '}>
                          {odontologosSucursal.length === 0 ? (
                            <MenuItem disabled value="">No hay odontólogos en esta sucursal</MenuItem>
                          ) : (
                            odontologosSucursal.map((o) => (
                              <MenuItem key={o.idUsuario} value={String(o.idUsuario)}>
                                {o.nombres} {o.apellidos}{o.especialidad ? ` · ${o.especialidad}` : ''}
                              </MenuItem>
                            ))
                          )}
                        </TextField>
                      </Grid>
                      <Grid size={{ xs: 12 }}>
                        <ProximosDias
                          idOdontologo={formulario.idOdontologo}
                          idSucursal={formulario.idSucursal}
                          idMotivo={formulario.idMotivo}
                          elegido={formulario.fecha}
                          onElegir={elegirDia}
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField fullWidth required label="Fecha" name="fecha" type="date"
                          value={formulario.fecha} onChange={manejarCambio} disabled={guardando}
                          slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: hoyISO() } }} />
                      </Grid>
                      <Grid size={{ xs: 12 }}>
                        <Typography sx={{ fontWeight: 700, mb: 1.25 }}>Hora *</Typography>
                        <SelectorHora
                          idOdontologo={formulario.idOdontologo}
                          idSucursal={formulario.idSucursal}
                          fecha={formulario.fecha}
                          idMotivo={formulario.idMotivo}
                          valor={formulario.hora}
                          onChange={(hora) => setFormulario((actual) => ({ ...actual, hora }))}
                        />
                      </Grid>
                      <Grid size={{ xs: 12 }}>
                        <TextField fullWidth multiline minRows={3} label="Comentario adicional (opcional)" name="motivo"
                          placeholder="Si quieres, agrega algún detalle para el odontólogo"
                          value={formulario.motivo} onChange={manejarCambio} disabled={guardando}
                          slotProps={{ htmlInput: { maxLength: 255 } }} />
                      </Grid>
                    </Grid>
                  </Bloque>
                </Stack>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 5, justifyContent: 'flex-end' }}>
                  {conSesion ? (
                    <Button variant="outlined" size="large" onClick={() => navigate('/portal/citas')} disabled={guardando}>
                      Ver mis citas
                    </Button>
                  ) : (
                    <Button variant="outlined" size="large" onClick={() => navigate('/')} disabled={guardando}>
                      Volver al inicio
                    </Button>
                  )}
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    disabled={bloqueado}
                    sx={{ background: GRADIENTE, boxShadow: '0 16px 36px -14px rgba(37,99,235,.8)' }}
                  >
                    {guardando ? 'Reservando…' : 'Reservar cita'}
                  </Button>
                </Stack>
              </Box>
            )}
          </Card>
        </Container>
      </Box>
    </ThemeProvider>
  )
}

function Bloque({ numero, titulo, children }: { numero: number; titulo: string; children: ReactNode }) {
  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
        <Box sx={{ width: 30, height: 30, borderRadius: '50%', display: 'grid', placeItems: 'center', background: GRADIENTE, color: '#fff', fontSize: '.85rem', fontWeight: 800 }}>
          {numero}
        </Box>
        <Typography variant="h6">{titulo}</Typography>
      </Box>
      {children}
    </Box>
  )
}

function ProximosDias({ idOdontologo, idSucursal, idMotivo, elegido, onElegir }: {
  idOdontologo: string
  idSucursal: string
  idMotivo: string
  elegido: string
  onElegir: (fecha: string) => void
}) {
  const [dias, setDias] = useState<DiaDisponible[] | null>(null)
  const [cargando, setCargando] = useState(false)

  useEffect(() => {
    if (!idOdontologo || !idSucursal) {
      setDias(null)
      return
    }
    let activo = true
    setCargando(true)
    const motivo = idMotivo ? `&idMotivo=${idMotivo}` : ''
    fetch(`${API_URL}/api/citas/proximos-dias?idOdontologo=${idOdontologo}&idSucursal=${idSucursal}${motivo}&maximo=6`)
      .then((r) => (r.ok ? (r.json() as Promise<DiaDisponible[]>) : []))
      .then((lista) => { if (activo) setDias(lista) })
      .catch(() => { if (activo) setDias([]) })
      .finally(() => { if (activo) setCargando(false) })
    return () => { activo = false }
  }, [idOdontologo, idSucursal, idMotivo])

  if (!idOdontologo || !idSucursal) return null

  return (
    <Box sx={{ p: 2, borderRadius: 3, bgcolor: COLORES.tint, border: `1px solid ${COLORES.tintStrong}` }}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1.25 }}>
        <BoltRoundedIcon sx={{ fontSize: 19, color: 'primary.main' }} />
        <Typography sx={{ fontWeight: 700, fontSize: '0.92rem' }}>Próximos días con horas libres</Typography>
      </Stack>
      {cargando && (
        <Stack direction="row" spacing={1}>
          {[0, 1, 2, 3].map((i) => <Skeleton key={i} variant="rounded" width={118} height={52} sx={{ borderRadius: 3 }} />)}
        </Stack>
      )}
      {!cargando && dias && dias.length === 0 && (
        <Typography variant="body2" color="text.secondary">
          No encontramos horas libres en las próximas semanas con este odontólogo. Prueba con otra sucursal u otro profesional.
        </Typography>
      )}
      {!cargando && dias && dias.length > 0 && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {dias.map((d) => {
            const activo = elegido === d.fecha
            return (
              <Box
                key={d.fecha}
                component="button"
                type="button"
                onClick={() => onElegir(d.fecha)}
                sx={{
                  all: 'unset',
                  cursor: 'pointer',
                  px: 1.75,
                  py: 1,
                  minWidth: 104,
                  borderRadius: 3,
                  bgcolor: activo ? 'primary.main' : '#fff',
                  color: activo ? '#fff' : 'text.primary',
                  border: '1px solid',
                  borderColor: activo ? 'primary.main' : COLORES.line,
                  boxShadow: activo ? '0 10px 22px -12px rgba(37,99,235,.8)' : 'none',
                  transition: 'all .15s ease',
                  '&:hover, &:focus-visible': { borderColor: 'primary.main', transform: 'translateY(-1px)' },
                }}
              >
                <Typography sx={{ fontWeight: 800, fontSize: '0.88rem', textTransform: 'capitalize', lineHeight: 1.3 }}>{diaCorto(d.fecha)}</Typography>
                <Typography sx={{ fontSize: '0.74rem', opacity: activo ? 0.85 : 0.7 }}>
                  {d.horasLibres} hora{d.horasLibres === 1 ? '' : 's'}{d.primeraHora ? ` · desde ${d.primeraHora}` : ''}
                </Typography>
              </Box>
            )
          })}
        </Box>
      )}
    </Box>
  )
}

function SelectorHora({ idOdontologo, idSucursal, fecha, idMotivo, valor, onChange }: {
  idOdontologo: string
  idSucursal: string
  fecha: string
  idMotivo: string
  valor: string
  onChange: (hora: string) => void
}) {
  const [datos, setDatos] = useState<Disponibilidad | null>(null)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!idOdontologo || !idSucursal || !fecha) {
      setDatos(null)
      return
    }

    let activo = true
    setCargando(true)
    setError('')
    const motivo = idMotivo ? `&idMotivo=${idMotivo}` : ''

    fetch(`${API_URL}/api/citas/disponibilidad?idOdontologo=${idOdontologo}&idSucursal=${idSucursal}&fecha=${fecha}${motivo}`)
      .then(async (r) => {
        if (!r.ok) throw new Error(await leerMensajeError(r, 'No fue posible cargar las horas.'))
        return r.json() as Promise<Disponibilidad>
      })
      .then((d) => { if (activo) setDatos(d) })
      .catch((e: Error) => { if (activo) setError(e.message || 'No fue posible cargar las horas.') })
      .finally(() => { if (activo) setCargando(false) })

    return () => { activo = false }
  }, [idOdontologo, idSucursal, fecha, idMotivo])

  if (!idOdontologo || !idSucursal || !fecha) {
    return (
      <Typography color="text.secondary" sx={{ fontSize: '.95rem' }}>
        Elige sucursal, odontólogo y fecha para ver las horas disponibles.
      </Typography>
    )
  }

  if (cargando) return <Skeleton variant="rounded" height={80} sx={{ borderRadius: 3 }} />
  if (error) return <Alert severity="error" sx={{ borderRadius: 3 }}>{error}</Alert>
  if (!datos) return null

  if (!datos.horarioConfigurado) {
    return (
      <Alert severity="info" sx={{ borderRadius: 3 }}>
        El odontólogo no atiende ese día en esta sucursal. Elige uno de los próximos días con horas libres.
      </Alert>
    )
  }

  const libres = datos.bloques.filter((b) => b.disponible)

  if (libres.length === 0) {
    return <Alert severity="warning" sx={{ borderRadius: 3 }}>No quedan horas disponibles ese día. Prueba con otra fecha.</Alert>
  }

  const grupos: [string, typeof libres][] = [
    ['Mañana', libres.filter((b) => b.hora < '13:00')],
    ['Tarde', libres.filter((b) => b.hora >= '13:00')],
  ]

  return (
    <Box>
      {grupos.filter(([, lista]) => lista.length > 0).map(([titulo, lista]) => (
        <Box key={titulo} sx={{ mb: 1.5 }}>
          <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: '.06em' }}>{titulo}</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 0.75 }}>
            {lista.map((b) => {
              const elegida = valor === b.hora
              return (
                <Chip
                  key={b.hora}
                  label={b.hora}
                  clickable
                  onClick={() => onChange(b.hora)}
                  sx={{
                    minWidth: 76,
                    height: 40,
                    fontWeight: 700,
                    fontSize: '.95rem',
                    borderRadius: 999,
                    color: elegida ? '#fff' : 'text.primary',
                    background: elegida ? GRADIENTE : '#fff',
                    border: `1px solid ${elegida ? 'transparent' : COLORES.line}`,
                    '&:hover': { borderColor: COLORES.blue },
                  }}
                />
              )
            })}
          </Box>
        </Box>
      ))}
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
        {libres.length} horas disponibles · duración aproximada {datos.duracionMinutos} minutos
      </Typography>
    </Box>
  )
}

function ReservaExitosa({ cita, conSesion, onOtraReserva, onIr }: {
  cita: CitaCreada
  conSesion: boolean
  onOtraReserva: () => void
  onIr: (ruta: string) => void
}) {
  const inicio = new Date(cita.fechaHora)
  const fin = new Date(cita.fechaHoraFin)
  const hora = (f: Date) => f.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
  const filas: [string, string][] = [
    ['Tipo de atención', cita.tipoAtencion || 'Atención dental'],
    ['Fecha', inicio.toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })],
    ['Hora', `${hora(inicio)} a ${hora(fin)}`],
    ['Sucursal', cita.sucursalNombre],
    ['Dirección', cita.sucursalDireccion],
    ['Odontólogo', cita.odontologoNombre],
  ]

  return (
    <Box sx={{ textAlign: 'center', py: 2 }}>
      <Box sx={{ width: 84, height: 84, mx: 'auto', animation: 'md-escala .45s cubic-bezier(.2,.8,.2,1) both' }}>
        <svg viewBox="0 0 84 84" width={84} height={84} aria-hidden="true">
          <circle cx={42} cy={42} r={40} fill={COLORES.tint} />
          <circle cx={42} cy={42} r={30} fill="none" stroke={COLORES.blue} strokeWidth={4} strokeDasharray={189} strokeDashoffset={189} strokeLinecap="round" transform="rotate(-90 42 42)" style={{ animation: 'md-trazo .6s .15s ease-out forwards' }} />
          <path d="M29 43l9 9 17-19" fill="none" stroke={COLORES.blue} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={40} strokeDashoffset={40} style={{ animation: 'md-trazo .4s .65s ease-out forwards' }} />
        </svg>
      </Box>
      <Typography variant="h2" sx={{ mt: 3, fontSize: { xs: '1.75rem', md: '2.2rem' } }}>
        Te esperamos en {cita.sucursalNombre}
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 1 }}>
        {conSesion ? 'La verás en Mis citas, donde también puedes cancelarla si lo necesitas.' : 'Si necesitas cambiarla, llámanos a la sucursal o crea tu cuenta para verla en tu portal.'}
      </Typography>

      <Box sx={{ mt: 4, mx: 'auto', maxWidth: 440, textAlign: 'left', border: `1px solid ${COLORES.line}`, borderRadius: 4, overflow: 'hidden', animation: 'md-aparecer .45s .3s both' }}>
        {filas.map(([etiqueta, valor]) => (
          <Box
            key={etiqueta}
            sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, px: 2.5, py: 1.6, borderBottom: `1px solid ${COLORES.line}`, '&:last-of-type': { borderBottom: 'none' } }}
          >
            <Typography sx={{ color: 'text.secondary' }}>{etiqueta}</Typography>
            <Typography sx={{ fontWeight: 700, textAlign: 'right', '&:first-letter': { textTransform: 'uppercase' } }}>{valor}</Typography>
          </Box>
        ))}
      </Box>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 4, justifyContent: 'center' }}>
        <Button variant="outlined" size="large" startIcon={<CalendarMonthOutlinedIcon />} onClick={() => descargarCalendario(cita)}>
          Agregar a mi calendario
        </Button>
        <Button variant="outlined" size="large" startIcon={<EventAvailableOutlinedIcon />} onClick={onOtraReserva}>
          Reservar otra hora
        </Button>
        <Button variant="contained" size="large" onClick={() => onIr(conSesion ? '/portal/citas' : '/')} sx={{ background: GRADIENTE }}>
          {conSesion ? 'Ver mis citas' : 'Volver al inicio'}
        </Button>
      </Stack>
    </Box>
  )
}

export default ReservarCita
