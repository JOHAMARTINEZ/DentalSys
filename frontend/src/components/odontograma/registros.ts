import { CARAS, PIEZA_VALIDA, esSuperior } from './geometria'

export type EstadoRegistro = 'realizado' | 'planificado'

export type TipoRegistro =
  | 'restauracion'
  | 'sellante'
  | 'endodoncia'
  | 'corona'
  | 'exodoncia'
  | 'implante'
  | 'espiga'
  | 'otro'

export interface PiezaRegistrada {
  pieza: string
  superficies: string | null
  observacion?: string | null
}

export interface TratamientoRegistrado {
  idTratamiento: number
  nombre: string
  cantidad?: number
  costoAplicado?: number
  piezas: PiezaRegistrada[]
}

export interface AtencionOdontograma {
  idAtencion: number
  fechaHora: string
  estado?: string
  odontologoNombre: string
  sucursalNombre: string
  diagnostico?: string | null
  tratamientos: TratamientoRegistrado[]
}

export interface PresupuestoOdontograma {
  idPresupuesto: number
  fechaEmision: string
  estado: string
  odontologoNombre: string
  sucursalNombre: string
  tratamientos: TratamientoRegistrado[]
}

export interface RegistroPieza {
  clave: string
  pieza: string
  estado: EstadoRegistro
  tipo: TipoRegistro
  caras: string[]
  superficies: string | null
  idTratamiento: number
  tratamiento: string
  fecha: string
  profesional: string
  sucursal: string
  monto: number | null
  observacion: string | null
  idAtencion: number | null
  idPresupuesto: number | null
  estadoPresupuesto: string | null
}

export const COLOR_ESTADO: Record<EstadoRegistro, string> = {
  realizado: '#2563eb',
  planificado: '#dc2626',
}

export const COLOR_SUAVE: Record<EstadoRegistro, string> = {
  realizado: '#dbe7ff',
  planificado: '#fde2e2',
}

export const NOMBRE_TIPO: Record<TipoRegistro, string> = {
  restauracion: 'Restauración',
  sellante: 'Sellante',
  endodoncia: 'Endodoncia',
  corona: 'Corona',
  exodoncia: 'Exodoncia',
  implante: 'Implante',
  espiga: 'Espiga muñón',
  otro: 'Otro registro',
}

function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

export function tipoDeTratamiento(nombre: string): TipoRegistro {
  const n = normalizar(nombre)
  if (n.includes('implante')) return 'implante'
  if (n.includes('exodoncia') || n.includes('extraccion')) return 'exodoncia'
  if (n.includes('espiga') || n.includes('perno')) return 'espiga'
  if (n.includes('endodoncia') || n.includes('pulpotomia') || n.includes('pulpectomia')) return 'endodoncia'
  if (n.includes('corona')) return 'corona'
  if (n.includes('sellante')) return 'sellante'
  if (
    n.includes('resina') ||
    n.includes('restauracion') ||
    n.includes('obturacion') ||
    n.includes('ionomero') ||
    n.includes('carilla') ||
    n.includes('amalgama')
  ) {
    return 'restauracion'
  }
  return 'otro'
}

function carasDe(pieza: string, superficies: string | null, tipo: TipoRegistro, nombre: string): string[] {
  const validas = (superficies ?? '')
    .split(',')
    .map((c) => c.trim().toUpperCase())
    .filter((c) => CARAS.includes(c))
    .map((c) => {
      if (c === 'P' && !esSuperior(pieza)) return 'L'
      if (c === 'L' && esSuperior(pieza)) return 'P'
      return c
    })
  const unicas = CARAS.filter((c) => validas.includes(c))
  if (unicas.length > 0 || tipo !== 'restauracion') return unicas
  return normalizar(nombre).includes('carilla') ? ['V'] : ['O']
}

function soloFecha(valor: string): string {
  return valor.slice(0, 10)
}

export function construirRegistros(
  atenciones: AtencionOdontograma[],
  presupuestos: PresupuestoOdontograma[],
): RegistroPieza[] {
  const realizados: RegistroPieza[] = []

  for (const a of atenciones) {
    if (a.estado && a.estado !== 'CERRADA') continue
    for (const t of a.tratamientos) {
      const tipo = tipoDeTratamiento(t.nombre)
      for (const p of t.piezas) {
        if (!PIEZA_VALIDA.test(p.pieza)) continue
        realizados.push({
          clave: `a${a.idAtencion}-${t.idTratamiento}-${p.pieza}`,
          pieza: p.pieza,
          estado: 'realizado',
          tipo,
          caras: carasDe(p.pieza, p.superficies, tipo, t.nombre),
          superficies: p.superficies,
          idTratamiento: t.idTratamiento,
          tratamiento: t.nombre,
          fecha: a.fechaHora,
          profesional: a.odontologoNombre,
          sucursal: a.sucursalNombre,
          monto: t.costoAplicado ?? null,
          observacion: p.observacion || null,
          idAtencion: a.idAtencion,
          idPresupuesto: null,
          estadoPresupuesto: null,
        })
      }
    }
  }

  const planificados: RegistroPieza[] = []

  for (const pr of presupuestos) {
    if (pr.estado !== 'PENDIENTE' && pr.estado !== 'ACEPTADO') continue
    const emision = soloFecha(pr.fechaEmision)
    for (const t of pr.tratamientos) {
      const tipo = tipoDeTratamiento(t.nombre)
      for (const p of t.piezas) {
        if (!PIEZA_VALIDA.test(p.pieza)) continue
        const yaRealizado = realizados.some(
          (r) => r.pieza === p.pieza && r.idTratamiento === t.idTratamiento && soloFecha(r.fecha) >= emision,
        )
        if (yaRealizado) continue
        planificados.push({
          clave: `p${pr.idPresupuesto}-${t.idTratamiento}-${p.pieza}`,
          pieza: p.pieza,
          estado: 'planificado',
          tipo,
          caras: carasDe(p.pieza, p.superficies, tipo, t.nombre),
          superficies: p.superficies,
          idTratamiento: t.idTratamiento,
          tratamiento: t.nombre,
          fecha: pr.fechaEmision,
          profesional: pr.odontologoNombre,
          sucursal: pr.sucursalNombre,
          monto: t.costoAplicado ?? null,
          observacion: p.observacion || null,
          idAtencion: null,
          idPresupuesto: pr.idPresupuesto,
          estadoPresupuesto: pr.estado,
        })
      }
    }
  }

  return [...planificados, ...realizados].sort((x, y) => {
    if (x.estado !== y.estado) return x.estado === 'planificado' ? -1 : 1
    return y.fecha.localeCompare(x.fecha)
  })
}

export function agruparPorPieza(registros: RegistroPieza[]): Map<string, RegistroPieza[]> {
  const mapa = new Map<string, RegistroPieza[]>()
  for (const r of registros) {
    const lista = mapa.get(r.pieza)
    if (lista) lista.push(r)
    else mapa.set(r.pieza, [r])
  }
  return mapa
}

export function piezaAusente(registros: RegistroPieza[]): boolean {
  const realizados = registros.filter((r) => r.estado === 'realizado')
  return realizados.some((r) => r.tipo === 'exodoncia') && !realizados.some((r) => r.tipo === 'implante')
}

export function fechaCorta(valor: string): string {
  const [anio, mes, dia] = valor.slice(0, 10).split('-')
  return `${dia}-${mes}-${anio}`
}
