package cl.dentalsys.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PortalResumenResponse(
        String nombres,
        String apellidos,
        CitaResponse proximaCita,
        long citasProximas,
        long presupuestosPorResponder,
        BigDecimal saldoPendiente,
        LocalDateTime ultimaAtencion,
        long atencionesCerradas
) {
}
