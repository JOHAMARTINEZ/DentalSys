import { useEffect, useMemo, useState } from 'react'
import type { ChangeEvent } from 'react'

export interface PropsPaginacion {
  count: number
  page: number
  rowsPerPage: number
  onPageChange: (evento: unknown, pagina: number) => void
  onRowsPerPageChange: (evento: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
}

export function usePaginacion<T>(lista: T[], clave = '', porPaginaInicial = 10) {
  const [pagina, setPagina] = useState(0)
  const [porPagina, setPorPagina] = useState(porPaginaInicial)

  useEffect(() => {
    setPagina(0)
  }, [clave])

  const total = lista.length
  const ultima = Math.max(0, Math.ceil(total / porPagina) - 1)
  const actual = Math.min(pagina, ultima)

  const visibles = useMemo(
    () => lista.slice(actual * porPagina, actual * porPagina + porPagina),
    [lista, actual, porPagina],
  )

  const props: PropsPaginacion = {
    count: total,
    page: actual,
    rowsPerPage: porPagina,
    onPageChange: (_evento, nueva) => setPagina(nueva),
    onRowsPerPageChange: (evento) => {
      setPorPagina(Number(evento.target.value))
      setPagina(0)
    },
  }

  return { visibles, props }
}
