package cl.dentalsys.dto;

import java.time.LocalDateTime;

public record BloqueoResponse(
        Integer idBloqueo,
        Integer idOdontologo,
        String odontologoNombre,
        Integer idSucursal,
        String sucursalNombre,
        LocalDateTime fechaHoraInicio,
        LocalDateTime fechaHoraFin,
        String motivo,
        long citasAfectadas
) {
}
