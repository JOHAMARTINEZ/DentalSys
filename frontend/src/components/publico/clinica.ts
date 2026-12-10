export interface HorarioDiaPublico {
  diaSemana: number
  apertura: string
  cierre: string
}

export interface SucursalPublica {
  idSucursal: number
  nombre: string
  direccion: string
  telefono: string | null
  horario: HorarioDiaPublico[]
}

export interface ProfesionalPublico {
  idUsuario: number
  nombres: string
  apellidos: string
  especialidad: string
  atencion: {
    idSucursal: number
    sucursal: string
    dias: HorarioDiaPublico[]
  }[]
}

export interface ClinicaPublica {
  sucursales: SucursalPublica[]
  equipo: ProfesionalPublico[]
}

export const DIAS_CORTOS = ['', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do']
const DIAS_LARGOS = ['', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo']

export function horaCorta(valor: string): string {
  return valor.slice(0, 5)
}

function minutos(valor: string): number {
  const [h, m] = valor.slice(0, 5).split(':').map(Number)
  return h * 60 + m
}

export function diaSemanaHoy(fecha = new Date()): number {
  const dia = fecha.getDay()
  return dia === 0 ? 7 : dia
}

export function resumenHorario(horario: HorarioDiaPublico[]): string[] {
  const grupos: { desde: number; hasta: number; apertura: string; cierre: string }[] = []
  for (const h of [...horario].sort((a, b) => a.diaSemana - b.diaSemana)) {
    const ultimo = grupos[grupos.length - 1]
    if (ultimo && ultimo.hasta === h.diaSemana - 1 && ultimo.apertura === h.apertura && ultimo.cierre === h.cierre) {
      ultimo.hasta = h.diaSemana
    } else {
      grupos.push({ desde: h.diaSemana, hasta: h.diaSemana, apertura: h.apertura, cierre: h.cierre })
    }
  }
  return grupos.map((g) => {
    const dias = g.desde === g.hasta
      ? capitalizar(DIAS_LARGOS[g.desde])
      : `${capitalizar(DIAS_LARGOS[g.desde])} a ${DIAS_LARGOS[g.hasta]}`
    return `${dias} ${horaCorta(g.apertura)} – ${horaCorta(g.cierre)}`
  })
}

function capitalizar(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

export interface EstadoApertura {
  abierto: boolean
  texto: string
  detalle: string
}

export function estadoApertura(horario: HorarioDiaPublico[], ahora = new Date()): EstadoApertura {
  const hoy = diaSemanaHoy(ahora)
  const minutoActual = ahora.getHours() * 60 + ahora.getMinutes()
  const deHoy = horario.find((h) => h.diaSemana === hoy)

  if (deHoy && minutoActual >= minutos(deHoy.apertura) && minutoActual < minutos(deHoy.cierre)) {
    return { abierto: true, texto: 'Abierto ahora', detalle: `hasta las ${horaCorta(deHoy.cierre)}` }
  }
  if (deHoy && minutoActual < minutos(deHoy.apertura)) {
    return { abierto: false, texto: `Abre hoy a las ${horaCorta(deHoy.apertura)}`, detalle: '' }
  }
  for (let paso = 1; paso <= 7; paso++) {
    const dia = ((hoy - 1 + paso) % 7) + 1
    const siguiente = horario.find((h) => h.diaSemana === dia)
    if (siguiente) {
      const cuando = paso === 1 ? 'mañana' : `el ${DIAS_LARGOS[dia]}`
      return { abierto: false, texto: 'Cerrado', detalle: `abre ${cuando} a las ${horaCorta(siguiente.apertura)}` }
    }
  }
  return { abierto: false, texto: 'Sin horario publicado', detalle: '' }
}

export function diasDeAtencion(dias: HorarioDiaPublico[]): string {
  return [...dias].sort((a, b) => a.diaSemana - b.diaSemana).map((d) => DIAS_CORTOS[d.diaSemana]).join(' · ')
}

const DESCRIPCIONES: Record<string, string> = {
  'odontologia general': 'Evaluaciones, limpiezas, restauraciones con resina, coronas y urgencias.',
  endodoncia: 'Tratamientos de conducto, diagnóstico pulpar y control de endodoncias.',
  ortodoncia: 'Brackets metálicos y estéticos, controles mensuales y contención.',
  odontopediatria: 'Atención de niños y adolescentes: prevención, sellantes y tratamientos pulpares.',
}

export function descripcionEspecialidad(especialidad: string): string {
  const clave = especialidad.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
  return DESCRIPCIONES[clave] ?? 'Atención odontológica integral con enfoque preventivo.'
}

const DEGRADADOS = [
  'linear-gradient(135deg, #0d9488, #22d3ee)',
  'linear-gradient(135deg, #2563eb, #22d3ee)',
  'linear-gradient(135deg, #7c3aed, #22d3ee)',
  'linear-gradient(135deg, #db2777, #f59e0b)',
]

export function degradadoProfesional(indice: number): string {
  return DEGRADADOS[indice % DEGRADADOS.length]
}

export function scrollToId(id: string) {
  const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  document.getElementById(id)?.scrollIntoView({ behavior: reducir ? 'auto' : 'smooth' })
}
