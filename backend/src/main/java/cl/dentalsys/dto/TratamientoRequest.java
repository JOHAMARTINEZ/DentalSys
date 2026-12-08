package cl.dentalsys.dto;

import java.math.BigDecimal;

public record TratamientoRequest(
        String nombre,
        String descripcion,
        BigDecimal costoBase
) {
}
