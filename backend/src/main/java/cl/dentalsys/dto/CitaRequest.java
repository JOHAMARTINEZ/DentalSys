package cl.dentalsys.dto;

import java.time.LocalDateTime;

public record CitaRequest(
        Integer idPaciente,
        Integer idOdontologo,
        Integer idSucursal,
        Integer idMotivo,
        LocalDateTime fechaHora,
        String comentario
) {
}
