package cl.dentalsys.dto;

import java.time.LocalDateTime;

public record BloqueoRequest(
        Integer idOdontologo,
        Integer idSucursal,
        LocalDateTime fechaHoraInicio,
        LocalDateTime fechaHoraFin,
        String motivo
) {
}
