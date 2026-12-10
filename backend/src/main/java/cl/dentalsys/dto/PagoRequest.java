package cl.dentalsys.dto;

import java.math.BigDecimal;

public record PagoRequest(
        Integer idPresupuesto,
        Integer idAtencion,
        BigDecimal monto,
        String medioPago,
        String observacion
) {
}
