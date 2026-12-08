package cl.dentalsys.dto;

public record CambioEstadoCitaRequest(
        String estado,
        String observacion
) {
}
