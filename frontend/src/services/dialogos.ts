type MotivoCierre = 'backdropClick' | 'escapeKeyDown'

interface OpcionesCierre {
  escape?: boolean
  bloqueado?: boolean
}

export function alCerrar(cerrar: () => void, opciones: OpcionesCierre = {}) {
  return (_evento: unknown, motivo?: MotivoCierre) => {
    if (opciones.bloqueado) return
    if (motivo === 'backdropClick') return
    if (motivo === 'escapeKeyDown' && !opciones.escape) return
    cerrar()
  }
}
