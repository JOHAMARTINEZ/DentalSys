package cl.dentalsys.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PendientePagoResponse(
        String tipo,
        Integer id,
        String descripcion,
        LocalDateTime fecha,
        BigDecimal total,
        BigDecimal pagado,
        BigDecimal saldo
) {
}
