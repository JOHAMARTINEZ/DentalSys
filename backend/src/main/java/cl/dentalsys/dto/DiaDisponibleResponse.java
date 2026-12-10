package cl.dentalsys.dto;

import java.time.LocalDate;

public record DiaDisponibleResponse(
        LocalDate fecha,
        int horasLibres,
        String primeraHora
) {
}
