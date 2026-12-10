import type { MouseEvent } from 'react'

import {
  ALTO_INFERIOR,
  ALTO_SUPERIOR,
  FORMAS,
  REGIONES,
  caraDeRegion,
  esSuperior,
  regionDeCara,
  tipoForma,
} from './geometria'
import type { Region } from './geometria'
import { COLOR_ESTADO, COLOR_SUAVE } from './registros'
import type { RegistroPieza } from './registros'

const FUENTE_SVG = '"Plus Jakarta Sans Variable", "Segoe UI", system-ui, sans-serif'

interface DibujoPiezaProps {
  pieza: string
  registros: RegistroPieza[]
  ausente: boolean
  seleccionada?: boolean
  colorSeleccion?: string
  fondoSeleccion?: string
  carasMarcadas?: string[]
  colorMarca?: string
  onCara?: (cara: string) => void
  tenue?: boolean
}

function DibujoPieza({
  pieza,
  registros,
  ausente,
  seleccionada = false,
  colorSeleccion = '#2563eb',
  fondoSeleccion = '#eef4ff',
  carasMarcadas = [],
  colorMarca = '#2563eb',
  onCara,
  tenue = false,
}: DibujoPiezaProps) {
  const superior = esSuperior(pieza)
  const forma = FORMAS[tipoForma(pieza)]
  const alto = superior ? ALTO_SUPERIOR : ALTO_INFERIOR
  const yNumero = superior ? 11 : 93
  const ySilueta = superior ? 16 : 38
  const yCaja = superior ? 20 : -32
  const volteo = superior ? undefined : 'translate(0 36) scale(1 -1)'
  const opacidadMarcas = tenue ? 0.45 : 1

  const marcasSilueta = registros.flatMap((r) => {
    const color = COLOR_ESTADO[r.estado]
    const suave = COLOR_SUAVE[r.estado]
    switch (r.tipo) {
      case 'endodoncia':
        return forma.conductos.map(([x1, y1, x2, y2], i) => (
          <path key={`${r.clave}-c${i}`} d={`M${x1} ${y1}L${x2} ${y2}`} stroke={color} strokeWidth={2.4} strokeLinecap="round" />
        ))
      case 'corona':
        return [<path key={r.clave} d={forma.corona} fill={suave} stroke={color} strokeWidth={1.8} />]
      case 'espiga':
        return [
          <path key={`${r.clave}-a`} d="M20 7V23" stroke={color} strokeWidth={3} strokeLinecap="round" />,
          <path key={`${r.clave}-b`} d="M16.5 22.5h7l-1 5h-5z" fill={suave} stroke={color} strokeWidth={1.2} strokeLinejoin="round" />,
        ]
      default:
        return []
    }
  })

  const implantes = registros.filter((r) => r.tipo === 'implante').map((r) => {
    const color = COLOR_ESTADO[r.estado]
    return (
      <g key={r.clave}>
        <path d="M16.6 3.5h6.8l-.9 16h-5z" fill={COLOR_SUAVE[r.estado]} stroke={color} strokeWidth={1.3} strokeLinejoin="round" />
        <path d="M16.2 7.5h7.6M16.4 11h7.2M16.7 14.5h6.6" stroke={color} strokeWidth={1.1} strokeLinecap="round" />
        <path d="M15.5 19.5h9" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
      </g>
    )
  })

  const marcasCaja = registros.flatMap((r) => {
    const color = COLOR_ESTADO[r.estado]
    switch (r.tipo) {
      case 'restauracion':
        return r.caras.map((cara) => (
          <path key={`${r.clave}-${cara}`} d={REGIONES[regionDeCara(pieza, cara)]} fill={color} fillOpacity={0.88} stroke="#fff" strokeWidth={0.8} />
        ))
      case 'sellante':
        return [
          <text key={r.clave} x={20} y={56.2} textAnchor="middle" fontSize={10} fontWeight={800} fill={color} fontFamily={FUENTE_SVG}>
            S
          </text>,
        ]
      case 'corona':
        return [<circle key={r.clave} cx={20} cy={52} r={17} fill="none" stroke={color} strokeWidth={1.8} />]
      default:
        return []
    }
  })

  const exodoncias = registros.filter((r) => r.tipo === 'exodoncia').map((r) => {
    const yA = superior ? 18 : 6
    const yB = superior ? 86 : 72
    return (
      <path
        key={r.clave}
        d={`M8 ${yA}L32 ${yB}M32 ${yA}L8 ${yB}`}
        stroke={COLOR_ESTADO[r.estado]}
        strokeWidth={2.4}
        strokeLinecap="round"
        opacity={0.9}
      />
    )
  })

  const otros = registros.filter((r) => r.tipo === 'otro')
  const colorOtro = otros.length > 0 ? COLOR_ESTADO[otros.some((r) => r.estado === 'planificado') ? 'planificado' : 'realizado'] : null

  const clicCara = (region: Region) => (evento: MouseEvent) => {
    if (!onCara) return
    evento.stopPropagation()
    onCara(caraDeRegion(pieza, region))
  }

  return (
    <>
      <rect className="md-hover" x={1} y={0} width={38} height={alto} rx={10} fill="#f2f6fc" stroke="#c7d4e8" strokeWidth={1} />
      {seleccionada && (
        <rect className="md-seleccion" x={1} y={0} width={38} height={alto} rx={10} fill={fondoSeleccion} stroke={colorSeleccion} strokeWidth={1.6} />
      )}

      <g transform={`translate(0 ${ySilueta})`}>
        <g transform={volteo}>
          <g opacity={ausente ? 0.22 : 1}>
            <path d={forma.contorno} fill="#fff" stroke="#9aabc4" strokeWidth={1.1} />
            <path d={forma.corona} fill="#f3f6fb" />
            <path d={forma.contorno} fill="none" stroke="#9aabc4" strokeWidth={1.1} />
          </g>
          <g opacity={(ausente ? 0.5 : 1) * opacidadMarcas}>{marcasSilueta}</g>
          <g opacity={opacidadMarcas}>{implantes}</g>
        </g>
      </g>

      <g transform={`translate(0 ${yCaja})`}>
        <g opacity={ausente ? 0.35 : 1}>
          {(Object.keys(REGIONES) as Region[]).map((region) => {
            const marcada = carasMarcadas.includes(caraDeRegion(pieza, region))
            return (
              <path
                key={region}
                className={onCara ? 'md-cara' : undefined}
                d={REGIONES[region]}
                fill="#fff"
                stroke="#b6c3d6"
                strokeWidth={1}
                style={marcada ? { fill: colorMarca } : undefined}
                onClick={onCara ? clicCara(region) : undefined}
              />
            )
          })}
        </g>
        <g opacity={(ausente ? 0.5 : 1) * opacidadMarcas} pointerEvents="none">{marcasCaja}</g>
      </g>

      <g opacity={opacidadMarcas} pointerEvents="none">{exodoncias}</g>

      {colorOtro && (
        <circle cx={33} cy={superior ? 7.5 : 89.5} r={2.6} fill={colorOtro} opacity={opacidadMarcas} />
      )}

      <text
        x={20}
        y={yNumero}
        textAnchor="middle"
        fontSize={11.5}
        fontWeight={800}
        fill={seleccionada ? colorSeleccion : '#64748b'}
        fontFamily={FUENTE_SVG}
        pointerEvents="none"
      >
        {pieza}
      </text>
    </>
  )
}

export default DibujoPieza
