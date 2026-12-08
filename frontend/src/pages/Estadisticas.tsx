import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'

import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import IconButton from '@mui/material/IconButton'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'

import InsightsOutlinedIcon from '@mui/icons-material/InsightsOutlined'
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded'
import TableRowsOutlinedIcon from '@mui/icons-material/TableRowsOutlined'
import BarChartRoundedIcon from '@mui/icons-material/BarChartRounded'
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined'
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined'
import HowToRegOutlinedIcon from '@mui/icons-material/HowToRegOutlined'
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined'
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined'
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined'

import { apiGet, mensajeError } from '../services/api'
import EncabezadoPagina from '../components/ui/EncabezadoPagina'
import Indicador from '../components/ui/Indicador'
import GraficoColumnas from '../components/graficos/GraficoColumnas'
import BarraSegmentada from '../components/graficos/BarraSegmentada'
import { SERIES, SERIE_NEUTRA, TINTA, enteros, mesCorto, mesLargo, pesos, pesosCompactos } from '../components/graficos/paleta'
import { colorSucursal } from '../tema/tema'

interface Datos {
  generadoEl: string
  kpis: {
    citasMes: number
    citasMesAnterior: number
    ingresosMes: number
    ingresosMesAnterior: number
    asistencia: number | null
    ticketPromedio: number
    pacientesAtendidosMes: number
    saldoPorCobrar: number
  }
  citasPorMes: { mes: string; completadas: number; noAsistio: number; canceladas: number; pendientes: number }[]
  ingresosPorMes: { mes: string; efectivo: number; tarjeta: number; transferencia: number }[]
  tratamientos: { nombre: string; cantidad: number; monto: number }[]
  odontologos: { idUsuario: number; nombre: string; especialidad: string; citas: number; completadas: number; noAsistio: number; produccion: number }[]
  sucursales: { idSucursal: number; nombre: string; citas: number; ingresos: number }[]
  presupuestos: { emitidos: number; aceptados: number; rechazados: number; pendientes: number; vencidos: number; montoAceptado: number }
}

interface TablaDatos {
  columnas: string[]
  filas: (string | number)[][]
}

function TarjetaGrafico({ titulo, subtitulo, tabla, children }: { titulo: string; subtitulo: string; tabla?: TablaDatos; children: ReactNode }) {
  const [verTabla, setVerTabla] = useState(false)
  return (
    <Card sx={{ p: { xs: 2, sm: 2.5 }, height: '100%' }}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-start', gap: 1, mb: 2 }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontWeight: 800, fontSize: '1.02rem' }}>{titulo}</Typography>
          <Typography variant="body2" color="text.secondary">{subtitulo}</Typography>
        </Box>
        {tabla && (
          <Tooltip title={verTabla ? 'Ver gráfico' : 'Ver como tabla'}>
            <IconButton size="small" onClick={() => setVerTabla((v) => !v)} aria-label={verTabla ? 'Ver gráfico' : 'Ver como tabla'}>
              {verTabla ? <BarChartRoundedIcon fontSize="small" /> : <TableRowsOutlinedIcon fontSize="small" />}
            </IconButton>
          </Tooltip>
        )}
      </Stack>
      {verTabla && tabla ? (
        <Box sx={{ overflowX: 'auto' }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                {tabla.columnas.map((c, i) => <TableCell key={c} align={i === 0 ? 'left' : 'right'}>{c}</TableCell>)}
              </TableRow>
            </TableHead>
            <TableBody>
              {tabla.filas.map((fila) => (
                <TableRow key={String(fila[0])}>
                  {fila.map((celda, i) => (
                    <TableCell key={i} align={i === 0 ? 'left' : 'right'} sx={{ fontVariantNumeric: i === 0 ? 'normal' : 'tabular-nums', textTransform: i === 0 ? 'capitalize' : 'none' }}>
                      {celda}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      ) : children}
    </Card>
  )
}

function Estadisticas() {
  const [datos, setDatos] = useState<Datos | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const cargar = useCallback(async () => {
    setCargando(true)
    setError('')
    try {
      setDatos(await apiGet<Datos>('/api/dashboard/estadisticas'))
    } catch (err) {
      setError(mensajeError(err, 'No fue posible cargar las estadísticas.'))
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    void cargar()
  }, [cargar])

  const k = datos?.kpis
  const primeraCarga = cargando && !datos

  const citas = datos?.citasPorMes ?? []
  const ingresos = datos?.ingresosPorMes ?? []
  const tratamientos = datos?.tratamientos ?? []
  const odontologos = datos?.odontologos ?? []
  const sucursales = datos?.sucursales ?? []
  const p = datos?.presupuestos
  const maxTratamiento = Math.max(...tratamientos.map((t) => Number(t.cantidad)), 1)
  const maxProduccion = Math.max(...odontologos.map((o) => Number(o.produccion)), 1)
  const anulados = p ? Math.max(0, p.emitidos - p.aceptados - p.pendientes - p.rechazados - p.vencidos) : 0
  const respondidos = p ? p.aceptados + p.rechazados : 0
  const tasaAceptacion = p && respondidos > 0 ? Math.round((p.aceptados / respondidos) * 100) : null

  const generado = datos ? new Date(datos.generadoEl).toLocaleString('es-CL', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }) : ''

  return (
    <Box>
      <EncabezadoPagina
        icono={<InsightsOutlinedIcon />}
        titulo="Estadísticas de la clínica"
        descripcion={datos ? `Últimos 6 meses en ambas sucursales · actualizado el ${generado}` : 'Últimos 6 meses en ambas sucursales'}
        acciones={(
          <Button variant="outlined" startIcon={<RefreshRoundedIcon />} onClick={() => void cargar()} disabled={cargando}>
            Actualizar
          </Button>
        )}
      />

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Box sx={{ opacity: cargando && datos ? 0.55 : 1, transition: 'opacity .2s ease' }}>
        <Grid container spacing={2} sx={{ mb: 2.5 }}>
          {[
            { titulo: 'Citas del mes', numero: k ? Number(k.citasMes) : undefined, formato: enteros, detalle: k ? `Mes anterior: ${enteros(Number(k.citasMesAnterior))}` : undefined, icono: <CalendarMonthOutlinedIcon /> },
            { titulo: 'Ingresos del mes', numero: k ? Number(k.ingresosMes) : undefined, formato: pesos, detalle: k ? `Mes anterior: ${pesos(Number(k.ingresosMesAnterior))}` : undefined, icono: <PaymentsOutlinedIcon /> },
            { titulo: 'Asistencia', valor: k?.asistencia !== null && k?.asistencia !== undefined ? `${k.asistencia.toLocaleString('es-CL')} %` : '—', detalle: 'Últimos 90 días', icono: <HowToRegOutlinedIcon /> },
            { titulo: 'Ticket promedio', numero: k ? Number(k.ticketPromedio) : undefined, formato: pesos, detalle: 'Por pago este mes', icono: <ReceiptLongOutlinedIcon /> },
            { titulo: 'Pacientes atendidos', numero: k ? Number(k.pacientesAtendidosMes) : undefined, formato: enteros, detalle: 'Con atención cerrada este mes', icono: <PeopleAltOutlinedIcon /> },
            { titulo: 'Saldo por cobrar', numero: k ? Number(k.saldoPorCobrar) : undefined, formato: pesos, detalle: 'Presupuestos y atenciones', icono: <AccountBalanceWalletOutlinedIcon /> },
          ].map((item, i) => (
            <Grid key={item.titulo} size={{ xs: 12, sm: 6, lg: 4, xl: 2 }}>
              <Indicador
                titulo={item.titulo}
                valor={item.valor ?? ''}
                numero={item.numero}
                formato={item.formato}
                detalle={item.detalle}
                icono={item.icono}
                cargando={primeraCarga}
                indice={i}
              />
            </Grid>
          ))}
        </Grid>

        {primeraCarga && (
          <Grid container spacing={2.5}>
            {[0, 1, 2, 3].map((i) => (
              <Grid key={i} size={{ xs: 12, lg: 6 }}>
                <Skeleton variant="rounded" height={340} sx={{ borderRadius: 4 }} />
              </Grid>
            ))}
          </Grid>
        )}

        {datos && (
          <Grid container spacing={2.5}>
            <Grid size={{ xs: 12, lg: 6 }}>
              <TarjetaGrafico
                titulo="Citas por mes"
                subtitulo="Según cómo terminó cada cita"
                tabla={{
                  columnas: ['Mes', 'Completadas', 'No asistió', 'Canceladas', 'Agendadas', 'Total'],
                  filas: citas.map((c) => [mesLargo(c.mes), c.completadas, c.noAsistio, c.canceladas, c.pendientes, Number(c.completadas) + Number(c.noAsistio) + Number(c.canceladas) + Number(c.pendientes)]),
                }}
              >
                <GraficoColumnas
                  categorias={citas.map((c) => mesCorto(c.mes))}
                  titulos={citas.map((c) => mesLargo(c.mes))}
                  descripcion="Citas por mes según su resultado"
                  formato={(v) => `${enteros(v)} cita${Math.round(v) === 1 ? '' : 's'}`}
                  formatoEje={enteros}
                  notaUltima="El mes en curso incluye las citas agendadas para los próximos días."
                  series={[
                    { clave: 'completadas', nombre: 'Completadas', color: SERIES[0], valores: citas.map((c) => Number(c.completadas)) },
                    { clave: 'noAsistio', nombre: 'No asistió', color: SERIES[1], valores: citas.map((c) => Number(c.noAsistio)) },
                    { clave: 'canceladas', nombre: 'Canceladas', color: SERIES[2], valores: citas.map((c) => Number(c.canceladas)) },
                    { clave: 'pendientes', nombre: 'Agendadas', color: SERIE_NEUTRA, valores: citas.map((c) => Number(c.pendientes)) },
                  ]}
                />
              </TarjetaGrafico>
            </Grid>

            <Grid size={{ xs: 12, lg: 6 }}>
              <TarjetaGrafico
                titulo="Ingresos por mes"
                subtitulo="Pagos vigentes según medio de pago"
                tabla={{
                  columnas: ['Mes', 'Efectivo', 'Tarjeta', 'Transferencia', 'Total'],
                  filas: ingresos.map((x) => [mesLargo(x.mes), pesos(Number(x.efectivo)), pesos(Number(x.tarjeta)), pesos(Number(x.transferencia)), pesos(Number(x.efectivo) + Number(x.tarjeta) + Number(x.transferencia))]),
                }}
              >
                <GraficoColumnas
                  categorias={ingresos.map((x) => mesCorto(x.mes))}
                  titulos={ingresos.map((x) => mesLargo(x.mes))}
                  descripcion="Ingresos por mes según medio de pago"
                  formato={pesos}
                  formatoEje={pesosCompactos}
                  notaUltima="Mes en curso hasta hoy."
                  series={[
                    { clave: 'efectivo', nombre: 'Efectivo', color: SERIES[0], valores: ingresos.map((x) => Number(x.efectivo)) },
                    { clave: 'tarjeta', nombre: 'Tarjeta', color: SERIES[1], valores: ingresos.map((x) => Number(x.tarjeta)) },
                    { clave: 'transferencia', nombre: 'Transferencia', color: SERIES[2], valores: ingresos.map((x) => Number(x.transferencia)) },
                  ]}
                />
              </TarjetaGrafico>
            </Grid>

            <Grid size={{ xs: 12, lg: 6 }}>
              <TarjetaGrafico
                titulo="Tratamientos más realizados"
                subtitulo="Atenciones cerradas en los últimos 6 meses"
                tabla={{
                  columnas: ['Tratamiento', 'Cantidad', 'Producción'],
                  filas: tratamientos.map((t) => [t.nombre, enteros(Number(t.cantidad)), pesos(Number(t.monto))]),
                }}
              >
                {tratamientos.length === 0 && <Typography variant="body2" color="text.secondary">Aún no hay atenciones cerradas en el periodo.</Typography>}
                <Stack spacing={1.1}>
                  {tratamientos.map((t) => (
                    <Tooltip key={t.nombre} placement="top-start" title={`${t.nombre}: ${enteros(Number(t.cantidad))} realizados · ${pesos(Number(t.monto))}`}>
                      <Box tabIndex={0} sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'minmax(0, 44%) 1fr' }, alignItems: 'center', columnGap: 1.5, rowGap: 0.4, outline: 'none', borderRadius: 2, px: 0.5, py: 0.25, '&:hover, &:focus-visible': { bgcolor: '#f5f7fb' } }}>
                        <Typography variant="body2" sx={{ fontWeight: 600, color: TINTA.primaria }} noWrap>{t.nombre}</Typography>
                        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                          <Box sx={{ height: 14, width: `${(Number(t.cantidad) / maxTratamiento) * 82}%`, minWidth: 4, bgcolor: SERIES[0], borderRadius: '0 4px 4px 0' }} />
                          <Typography variant="body2" sx={{ fontWeight: 800, color: TINTA.primaria, fontVariantNumeric: 'tabular-nums' }}>{enteros(Number(t.cantidad))}</Typography>
                        </Stack>
                      </Box>
                    </Tooltip>
                  ))}
                </Stack>
              </TarjetaGrafico>
            </Grid>

            <Grid size={{ xs: 12, lg: 6 }}>
              <TarjetaGrafico
                titulo="Presupuestos emitidos"
                subtitulo="Emitidos en los últimos 6 meses y su estado actual"
                tabla={p ? {
                  columnas: ['Estado', 'Cantidad'],
                  filas: [['Aceptados', p.aceptados], ['Por responder', p.pendientes], ['Rechazados', p.rechazados], ['Vencidos', p.vencidos], ...(anulados > 0 ? [['Anulados', anulados] as (string | number)[]] : []), ['Total emitidos', p.emitidos]],
                } : undefined}
              >
                {p && (
                  <>
                    <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 3, mb: 2.25 }}>
                      <Box>
                        <Typography variant="caption" sx={{ fontWeight: 700, color: TINTA.secundaria }}>Emitidos</Typography>
                        <Typography sx={{ fontWeight: 800, fontSize: '1.5rem', lineHeight: 1.2 }}>{enteros(p.emitidos)}</Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" sx={{ fontWeight: 700, color: TINTA.secundaria }}>Tasa de aceptación</Typography>
                        <Typography sx={{ fontWeight: 800, fontSize: '1.5rem', lineHeight: 1.2 }}>{tasaAceptacion === null ? '—' : `${tasaAceptacion} %`}</Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" sx={{ fontWeight: 700, color: TINTA.secundaria }}>Monto aceptado</Typography>
                        <Typography sx={{ fontWeight: 800, fontSize: '1.5rem', lineHeight: 1.2 }}>{pesos(Number(p.montoAceptado))}</Typography>
                      </Box>
                    </Stack>
                    <BarraSegmentada
                      descripcion="Presupuestos emitidos por estado"
                      formato={enteros}
                      partes={[
                        { clave: 'aceptados', nombre: 'Aceptados', valor: Number(p.aceptados), color: SERIES[0] },
                        { clave: 'pendientes', nombre: 'Por responder', valor: Number(p.pendientes), color: SERIES[1] },
                        { clave: 'rechazados', nombre: 'Rechazados', valor: Number(p.rechazados), color: SERIES[2] },
                        { clave: 'vencidos', nombre: 'Vencidos', valor: Number(p.vencidos), color: SERIES[3] },
                        ...(anulados > 0 ? [{ clave: 'anulados', nombre: 'Anulados', valor: anulados, color: SERIE_NEUTRA }] : []),
                      ]}
                    />
                    <Typography variant="caption" sx={{ display: 'block', mt: 1.5, color: TINTA.secundaria }}>
                      La tasa de aceptación considera solo los presupuestos ya respondidos por el paciente.
                    </Typography>
                  </>
                )}
              </TarjetaGrafico>
            </Grid>

            <Grid size={{ xs: 12, lg: 7 }}>
              <TarjetaGrafico
                titulo="Equipo clínico"
                subtitulo="Citas, asistencia y producción de cada odontólogo"
                tabla={{
                  columnas: ['Odontólogo', 'Citas', 'Completadas', 'No asistió', 'Producción'],
                  filas: odontologos.map((o) => [o.nombre, o.citas, o.completadas, o.noAsistio, pesos(Number(o.produccion))]),
                }}
              >
                <Stack spacing={1.75}>
                  {odontologos.map((o) => {
                    const cerradas = Number(o.completadas) + Number(o.noAsistio)
                    const asistencia = cerradas > 0 ? Math.round((Number(o.completadas) / cerradas) * 100) : null
                    return (
                      <Box key={o.idUsuario}>
                        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline', gap: 1 }}>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography sx={{ fontWeight: 700, fontSize: '0.92rem' }} noWrap>{o.nombre}</Typography>
                            <Typography variant="caption" color="text.secondary">
                              {o.especialidad} · {enteros(Number(o.citas))} citas{asistencia !== null ? ` · asistencia ${asistencia} %` : ''}
                            </Typography>
                          </Box>
                          <Typography sx={{ fontWeight: 800, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>{pesos(Number(o.produccion))}</Typography>
                        </Stack>
                        <Box sx={{ mt: 0.75, height: 8, borderRadius: 999, bgcolor: '#e8f1fc', overflow: 'hidden' }}>
                          <Box sx={{ height: '100%', width: `${(Number(o.produccion) / maxProduccion) * 100}%`, bgcolor: SERIES[0], borderRadius: 999 }} />
                        </Box>
                      </Box>
                    )
                  })}
                </Stack>
              </TarjetaGrafico>
            </Grid>

            <Grid size={{ xs: 12, lg: 5 }}>
              <TarjetaGrafico
                titulo="Sucursales"
                subtitulo="Participación en los ingresos de los últimos 6 meses"
                tabla={{
                  columnas: ['Sucursal', 'Citas', 'Ingresos'],
                  filas: sucursales.map((s) => [s.nombre, enteros(Number(s.citas)), pesos(Number(s.ingresos))]),
                }}
              >
                <BarraSegmentada
                  descripcion="Ingresos por sucursal"
                  formato={pesos}
                  partes={sucursales.map((s) => ({ clave: String(s.idSucursal), nombre: s.nombre, valor: Number(s.ingresos), color: colorSucursal(s.idSucursal).main }))}
                />
                <Stack spacing={1} sx={{ mt: 2.25 }}>
                  {sucursales.map((s) => (
                    <Stack key={s.idSucursal} direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', px: 1.5, py: 1, borderRadius: 2.5, bgcolor: '#f6f8fc' }}>
                      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', minWidth: 0 }}>
                        <Box sx={{ width: 10, height: 10, borderRadius: '3px', bgcolor: colorSucursal(s.idSucursal).main, flexShrink: 0 }} />
                        <Typography variant="body2" sx={{ fontWeight: 700 }} noWrap>{s.nombre}</Typography>
                      </Stack>
                      <Typography variant="body2" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                        {enteros(Number(s.citas))} citas
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              </TarjetaGrafico>
            </Grid>
          </Grid>
        )}
      </Box>
    </Box>
  )
}

export default Estadisticas
