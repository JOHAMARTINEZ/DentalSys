package cl.dentalsys.dto;

import java.time.LocalDateTime;

public record HistorialCitaResponse(
        Integer idHistorial,
        String estadoAnterior,
        String estadoNuevo,
        LocalDateTime fechaCambio,
        String usuario,
        String observacion
) {
}
