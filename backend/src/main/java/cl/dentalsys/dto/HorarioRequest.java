package cl.dentalsys.dto;

import java.time.LocalTime;

public record HorarioRequest(
        Integer idOdontologo,
        Integer idSucursal,
        Integer diaSemana,
        LocalTime horaInicio,
        LocalTime horaFin
) {
}
