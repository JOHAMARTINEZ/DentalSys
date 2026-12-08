export const SERIES = ['#257de0', '#f47230', '#00b894', '#f2a600']

export const SERIE_NEUTRA = '#c4ccd8'

export const TINTA = {
  primaria: '#0b1220',
  secundaria: '#526077',
  grilla: '#e7e7e7',
  base: '#c2c2c2',
}

export function textoSobre(color: string): string {
  return color.toLowerCase() === '#f2a600' ? '#0b0b0b' : '#ffffff'
}

const compacto = new Intl.NumberFormat('es-CL', { notation: 'compact', maximumFractionDigits: 1 })
const pesosFormato = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 })

export function pesos(valor: number): string {
  return pesosFormato.format(valor)
}

export function pesosCompactos(valor: number): string {
  if (Math.abs(valor) < 1000) return `$${Math.round(valor)}`
  return `$${compacto.format(valor)}`
}

export function enteros(valor: number): string {
  return Math.round(valor).toLocaleString('es-CL')
}

export function techoAmigable(maximo: number, intervalos = 4): number {
  if (maximo <= 0) return intervalos
  const bruto = maximo / intervalos
  const potencia = Math.pow(10, Math.floor(Math.log10(bruto)))
  const fraccion = bruto / potencia
  const paso = fraccion <= 1 ? 1 : fraccion <= 2 ? 2 : fraccion <= 2.5 ? 2.5 : fraccion <= 5 ? 5 : 10
  return paso * potencia * intervalos
}

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
const MESES_LARGOS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

export function mesCorto(clave: string): string {
  return MESES[Number(clave.slice(5, 7)) - 1] ?? clave
}

export function mesLargo(clave: string): string {
  return `${MESES_LARGOS[Number(clave.slice(5, 7)) - 1] ?? clave} ${clave.slice(0, 4)}`
}
