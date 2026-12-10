package cl.dentalsys.dto;

import java.time.LocalDateTime;

public record ReprogramarCitaRequest(
        LocalDateTime fechaHora,
        Integer idOdontologo,
        Integer idSucursal,
        String observacion
) {
}
