package cl.dentalsys.dto;

import java.time.LocalDate;
import java.util.List;

public record DisponibilidadResponse(
        LocalDate fecha,
        int duracionMinutos,
        boolean horarioConfigurado,
        List<Bloque> bloques
) {

    public record Bloque(
            String hora,
            boolean disponible
    ) {
    }
}
