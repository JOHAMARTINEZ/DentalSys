import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

import Alert from '@mui/material/Alert'
import Autocomplete from '@mui/material/Autocomplete'
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Divider from '@mui/material/Divider'
import Grid from '@mui/material/Grid'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import MenuItem from '@mui/material/MenuItem'
import Skeleton from '@mui/material/Skeleton'
import Snackbar from '@mui/material/Snackbar'
import Stack from '@mui/material/Stack'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import TextField from '@mui/material/TextField'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'

import AddRoundedIcon from '@mui/icons-material/AddRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import EditNoteOutlinedIcon from '@mui/icons-material/EditNoteOutlined'
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined'
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'
import EventOutlinedIcon from '@mui/icons-material/EventOutlined'
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined'
import PersonSearchOutlinedIcon from '@mui/icons-material/PersonSearchOutlined'
import MedicationOutlinedIcon from '@mui/icons-material/MedicationOutlined'
import HealthAndSafetyOutlinedIcon from '@mui/icons-material/HealthAndSafetyOutlined'
import MedicalServicesOutlinedIcon from '@mui/icons-material/MedicalServicesOutlined'
import HistoryOutlinedIcon from '@mui/icons-material/HistoryOutlined'
import RequestQuoteOutlinedIcon from '@mui/icons-material/RequestQuoteOutlined'
import PrintOutlinedIcon from '@mui/icons-material/PrintOutlined'
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded'

import { apiDelete, apiGet, apiPost, apiPut, getRol, getUsuarioSesion, mensajeError } from '../services/api'
import { alCerrar } from '../services/dialogos'
import { imprimirPresupuesto } from '../services/imprimir'
import EncabezadoPagina from '../components/ui/EncabezadoPagina'
import Odontograma from '../components/odontograma/Odontograma'
import SelectorPiezas from '../components/odontograma/SelectorPiezas'
import { construirRegistros, tipoDeTratamiento } from '../components/odontograma/registros'
import type { RegistroPieza } from '../components/odontograma/registros'
import { esTemporal } from '../components/odontograma/geometria'
import type { Denticion } from '../components/odontograma/geometria'
import { temaDeRol } from '../components/layout/temaRol'

const GRADIENT = 'var(--rol-gradiente)'
const pesos = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 })

interface PacienteOpcion {
  idPaciente: number
  rut: string
  nombres: string
  apellidos: string
}

interface Ficha {
  idFicha: number | null
  fechaApertura: string | null
  antecedentesMedicos: string | null
  alergias: string | null
  observaciones: string | null
  idPaciente: number
  pacienteNombre: string
  rut: string
  edad: number | null
  telefono: string | null
  correo: string | null
  apoderadoNombre: string | null
}

interface Pieza {
  pieza: string
  superficies: string | null
  observacion?: string | null
}

interface TratamientoDetalle {
  idTratamiento: number
  nombre: string
  cantidad: number
  costoAplicado: number
  subtotal: number
  piezas: Pieza[]
}

interface Atencion {
  idAtencion: number
  fechaHora: string
  estado: 'BORRADOR' | 'CERRADA'
  diagnostico: string | null
  observaciones: string | null
  indicaciones: string | null
  idCita: number | null
  fechaCita: string | null
  idOdontologo: number
  odontologoNombre: string
  idSucursal: number
  sucursalNombre: string
  total: number
  tratamientos: TratamientoDetalle[]
}

interface Presupuesto {
  idPresupuesto: number
  fechaEmision: string
  fechaVencimiento: string
  estado: string
  montoTotal: number
  totalAbonado: number
  saldoPendiente: number
  pacienteNombre: string
  pacienteRut: string
  idOdontologo: number
  odontologoNombre: string
  sucursalNombre: string
  tratamientos: TratamientoDetalle[]
}

interface Tratamiento {
  idTratamiento: number
  nombre: string
  costoBase: number
}

interface CitaOpcion {
  idCita: number
  fechaHora: string
  estado: string
  tipoAtencion: string | null
  idOdontologo: number
  odontologoNombre: string
  sucursalNombre: string
  idAtencion: number | null
}

interface Sucursal {
  idSucursal: number
  nombre: string
}

interface Fila {
  clave: number
  idTratamiento: number | ''
  cantidad: string
  costo: string
  piezas: Pieza[]
}

const ESTADO_PRESUPUESTO: Record<string, { texto: string; fondo: string; color: string }> = {
  PENDIENTE: { texto: 'Pendiente', fondo: '#fff7ed', color: '#c2410c' },
  ACEPTADO: { texto: 'Aceptado', fondo: '#ecfdf5', color: '#047857' },
  RECHAZADO: { texto: 'Rechazado', fondo: '#fef2f2', color: '#b91c1c' },
  VENCIDO: { texto: 'Vencido', fondo: '#f1f5f9', color: '#475569' },
  ANULADO: { texto: 'Anulado', fondo: '#f1f5f9', color: '#64748b' },
}

const TRATAMIENTOS_POR_PIEZA = ['restauracion', 'sellante', 'endodoncia', 'corona', 'exodoncia', 'implante', 'espiga']

function fechaHora(valor: string): string {
  return new Date(valor).toLocaleString('es-CL', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  })
}

function fechaDia(valor: string): string {
  return new Date(`${valor.slice(0, 10)}T00:00:00`).toLocaleDateString('es-CL')
}

function recortar(texto: string, largo: number): string {
  return texto.length > largo ? `${texto.slice(0, largo - 1).trimEnd()}…` : texto
}

function claveLocal(fecha: Date): string {
  const dos = (n: number) => String(n).padStart(2, '0')
  return `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}T${dos(fecha.getHours())}:${dos(fecha.getMinutes())}`
}

let contadorFilas = 0
const nuevaFila = (): Fila => ({ clave: ++contadorFilas, idTratamiento: '', cantidad: '1', costo: '', piezas: [] })

function FichaClinica() {
  const sesion = getUsuarioSesion()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const temaRol = temaDeRol(getRol())

  const [pacientes, setPacientes] = useState<PacienteOpcion[]>([])
  const [paciente, setPaciente] = useState<PacienteOpcion | null>(null)

  const [ficha, setFicha] = useState<Ficha | null>(null)
  const [atenciones, setAtenciones] = useState<Atencion[]>([])
  const [presupuestos, setPresupuestos] = useState<Presupuesto[]>([])
  const [proximaCita, setProximaCita] = useState<CitaOpcion | null>(null)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')
  const [pestana, setPestana] = useState(0)
  const [presupuestoResaltado, setPresupuestoResaltado] = useState<number | null>(null)

  const [antecedentes, setAntecedentes] = useState('')
  const [alergias, setAlergias] = useState('')
  const [observacionesFicha, setObservacionesFicha] = useState('')
  const [guardandoFicha, setGuardandoFicha] = useState(false)

  const [catalogo, setCatalogo] = useState<Tratamiento[]>([])
  const [misSucursales, setMisSucursales] = useState<Sucursal[]>([])

  const [editor, setEditor] = useState(false)
  const [editando, setEditando] = useState<Atencion | null>(null)
  const [citas, setCitas] = useState<CitaOpcion[]>([])
  const [idCita, setIdCita] = useState<number | ''>('')
  const [idSucursal, setIdSucursal] = useState<number | ''>('')
  const [diagnostico, setDiagnostico] = useState('')
  const [observaciones, setObservaciones] = useState('')
  const [indicaciones, setIndicaciones] = useState('')
  const [filas, setFilas] = useState<Fila[]>([])
  const [filaPiezas, setFilaPiezas] = useState<number | null>(null)
  const [confirmarCierre, setConfirmarCierre] = useState(false)
  const [confirmarEliminar, setConfirmarEliminar] = useState(false)
  const [errorEditor, setErrorEditor] = useState('')
  const [guardando, setGuardando] = useState(false)

  const [verAtencion, setVerAtencion] = useState<Atencion | null>(null)
  const [aviso, setAviso] = useState('')

  const [pacientePendiente, setPacientePendiente] = useState<PacienteOpcion | null | undefined>(undefined)
  const pacienteActual = useRef<number | null>(null)

  useEffect(() => {
    Promise.all([
      apiGet<PacienteOpcion[]>('/api/pacientes?estado=ACTIVOS'),
      apiGet<Tratamiento[]>('/api/tratamientos'),
      apiGet<{ idUsuario: number; sucursales: number[] }[]>('/api/odontologos'),
      apiGet<Sucursal[]>('/api/sucursales'),
    ])
      .then(([p, t, o, s]) => {
        setPacientes(p)
        setCatalogo(t)
        const yo = o.find((x) => x.idUsuario === sesion.idUsuario)
        setMisSucursales(s.filter((suc) => yo?.sucursales.includes(suc.idSucursal)))
      })
      .catch((err) => setError(mensajeError(err, 'No fue posible cargar los datos iniciales.')))
  }, [sesion.idUsuario])

  const cargarPaciente = useCallback(async (idPaciente: number) => {
    pacienteActual.current = idPaciente
    setCargando(true)
    setError('')
    try {
      const [f, a, c, pr] = await Promise.all([
        apiGet<Ficha>(`/api/fichas/paciente/${idPaciente}`),
        apiGet<Atencion[]>(`/api/atenciones?idPaciente=${idPaciente}`),
        apiGet<CitaOpcion[]>(`/api/citas?idPaciente=${idPaciente}`),
        apiGet<Presupuesto[]>(`/api/presupuestos?idPaciente=${idPaciente}`),
      ])
      if (pacienteActual.current !== idPaciente) return
      setFicha(f)
      setAntecedentes(f.antecedentesMedicos ?? '')
      setAlergias(f.alergias ?? '')
      setObservacionesFicha(f.observaciones ?? '')
      setAtenciones(a)
      setPresupuestos(pr)
      setCitas(c.filter((x) => !x.idAtencion && ['RESERVADA', 'CONFIRMADA', 'COMPLETADA'].includes(x.estado)))
      const ahora = claveLocal(new Date())
      const futuras = c
        .filter((x) => ['RESERVADA', 'CONFIRMADA'].includes(x.estado) && x.fechaHora.slice(0, 16) >= ahora)
        .sort((x, y) => x.fechaHora.localeCompare(y.fechaHora))
      setProximaCita(futuras[0] ?? null)
    } catch (err) {
      if (pacienteActual.current === idPaciente) setError(mensajeError(err, 'No fue posible cargar la ficha.'))
    } finally {
      if (pacienteActual.current === idPaciente) setCargando(false)
    }
  }, [])

  useEffect(() => {
    if (paciente) {
      void cargarPaciente(paciente.idPaciente)
    } else {
      pacienteActual.current = null
      setFicha(null)
      setAtenciones([])
      setPresupuestos([])
      setProximaCita(null)
    }
  }, [paciente, cargarPaciente])

  const registros = useMemo<RegistroPieza[]>(
    () => construirRegistros(atenciones, presupuestos),
    [atenciones, presupuestos],
  )

  const denticionInicial: Denticion | undefined =
    ficha && ficha.edad !== null && ficha.edad < 12 && registros.some((r) => esTemporal(r.pieza))
      ? 'temporal'
      : undefined

  const citaDeHoy = useCallback(() => {
    const hoy = claveLocal(new Date()).slice(0, 10)
    return citas.find((c) => c.fechaHora.startsWith(hoy) && c.idOdontologo === sesion.idUsuario && c.estado !== 'COMPLETADA')
  }, [citas, sesion.idUsuario])

  const abrirNueva = useCallback((cita?: number, inicial?: { filas?: Fila[]; observaciones?: string }) => {
    setEditando(null)
    setIdCita(cita ?? '')
    setIdSucursal(misSucursales.length === 1 ? misSucursales[0].idSucursal : '')
    setDiagnostico('')
    setObservaciones(inicial?.observaciones ?? '')
    setIndicaciones('')
    setFilas(inicial?.filas?.length ? inicial.filas : [nuevaFila()])
    setErrorEditor('')
    setEditor(true)
  }, [misSucursales])

  useEffect(() => {
    const idPaciente = Number(searchParams.get('idPaciente'))
    if (!idPaciente || pacientes.length === 0) return
    const encontrado = pacientes.find((p) => p.idPaciente === idPaciente)
    if (!encontrado) return
    const cita = Number(searchParams.get('idCita'))
    setSearchParams({}, { replace: true })
    setPaciente(encontrado)
    setPestana(0)
    if (cita) abrirNueva(cita)
  }, [searchParams, setSearchParams, pacientes, abrirNueva])

  const registrarDesdeOdontograma = (pieza: string, plan: RegistroPieza[]) => {
    const filasPlan: Fila[] = plan.map((r) => {
      const base = catalogo.find((t) => t.idTratamiento === r.idTratamiento)?.costoBase
      const costo = r.estadoPresupuesto === 'ACEPTADO' ? 0 : r.monto ?? base ?? 0
      return {
        clave: ++contadorFilas,
        idTratamiento: r.idTratamiento,
        cantidad: '1',
        costo: String(Math.round(costo)),
        piezas: [{ pieza, superficies: r.superficies }],
      }
    })
    const aceptados = [...new Set(plan.filter((r) => r.estadoPresupuesto === 'ACEPTADO').map((r) => r.idPresupuesto))]
    abrirNueva(citaDeHoy()?.idCita, {
      filas: filasPlan.length ? filasPlan : [{ ...nuevaFila(), piezas: [{ pieza, superficies: null }] }],
      observaciones: aceptados.length ? `Incluido en presupuesto N° ${aceptados.join(', ')}` : '',
    })
  }

  const verPresupuesto = (idPresupuesto: number) => {
    setPresupuestoResaltado(idPresupuesto)
    setPestana(2)
  }

  useEffect(() => {
    if (pestana !== 2 || presupuestoResaltado === null) return
    const nodo = document.getElementById(`presupuesto-${presupuestoResaltado}`)
    nodo?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    const t = setTimeout(() => setPresupuestoResaltado(null), 2600)
    return () => clearTimeout(t)
  }, [pestana, presupuestoResaltado])

  const abrirEdicion = (a: Atencion) => {
    setEditando(a)
    setIdCita(a.idCita ?? '')
    setIdSucursal(a.idSucursal)
    setDiagnostico(a.diagnostico ?? '')
    setObservaciones(a.observaciones ?? '')
    setIndicaciones(a.indicaciones ?? '')
    setFilas(a.tratamientos.length
      ? a.tratamientos.map((t) => ({
        clave: ++contadorFilas,
        idTratamiento: t.idTratamiento,
        cantidad: String(t.cantidad),
        costo: String(Math.round(t.costoAplicado)),
        piezas: t.piezas,
      }))
      : [nuevaFila()])
    setErrorEditor('')
    setEditor(true)
  }

  const cambiarFila = (clave: number, cambios: Partial<Fila>) =>
    setFilas((lista) => lista.map((f) => (f.clave === clave ? { ...f, ...cambios } : f)))

  const nombreTratamiento = (id: number | '') => catalogo.find((t) => t.idTratamiento === id)?.nombre ?? ''

  const total = useMemo(
    () => filas.reduce((suma, f) => suma + (Number(f.cantidad) || 0) * (Number(f.costo) || 0), 0),
    [filas],
  )

  const cuerpoAtencion = () => {
    const usadas = filas.filter((f) => f.idTratamiento !== '')
    return {
      idCita: idCita || null,
      idPaciente: paciente?.idPaciente,
      idSucursal: idSucursal || null,
      diagnostico: diagnostico.trim() || null,
      observaciones: observaciones.trim() || null,
      indicaciones: indicaciones.trim() || null,
      tratamientos: usadas.map((f) => ({
        idTratamiento: f.idTratamiento,
        cantidad: Number(f.cantidad),
        costoAplicado: Number(f.costo),
        piezas: f.piezas,
      })),
    }
  }

  const validarEditor = (): string => {
    if (!editando && !idCita && !idSucursal) return 'Selecciona la cita o la sucursal de la atención.'
    const usadas = filas.filter((x) => x.idTratamiento !== '')
    const ids = usadas.map((x) => x.idTratamiento)
    if (new Set(ids).size !== ids.length) return 'Hay un tratamiento repetido. Agrega todas sus piezas en una sola fila.'
    for (const f of usadas) {
      if (!(Number(f.cantidad) >= 1)) return 'Revisa la cantidad de los tratamientos.'
      if (f.costo === '' || Number(f.costo) < 0) return 'Revisa el costo de los tratamientos.'
    }
    return ''
  }

  const validarCierre = (): string => {
    const sinPieza = filas.find((f) => f.idTratamiento !== '' && f.piezas.length === 0
      && TRATAMIENTOS_POR_PIEZA.includes(tipoDeTratamiento(nombreTratamiento(f.idTratamiento))))
    if (sinPieza) return `Antes de cerrar, indica en qué pieza se realizó: ${nombreTratamiento(sinPieza.idTratamiento)}.`
    if (!diagnostico.trim() && filas.every((f) => f.idTratamiento === '')) {
      return 'Registra al menos un diagnóstico o un tratamiento antes de cerrar la atención.'
    }
    return ''
  }

  const guardarBorrador = async (): Promise<Atencion | null> => {
    const problema = validarEditor()
    if (problema) { setErrorEditor(problema); return null }
    const cuerpo = cuerpoAtencion()
    return editando
      ? apiPut<Atencion>(`/api/atenciones/${editando.idAtencion}`, cuerpo)
      : apiPost<Atencion>('/api/atenciones', cuerpo)
  }

  const guardar = async () => {
    setGuardando(true)
    setErrorEditor('')
    try {
      const guardada = await guardarBorrador()
      if (!guardada) return
      setEditando(guardada)
      setAviso('Borrador guardado.')
      if (paciente) await cargarPaciente(paciente.idPaciente)
    } catch (err) {
      setErrorEditor(mensajeError(err, 'No fue posible guardar la atención.'))
    } finally {
      setGuardando(false)
    }
  }

  const pedirCierre = () => {
    const problema = validarEditor() || validarCierre()
    if (problema) {
      setErrorEditor(problema)
      return
    }
    setErrorEditor('')
    setConfirmarCierre(true)
  }

  const cerrar = async () => {
    setGuardando(true)
    setErrorEditor('')
    try {
      const guardada = await guardarBorrador()
      if (!guardada) { setConfirmarCierre(false); return }
      await apiPut(`/api/atenciones/${guardada.idAtencion}/cerrar`)
      setAviso(guardada.idCita ? 'Atención cerrada. La cita quedó como completada.' : 'Atención cerrada y registrada en la ficha.')
      setConfirmarCierre(false)
      setEditor(false)
      if (paciente) await cargarPaciente(paciente.idPaciente)
    } catch (err) {
      setConfirmarCierre(false)
      setErrorEditor(mensajeError(err, 'No fue posible cerrar la atención.'))
    } finally {
      setGuardando(false)
    }
  }

  const eliminar = async () => {
    if (!editando) return
    setGuardando(true)
    try {
      await apiDelete(`/api/atenciones/${editando.idAtencion}`)
      setAviso('Borrador eliminado.')
      setConfirmarEliminar(false)
      setEditor(false)
      if (paciente) await cargarPaciente(paciente.idPaciente)
    } catch (err) {
      setConfirmarEliminar(false)
      setErrorEditor(mensajeError(err))
    } finally {
      setGuardando(false)
    }
  }

  const guardarFicha = async () => {
    if (!paciente) return
    setGuardandoFicha(true)
    try {
      const f = await apiPut<Ficha>(`/api/fichas/paciente/${paciente.idPaciente}`, {
        antecedentesMedicos: antecedentes,
        alergias,
        observaciones: observacionesFicha,
      })
      setFicha(f)
      setAviso('Antecedentes guardados.')
    } catch (err) {
      setError(mensajeError(err, 'No fue posible guardar la ficha.'))
    } finally {
      setGuardandoFicha(false)
    }
  }

  const fichaModificada = ficha !== null && (
    antecedentes !== (ficha.antecedentesMedicos ?? '') ||
    alergias !== (ficha.alergias ?? '') ||
    observacionesFicha !== (ficha.observaciones ?? ''))

  const cambiarPaciente = (nuevo: PacienteOpcion | null) => {
    if (nuevo?.idPaciente === paciente?.idPaciente) return
    if (fichaModificada) {
      setPacientePendiente(nuevo)
      return
    }
    setPaciente(nuevo)
    setPestana(0)
  }

  const filaActual = filas.find((f) => f.clave === filaPiezas)
  const tipoFilaActual = filaActual ? tipoDeTratamiento(nombreTratamiento(filaActual.idTratamiento)) : 'otro'
  const esPropia = (a: Atencion) => a.idOdontologo === sesion.idUsuario
  const ultimaAtencion = atenciones.find((a) => a.estado === 'CERRADA')
  const presupuestosVigentes = presupuestos.filter((p) => p.estado === 'PENDIENTE' || p.estado === 'ACEPTADO').length

  return (
    <Box>
      <EncabezadoPagina
        icono={<DescriptionOutlinedIcon />}
        titulo="Ficha clínica"
        descripcion="Odontograma, antecedentes y registro de atenciones del paciente."
        acciones={(
          <Autocomplete
            options={pacientes}
            value={paciente}
            onChange={(_, v) => cambiarPaciente(v)}
            getOptionLabel={(p) => `${p.nombres} ${p.apellidos} · ${p.rut}`}
            isOptionEqualToValue={(a, b) => a.idPaciente === b.idPaciente}
            noOptionsText="Sin resultados"
            sx={{ width: { xs: '100%', md: 420 } }}
            renderInput={(params) => <TextField {...params} label="Buscar paciente" placeholder="Nombre o RUT" />}
          />
        )}
      />

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {!paciente && (
        <Card sx={{ p: 6, textAlign: 'center', color: 'text.secondary' }}>
          <PersonSearchOutlinedIcon sx={{ fontSize: 54, color: '#c3cbe0' }} />
          <Typography sx={{ mt: 1.5, fontWeight: 700, color: 'text.primary' }}>Selecciona un paciente</Typography>
          <Typography variant="body2">Busca por nombre o RUT para abrir su ficha. También puedes llegar aquí desde una cita de tu agenda.</Typography>
        </Card>
      )}

      {paciente && cargando && (
        <Stack spacing={2}>
          <Skeleton variant="rounded" height={112} sx={{ borderRadius: 4 }} />
          <Skeleton variant="rounded" height={420} sx={{ borderRadius: 4 }} />
        </Stack>
      )}

      {paciente && !cargando && ficha && (
        <Box sx={{ animation: 'md-aparecer .3s ease-out' }}>
          <Card sx={{ p: { xs: 2.5, sm: 3 }, mb: 2.5 }}>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2.25} sx={{ alignItems: { md: 'center' } }}>
              <Avatar sx={{ width: 56, height: 56, fontWeight: 800, borderRadius: 4, background: GRADIENT }}>
                {`${paciente.nombres.charAt(0)}${paciente.apellidos.charAt(0)}`.toUpperCase()}
              </Avatar>
              <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Typography variant="h6">{ficha.pacienteNombre}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {ficha.rut} · {ficha.edad ?? '—'} años{ficha.telefono ? ` · ${ficha.telefono}` : ''}
                  {ficha.apoderadoNombre ? ` · Apoderado: ${ficha.apoderadoNombre}` : ''}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {ficha.idFicha && ficha.fechaApertura ? `Ficha abierta el ${fechaDia(ficha.fechaApertura)}` : 'Ficha aún no creada (se crea al guardar)'}
                  {ultimaAtencion ? ` · Última atención el ${new Date(ultimaAtencion.fechaHora).toLocaleDateString('es-CL')}` : ''}
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 1.25 }}>
                  {ficha.alergias && (
                    <Tooltip title={ficha.alergias}>
                      <Chip size="small" icon={<WarningAmberRoundedIcon />} label={`Alergias: ${recortar(ficha.alergias, 48)}`} sx={{ bgcolor: '#fef2f2', color: '#b91c1c', '& .MuiChip-icon': { color: '#dc2626' } }} />
                    </Tooltip>
                  )}
                  {ficha.antecedentesMedicos && (
                    <Tooltip title={ficha.antecedentesMedicos}>
                      <Chip size="small" icon={<MedicationOutlinedIcon />} label={recortar(ficha.antecedentesMedicos, 56)} sx={{ bgcolor: '#fffbeb', color: '#b45309', '& .MuiChip-icon': { color: '#d97706' } }} />
                    </Tooltip>
                  )}
                  {!ficha.alergias && !ficha.antecedentesMedicos && (
                    <Chip size="small" icon={<HealthAndSafetyOutlinedIcon />} label="Sin antecedentes ni alergias registrados" variant="outlined" />
                  )}
                </Box>
              </Box>
              {proximaCita && (
                <Box sx={{ pl: { md: 2.5 }, borderLeft: { md: '1px solid' }, borderColor: { md: 'divider' }, minWidth: { md: 210 } }}>
                  <Typography sx={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'text.secondary' }}>
                    Próxima cita
                  </Typography>
                  <Typography sx={{ fontWeight: 800, mt: 0.25 }}>{fechaHora(proximaCita.fechaHora)}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {proximaCita.tipoAtencion || 'Atención'} · {proximaCita.odontologoNombre}
                  </Typography>
                </Box>
              )}
              <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => abrirNueva(citaDeHoy()?.idCita)} sx={{ background: GRADIENT, alignSelf: { xs: 'flex-start', md: 'center' }, flexShrink: 0 }}>
                Nueva atención
              </Button>
            </Stack>
          </Card>

          <Card>
            <Tabs
              value={pestana}
              onChange={(_, v) => setPestana(v)}
              variant="scrollable"
              allowScrollButtonsMobile
              sx={{ px: 2, borderBottom: '1px solid', borderColor: 'divider', '& .MuiTab-root': { minHeight: 56 } }}
            >
              <Tab icon={<MedicalServicesOutlinedIcon fontSize="small" />} iconPosition="start" label="Odontograma" />
              <Tab icon={<HistoryOutlinedIcon fontSize="small" />} iconPosition="start" label={`Atenciones (${atenciones.length})`} />
              <Tab icon={<RequestQuoteOutlinedIcon fontSize="small" />} iconPosition="start" label={`Presupuestos (${presupuestos.length})`} />
              <Tab icon={<DescriptionOutlinedIcon fontSize="small" />} iconPosition="start" label={fichaModificada ? 'Antecedentes •' : 'Antecedentes'} />
            </Tabs>

            {pestana === 0 && (
              <Box sx={{ p: { xs: 2, sm: 3 } }}>
                <Odontograma
                  key={paciente.idPaciente}
                  registros={registros}
                  denticionInicial={denticionInicial}
                  pacienteNombre={ficha.pacienteNombre}
                  pacienteRut={ficha.rut}
                  onRegistrar={registrarDesdeOdontograma}
                  onVerPresupuesto={verPresupuesto}
                />
              </Box>
            )}

            {pestana === 1 && (
              <Box sx={{ p: { xs: 2, sm: 3 } }}>
                {atenciones.length === 0 ? (
                  <Box sx={{ textAlign: 'center', py: 5, color: 'text.secondary' }}>
                    <DescriptionOutlinedIcon sx={{ fontSize: 46, color: '#c3cbe0' }} />
                    <Typography sx={{ mt: 1, fontWeight: 600 }}>Sin atenciones registradas</Typography>
                  </Box>
                ) : (
                  <Stack spacing={1.5} className="md-escalonado">
                    {atenciones.map((a) => (
                      <Box key={a.idAtencion} sx={{ p: 2, borderRadius: 3, border: '1px solid', borderColor: 'divider', borderLeft: `4px solid ${a.estado === 'CERRADA' ? '#059669' : '#d97706'}` }}>
                        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}>
                          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 0.5 }}>
                            <Typography sx={{ fontWeight: 800 }}>{fechaHora(a.fechaHora)}</Typography>
                            <Chip size="small" icon={a.estado === 'CERRADA' ? <LockOutlinedIcon /> : <EditNoteOutlinedIcon />} label={a.estado === 'CERRADA' ? 'Cerrada' : 'Borrador'} color={a.estado === 'CERRADA' ? 'success' : 'warning'} variant="outlined" />
                          </Stack>
                          <Stack direction="row" spacing={1}>
                            <Button size="small" onClick={() => setVerAtencion(a)}>Ver detalle</Button>
                            {a.estado === 'BORRADOR' && esPropia(a) && (
                              <Button size="small" variant="outlined" onClick={() => abrirEdicion(a)}>Continuar</Button>
                            )}
                          </Stack>
                        </Stack>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                          {a.odontologoNombre} · {a.sucursalNombre}{a.fechaCita ? ` · Cita del ${fechaHora(a.fechaCita)}` : ''}
                        </Typography>
                        {a.diagnostico && <Typography sx={{ mt: 1 }}><strong>Diagnóstico:</strong> {a.diagnostico}</Typography>}
                        {a.tratamientos.length > 0 && (
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 1 }}>
                            {a.tratamientos.map((t) => (
                              <Chip key={t.idTratamiento} size="small" label={`${t.nombre}${t.cantidad > 1 ? ` ×${t.cantidad}` : ''}${t.piezas.length ? ` · ${t.piezas.map((p) => p.pieza).join(', ')}` : ''}`} sx={{ bgcolor: 'var(--rol-tint)', color: 'var(--rol-dark)' }} />
                            ))}
                            <Chip size="small" label={`Total ${pesos.format(a.total)}`} variant="outlined" />
                          </Box>
                        )}
                      </Box>
                    ))}
                  </Stack>
                )}
              </Box>
            )}

            {pestana === 2 && (
              <Box sx={{ p: { xs: 2, sm: 3 } }}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' }, mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    {presupuestosVigentes > 0
                      ? `${presupuestosVigentes} presupuesto${presupuestosVigentes > 1 ? 's' : ''} vigente${presupuestosVigentes > 1 ? 's' : ''}: sus tratamientos aparecen en rojo en el odontograma.`
                      : 'No hay presupuestos vigentes para este paciente.'}
                  </Typography>
                  <Button size="small" endIcon={<OpenInNewRoundedIcon />} onClick={() => navigate('/gestion/presupuestos')}>
                    Ir a presupuestos
                  </Button>
                </Stack>
                {presupuestos.length === 0 ? (
                  <Box sx={{ textAlign: 'center', py: 5, color: 'text.secondary' }}>
                    <RequestQuoteOutlinedIcon sx={{ fontSize: 46, color: '#c3cbe0' }} />
                    <Typography sx={{ mt: 1, fontWeight: 600 }}>Sin presupuestos emitidos</Typography>
                  </Box>
                ) : (
                  <Stack spacing={1.5}>
                    {presupuestos.map((p) => {
                      const estado = ESTADO_PRESUPUESTO[p.estado] ?? { texto: p.estado, fondo: '#f1f5f9', color: '#475569' }
                      const resaltado = presupuestoResaltado === p.idPresupuesto
                      return (
                        <Box
                          key={p.idPresupuesto}
                          id={`presupuesto-${p.idPresupuesto}`}
                          sx={{
                            p: 2,
                            borderRadius: 3,
                            border: '1px solid',
                            borderColor: resaltado ? 'var(--rol-main)' : 'divider',
                            boxShadow: resaltado ? '0 0 0 4px var(--rol-tint)' : 'none',
                            transition: 'box-shadow .3s ease, border-color .3s ease',
                          }}
                        >
                          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}>
                            <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 0.5 }}>
                              <Typography sx={{ fontWeight: 800 }}>Presupuesto N° {p.idPresupuesto}</Typography>
                              <Chip size="small" label={estado.texto} sx={{ bgcolor: estado.fondo, color: estado.color }} />
                            </Stack>
                            <Button size="small" startIcon={<PrintOutlinedIcon />} onClick={() => imprimirPresupuesto(p)}>Imprimir</Button>
                          </Stack>
                          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                            Emitido el {fechaDia(p.fechaEmision)} · válido hasta el {fechaDia(p.fechaVencimiento)} · {p.odontologoNombre} · {p.sucursalNombre}
                          </Typography>
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 1 }}>
                            {p.tratamientos.map((t) => (
                              <Chip
                                key={t.idTratamiento}
                                size="small"
                                label={`${t.nombre}${t.cantidad > 1 ? ` ×${t.cantidad}` : ''}${t.piezas.length ? ` · ${t.piezas.map((x) => `${x.pieza}${x.superficies ? ` (${x.superficies})` : ''}`).join(', ')}` : ''}`}
                                sx={{ bgcolor: '#f8fafc' }}
                              />
                            ))}
                          </Box>
                          <Stack direction="row" spacing={3} sx={{ mt: 1.5, flexWrap: 'wrap', rowGap: 0.5 }}>
                            <Typography variant="body2">Total <strong>{pesos.format(p.montoTotal)}</strong></Typography>
                            <Typography variant="body2" color="text.secondary">Abonado {pesos.format(p.totalAbonado)}</Typography>
                            {p.estado === 'ACEPTADO' && (
                              <Typography variant="body2" sx={{ color: p.saldoPendiente > 0 ? '#b45309' : '#047857', fontWeight: 700 }}>
                                {p.saldoPendiente > 0 ? `Saldo ${pesos.format(p.saldoPendiente)}` : 'Pagado'}
                              </Typography>
                            )}
                          </Stack>
                        </Box>
                      )
                    })}
                  </Stack>
                )}
              </Box>
            )}

            {pestana === 3 && (
              <Box sx={{ p: { xs: 2, sm: 3 } }}>
                <Stack spacing={2.5}>
                  <TextField label="Antecedentes médicos" value={antecedentes} onChange={(e) => setAntecedentes(e.target.value)} multiline minRows={3} helperText="Enfermedades, cirugías, medicamentos en uso, embarazo, etc." />
                  <TextField label="Alergias" value={alergias} onChange={(e) => setAlergias(e.target.value)} multiline minRows={2} helperText="Se muestran destacadas en la ficha y al registrar una atención." />
                  <TextField label="Observaciones" value={observacionesFicha} onChange={(e) => setObservacionesFicha(e.target.value)} multiline minRows={2} />
                  <Box>
                    <Button variant="contained" startIcon={<SaveOutlinedIcon />} onClick={() => void guardarFicha()} disabled={!fichaModificada || guardandoFicha} sx={{ background: GRADIENT }}>
                      {guardandoFicha ? 'Guardando…' : 'Guardar antecedentes'}
                    </Button>
                  </Box>
                </Stack>
              </Box>
            )}
          </Card>
        </Box>
      )}

      <Dialog open={pacientePendiente !== undefined} onClose={alCerrar(() => setPacientePendiente(undefined))} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Cambios sin guardar</DialogTitle>
        <DialogContent>
          <Typography>
            Modificaste los antecedentes de {paciente?.nombres} {paciente?.apellidos} y no los has guardado.
            Si cambias de paciente, esos cambios se perderán.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button color="inherit" onClick={() => setPacientePendiente(undefined)}>Volver</Button>
          <Button
            variant="contained"
            color="warning"
            onClick={() => {
              setPaciente(pacientePendiente ?? null)
              setPestana(0)
              setPacientePendiente(undefined)
            }}
          >
            Descartar y cambiar
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={editor} onClose={alCerrar(() => setEditor(false), { bloqueado: guardando })} fullWidth maxWidth="lg">
        <DialogTitle sx={{ fontWeight: 800 }}>
          {editando ? 'Atención (borrador)' : 'Nueva atención'} · {paciente?.nombres} {paciente?.apellidos}
        </DialogTitle>
        <DialogContent dividers>
          {ficha?.alergias && (
            <Alert severity="warning" icon={<WarningAmberRoundedIcon />} sx={{ mb: 2 }}>
              <strong>Alergias del paciente:</strong> {ficha.alergias}
            </Alert>
          )}
          {errorEditor && <Alert severity="error" sx={{ mb: 2 }}>{errorEditor}</Alert>}

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                select label="Cita asociada" value={idCita}
                onChange={(e) => setIdCita(e.target.value === '' ? '' : Number(e.target.value))}
                disabled={Boolean(editando)}
                helperText={editando ? 'No se puede cambiar' : 'Opcional: si atiendes una cita de tu agenda'}
              >
                <MenuItem value="">Sin cita (atención directa)</MenuItem>
                {citas.map((c) => (
                  <MenuItem key={c.idCita} value={c.idCita}>{fechaHora(c.fechaHora)} · {c.tipoAtencion || 'Atención'} · {c.sucursalNombre}</MenuItem>
                ))}
                {editando?.idCita && !citas.some((c) => c.idCita === editando.idCita) && (
                  <MenuItem value={editando.idCita}>{editando.fechaCita ? fechaHora(editando.fechaCita) : `Cita #${editando.idCita}`}</MenuItem>
                )}
              </TextField>
            </Grid>
            {!idCita && (
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField select label="Sucursal" required value={idSucursal} onChange={(e) => setIdSucursal(Number(e.target.value))} disabled={Boolean(editando)}>
                  {misSucursales.map((s) => <MenuItem key={s.idSucursal} value={s.idSucursal}>{s.nombre}</MenuItem>)}
                </TextField>
              </Grid>
            )}
            <Grid size={{ xs: 12 }}>
              <TextField label="Diagnóstico" value={diagnostico} onChange={(e) => setDiagnostico(e.target.value)} multiline minRows={2} />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField label="Observaciones clínicas" value={observaciones} onChange={(e) => setObservaciones(e.target.value)} multiline minRows={3} />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField label="Indicaciones al paciente" value={indicaciones} onChange={(e) => setIndicaciones(e.target.value)} multiline minRows={3} helperText="El paciente las verá en su portal cuando la atención esté cerrada." />
            </Grid>
          </Grid>

          <Divider sx={{ my: 3 }} />
          <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
            <Typography variant="subtitle1">Tratamientos realizados</Typography>
            <Button size="small" startIcon={<AddRoundedIcon />} onClick={() => setFilas((l) => [...l, nuevaFila()])}>Agregar</Button>
          </Stack>

          {catalogo.length === 0 && (
            <Alert severity="info" sx={{ mb: 2 }}>El catálogo de tratamientos está vacío. Agrégalos en la página Tratamientos.</Alert>
          )}

          <Stack spacing={1.5}>
            {filas.map((f) => (
              <Grid container spacing={1.5} key={f.clave} sx={{ alignItems: 'center' }}>
                <Grid size={{ xs: 12, md: 5 }}>
                  <TextField
                    select label="Tratamiento" value={f.idTratamiento}
                    onChange={(e) => {
                      const id = Number(e.target.value)
                      const t = catalogo.find((x) => x.idTratamiento === id)
                      cambiarFila(f.clave, { idTratamiento: id, costo: t ? String(Math.round(t.costoBase)) : f.costo })
                    }}
                  >
                    {catalogo.map((t) => <MenuItem key={t.idTratamiento} value={t.idTratamiento}>{t.nombre}</MenuItem>)}
                  </TextField>
                </Grid>
                <Grid size={{ xs: 4, md: 2 }}>
                  <TextField label="Cant." type="number" value={f.cantidad} onChange={(e) => cambiarFila(f.clave, { cantidad: e.target.value })} slotProps={{ htmlInput: { min: 1, max: 99 } }} />
                </Grid>
                <Grid size={{ xs: 8, md: 2 }}>
                  <TextField label="Costo unitario" type="number" value={f.costo} onChange={(e) => cambiarFila(f.clave, { costo: e.target.value })} slotProps={{ input: { startAdornment: <InputAdornment position="start">$</InputAdornment> }, htmlInput: { min: 0, step: 500 } }} />
                </Grid>
                <Grid size={{ xs: 9, md: 2 }}>
                  <Button fullWidth variant="outlined" onClick={() => setFilaPiezas(f.clave)} disabled={f.idTratamiento === ''} sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block' }}>
                    {f.piezas.length ? `Piezas: ${f.piezas.map((p) => p.pieza).join(', ')}` : 'Piezas'}
                  </Button>
                </Grid>
                <Grid size={{ xs: 3, md: 1 }} sx={{ textAlign: 'right' }}>
                  <IconButton color="error" onClick={() => setFilas((l) => l.filter((x) => x.clave !== f.clave))} aria-label="Quitar tratamiento">
                    <DeleteOutlineRoundedIcon />
                  </IconButton>
                </Grid>
              </Grid>
            ))}
          </Stack>

          <Box sx={{ mt: 2, textAlign: 'right' }}>
            <Typography color="text.secondary">Total de la atención</Typography>
            <Typography sx={{ fontWeight: 800, fontSize: '1.5rem' }}>{pesos.format(total)}</Typography>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, flexWrap: 'wrap', gap: 1 }}>
          {editando && (
            <Button color="error" onClick={() => setConfirmarEliminar(true)} disabled={guardando}>Eliminar borrador</Button>
          )}
          <Box sx={{ flexGrow: 1 }} />
          <Button color="inherit" onClick={() => setEditor(false)} disabled={guardando}>Salir</Button>
          <Button variant="outlined" startIcon={<SaveOutlinedIcon />} onClick={() => void guardar()} disabled={guardando}>Guardar borrador</Button>
          <Button variant="contained" startIcon={<LockOutlinedIcon />} onClick={pedirCierre} disabled={guardando} sx={{ background: GRADIENT }}>
            Cerrar atención
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={filaActual !== undefined} onClose={alCerrar(() => setFilaPiezas(null))} fullWidth maxWidth="md">
        <DialogTitle sx={{ fontWeight: 800 }}>
          Piezas dentales · {nombreTratamiento(filaActual?.idTratamiento ?? '')}
        </DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {tipoFilaActual === 'restauracion'
              ? 'Elige la pieza y marca las caras restauradas (notación FDI).'
              : tipoFilaActual === 'sellante'
                ? 'Elige las piezas selladas. Las caras son opcionales.'
                : TRATAMIENTOS_POR_PIEZA.includes(tipoFilaActual)
                  ? 'Elige la pieza tratada (notación FDI). Este tratamiento no necesita caras.'
                  : 'Si el tratamiento no es de una pieza en particular, déjalo vacío.'}
          </Typography>
          {filaActual && (
            <SelectorPiezas
              piezas={filaActual.piezas}
              registros={registros}
              color={temaRol.main}
              fondo={temaRol.tint}
              onChange={(p) => cambiarFila(filaActual.clave, {
                piezas: p,
                ...(p.length > 0 && tipoFilaActual !== 'otro' ? { cantidad: String(p.length) } : {}),
              })}
            />
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          {filaActual && filaActual.piezas.length > 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ mr: 'auto' }}>
              {filaActual.piezas.length} pieza{filaActual.piezas.length > 1 ? 's' : ''} · cantidad {filaActual.cantidad}
            </Typography>
          )}
          <Button variant="contained" onClick={() => setFilaPiezas(null)}>Listo</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={confirmarCierre} onClose={alCerrar(() => setConfirmarCierre(false), { bloqueado: guardando })} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Cerrar atención</DialogTitle>
        <DialogContent>
          <Typography>Una vez cerrada, la atención no se puede modificar ni eliminar. Si viene de una cita, la cita quedará como completada.</Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button color="inherit" onClick={() => setConfirmarCierre(false)} disabled={guardando}>Volver</Button>
          <Button variant="contained" onClick={() => void cerrar()} disabled={guardando} sx={{ background: GRADIENT }}>
            {guardando ? <CircularProgress size={20} color="inherit" /> : 'Cerrar atención'}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={confirmarEliminar} onClose={alCerrar(() => setConfirmarEliminar(false), { bloqueado: guardando })} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Eliminar borrador</DialogTitle>
        <DialogContent><Typography>Se descartará este borrador y sus tratamientos.</Typography></DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button color="inherit" onClick={() => setConfirmarEliminar(false)} disabled={guardando}>Volver</Button>
          <Button variant="contained" color="error" onClick={() => void eliminar()} disabled={guardando}>Eliminar</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={verAtencion !== null} onClose={alCerrar(() => setVerAtencion(null), { escape: true })} fullWidth maxWidth="md">
        {verAtencion && (
          <>
            <DialogTitle sx={{ fontWeight: 800 }}>
              Atención del {fechaHora(verAtencion.fechaHora)}
              <Chip size="small" sx={{ ml: 1.5 }} label={verAtencion.estado === 'CERRADA' ? 'Cerrada' : 'Borrador'} color={verAtencion.estado === 'CERRADA' ? 'success' : 'warning'} variant="outlined" />
            </DialogTitle>
            <DialogContent dividers>
              <Stack direction="row" spacing={2} sx={{ color: 'text.secondary', mb: 2, flexWrap: 'wrap' }}>
                <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}><EventOutlinedIcon fontSize="small" /><Typography variant="body2">{verAtencion.fechaCita ? `Cita del ${fechaHora(verAtencion.fechaCita)}` : 'Atención sin cita'}</Typography></Stack>
                <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}><PlaceOutlinedIcon fontSize="small" /><Typography variant="body2">{verAtencion.sucursalNombre} · {verAtencion.odontologoNombre}</Typography></Stack>
              </Stack>
              {[
                ['Diagnóstico', verAtencion.diagnostico],
                ['Observaciones clínicas', verAtencion.observaciones],
                ['Indicaciones al paciente', verAtencion.indicaciones],
              ].map(([titulo, texto]) => (
                <Box key={titulo} sx={{ mb: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary">{titulo}</Typography>
                  <Typography sx={{ whiteSpace: 'pre-wrap' }}>{texto || '—'}</Typography>
                </Box>
              ))}
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>Tratamientos</Typography>
              {verAtencion.tratamientos.length === 0 && <Typography>—</Typography>}
              <Stack spacing={1}>
                {verAtencion.tratamientos.map((t) => (
                  <Stack key={t.idTratamiento} direction="row" sx={{ justifyContent: 'space-between', p: 1.25, borderRadius: 2, bgcolor: '#f8fafc' }}>
                    <Box>
                      <Typography sx={{ fontWeight: 700 }}>{t.nombre} {t.cantidad > 1 && `×${t.cantidad}`}</Typography>
                      {t.piezas.length > 0 && (
                        <Typography variant="body2" color="text.secondary">
                          Piezas: {t.piezas.map((p) => `${p.pieza}${p.superficies ? ` (${p.superficies})` : ''}`).join(', ')}
                        </Typography>
                      )}
                    </Box>
                    <Typography sx={{ fontWeight: 700 }}>{pesos.format(t.subtotal)}</Typography>
                  </Stack>
                ))}
              </Stack>
              <Typography sx={{ mt: 2, textAlign: 'right', fontWeight: 800, fontSize: '1.2rem' }}>Total {pesos.format(verAtencion.total)}</Typography>
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
              {verAtencion.estado === 'BORRADOR' && esPropia(verAtencion) && (
                <Button onClick={() => { const a = verAtencion; setVerAtencion(null); abrirEdicion(a) }}>Continuar edición</Button>
              )}
              <Button variant="contained" onClick={() => setVerAtencion(null)}>Cerrar</Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      <Snackbar open={Boolean(aviso)} autoHideDuration={3500} onClose={() => setAviso('')} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity="success" variant="filled" onClose={() => setAviso('')}>{aviso}</Alert>
      </Snackbar>
    </Box>
  )
}

export default FichaClinica
