package cl.dentalsys.dto;

import java.math.BigDecimal;

public record TratamientoResponse(
        Integer idTratamiento,
        String nombre,
        String descripcion,
        BigDecimal costoBase,
        boolean activo,
        long usos
) {
}
