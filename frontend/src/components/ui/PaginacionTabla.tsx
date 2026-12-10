import TablePagination from '@mui/material/TablePagination'

import type { PropsPaginacion } from './usePaginacion'

function PaginacionTabla({ opciones = [10, 25, 50], ...props }: PropsPaginacion & { opciones?: number[] }) {
  if (props.count <= opciones[0]) return null
  return (
    <TablePagination
      component="div"
      rowsPerPageOptions={opciones}
      labelRowsPerPage="Filas por página"
      labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`}
      getItemAriaLabel={(tipo) => {
        if (tipo === 'first') return 'Primera página'
        if (tipo === 'last') return 'Última página'
        if (tipo === 'next') return 'Página siguiente'
        return 'Página anterior'
      }}
      sx={{ borderTop: '1px solid', borderColor: 'divider' }}
      {...props}
    />
  )
}

export default PaginacionTabla
