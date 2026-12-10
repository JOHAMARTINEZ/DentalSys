export type Denticion = 'permanente' | 'temporal'
export type Arcada = 'superior' | 'inferior'
export type TipoForma = 'molar' | 'premolar' | 'canino' | 'incisivo'
export type Region = 'centro' | 'arriba' | 'abajo' | 'izq' | 'der'

interface Forma {
  contorno: string
  corona: string
  conductos: [number, number, number, number][]
}

export const FORMAS: Record<TipoForma, Forma> = {
  molar: {
    contorno: 'M7.5 33.5C5.2 29 4.8 23.6 6.6 19.6L7.6 7.4C7.9 3.6 12.1 3.2 12.9 6.6L15.1 15.2L17.6 5C18.3 1.9 22.1 1.9 22.7 5L24.9 15.2L27.1 6.6C27.9 3.2 32.1 3.6 32.4 7.4L33.4 19.6C35.2 23.6 34.8 29 32.5 33.5C27.3 36.4 12.7 36.4 7.5 33.5Z',
    corona: 'M6.6 19.6C4.8 23.6 5.2 29 7.5 33.5C12.7 36.4 27.3 36.4 32.5 33.5C34.8 29 35.2 23.6 33.4 19.6Q20 22.2 6.6 19.6Z',
    conductos: [[10.2, 8, 10.8, 19], [20, 5, 20, 18], [29.8, 8, 29.2, 19]],
  },
  premolar: {
    contorno: 'M11.2 33.6C9.2 29.2 9 24 10.6 19.8L12.6 6.4C13.1 2.6 17.3 2.4 18 5.8L20 13.4L22 5.8C22.7 2.4 26.9 2.6 27.4 6.4L29.4 19.8C31 24 30.8 29.2 28.8 33.6C24.8 35.8 15.2 35.8 11.2 33.6Z',
    corona: 'M10.6 19.8C9 24 9.2 29.2 11.2 33.6C15.2 35.8 24.8 35.8 28.8 33.6C30.8 29.2 31 24 29.4 19.8Q20 22 10.6 19.8Z',
    conductos: [[15.4, 7, 15.8, 19], [24.6, 7, 24.2, 19]],
  },
  canino: {
    contorno: 'M12.4 31.8C10.6 27.4 10.8 22.6 12.6 18.6L17 3.6C17.8.6 22.2.6 23 3.6L27.4 18.6C29.2 22.6 29.4 27.4 27.6 31.8C25.6 34.4 22.4 35.8 20 36C17.6 35.8 14.4 34.4 12.4 31.8Z',
    corona: 'M12.6 18.6C10.8 22.6 10.6 27.4 12.4 31.8C14.4 34.4 17.6 35.8 20 36C22.4 35.8 25.6 34.4 27.6 31.8C29.4 27.4 29.2 22.6 27.4 18.6Q20 20.8 12.6 18.6Z',
    conductos: [[20, 4, 20, 19]],
  },
  incisivo: {
    contorno: 'M13.6 33.4C12.2 28.6 12.4 23.4 14 19.2L17.4 3.8C18 1 22 1 22.6 3.8L26 19.2C27.6 23.4 27.8 28.6 26.4 33.4C23.6 35 16.4 35 13.6 33.4Z',
    corona: 'M14 19.2C12.4 23.4 12.2 28.6 13.6 33.4C16.4 35 23.6 35 26.4 33.4C27.8 28.6 27.6 23.4 26 19.2Q20 21.4 14 19.2Z',
    conductos: [[20, 5, 20, 19]],
  },
}

export const REGIONES: Record<Region, string> = {
  centro: 'M14 46h12v12H14z',
  arriba: 'M6 38h28l-8 8H14z',
  abajo: 'M14 58h12l8 8H6z',
  izq: 'M6 38l8 8v12l-8 8z',
  der: 'M34 38v28l-8-8V46z',
}

export const PIEZAS: Record<Denticion, Record<Arcada, string[]>> = {
  permanente: {
    superior: ['18', '17', '16', '15', '14', '13', '12', '11', '21', '22', '23', '24', '25', '26', '27', '28'],
    inferior: ['48', '47', '46', '45', '44', '43', '42', '41', '31', '32', '33', '34', '35', '36', '37', '38'],
  },
  temporal: {
    superior: ['55', '54', '53', '52', '51', '61', '62', '63', '64', '65'],
    inferior: ['85', '84', '83', '82', '81', '71', '72', '73', '74', '75'],
  },
}

export const CARAS = ['O', 'M', 'D', 'V', 'P', 'L']

export const NOMBRE_CARA: Record<string, string> = {
  O: 'Oclusal',
  M: 'Mesial',
  D: 'Distal',
  V: 'Vestibular',
  P: 'Palatino',
  L: 'Lingual',
}

export const ANCHO = 42
export const ALTO_SUPERIOR = 92
export const ALTO_INFERIOR = 98
export const SEPARACION = 12
export const LINEA_MEDIA = 14
export const ALTO_TOTAL = ALTO_SUPERIOR + SEPARACION + ALTO_INFERIOR

export const PIEZA_VALIDA = /^[1-4][1-8]$|^[5-8][1-5]$/

export function esTemporal(pieza: string): boolean {
  return Number(pieza[0]) >= 5
}

export function esSuperior(pieza: string): boolean {
  return [1, 2, 5, 6].includes(Number(pieza[0]))
}

function ladoDerechoPaciente(pieza: string): boolean {
  return [1, 4, 5, 8].includes(Number(pieza[0]))
}

export function tipoForma(pieza: string): TipoForma {
  const posicion = Number(pieza[1])
  if (posicion <= 2) return 'incisivo'
  if (posicion === 3) return 'canino'
  if (esTemporal(pieza)) return 'molar'
  return posicion <= 5 ? 'premolar' : 'molar'
}

export function regionDeCara(pieza: string, cara: string): Region {
  const superior = esSuperior(pieza)
  const derecha = ladoDerechoPaciente(pieza)
  switch (cara) {
    case 'V':
      return superior ? 'arriba' : 'abajo'
    case 'P':
    case 'L':
      return superior ? 'abajo' : 'arriba'
    case 'M':
      return derecha ? 'der' : 'izq'
    case 'D':
      return derecha ? 'izq' : 'der'
    default:
      return 'centro'
  }
}

export function caraDeRegion(pieza: string, region: Region): string {
  const superior = esSuperior(pieza)
  const derecha = ladoDerechoPaciente(pieza)
  switch (region) {
    case 'arriba':
      return superior ? 'V' : 'L'
    case 'abajo':
      return superior ? 'P' : 'V'
    case 'izq':
      return derecha ? 'D' : 'M'
    case 'der':
      return derecha ? 'M' : 'D'
    default:
      return 'O'
  }
}

export function carasDePieza(pieza: string): string[] {
  return ['O', 'M', 'D', 'V', esSuperior(pieza) ? 'P' : 'L']
}

const NOMBRE_PERMANENTE = ['', 'Incisivo central', 'Incisivo lateral', 'Canino', 'Primer premolar', 'Segundo premolar', 'Primer molar', 'Segundo molar', 'Tercer molar']
const NOMBRE_TEMPORAL = ['', 'Incisivo central', 'Incisivo lateral', 'Canino', 'Primer molar', 'Segundo molar']

export function nombrePieza(pieza: string): string {
  if (!PIEZA_VALIDA.test(pieza)) return `Pieza ${pieza}`
  const temporal = esTemporal(pieza)
  const posicion = Number(pieza[1])
  const base = (temporal ? NOMBRE_TEMPORAL : NOMBRE_PERMANENTE)[posicion]
  const ubicacion = `${esSuperior(pieza) ? 'superior' : 'inferior'} ${ladoDerechoPaciente(pieza) ? 'derecho' : 'izquierdo'}`
  return `${base} ${ubicacion}${temporal ? ' temporal' : ''}`
}

export function posicionesArcada(lista: string[]): { pieza: string; x: number }[] {
  const mitad = lista.length / 2
  return lista.map((pieza, i) => ({ pieza, x: i * ANCHO + (i >= mitad ? LINEA_MEDIA : 0) }))
}

export function anchoArcada(cantidad: number): number {
  return cantidad * ANCHO + LINEA_MEDIA - (ANCHO - 40)
}

export function ordenarPiezas(a: string, b: string): number {
  const orden = (p: string) => {
    for (const denticion of ['permanente', 'temporal'] as Denticion[]) {
      for (const arcada of ['superior', 'inferior'] as Arcada[]) {
        const i = PIEZAS[denticion][arcada].indexOf(p)
        if (i >= 0) return (denticion === 'temporal' ? 100 : 0) + (arcada === 'inferior' ? 50 : 0) + i
      }
    }
    return 999
  }
  return orden(a) - orden(b)
}
