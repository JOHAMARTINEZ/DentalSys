package cl.dentalsys.dto;

public record FichaRequest(
        String antecedentesMedicos,
        String alergias,
        String observaciones
) {
}
