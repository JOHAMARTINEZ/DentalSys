package cl.dentalsys.dto;

import java.time.LocalDateTime;

public record ReservaCitaPacienteRequest(
        Integer idOdontologo,
        Integer idSucursal,
        Integer idMotivo,
        LocalDateTime fechaHora,
        String motivo
) {
}
