package cl.dentalsys.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record EstadisticasResponse(
        LocalDateTime generadoEl,
        Kpis kpis,
        List<CitasMes> citasPorMes,
        List<IngresosMes> ingresosPorMes,
        List<TratamientoTop> tratamientos,
        List<OdontologoResumen> odontologos,
        List<SucursalResumen> sucursales,
        PresupuestosResumen presupuestos
) {

    public record Kpis(
            long citasMes,
            long citasMesAnterior,
            BigDecimal ingresosMes,
            BigDecimal ingresosMesAnterior,
            Double asistencia,
            BigDecimal ticketPromedio,
            long pacientesAtendidosMes,
            BigDecimal saldoPorCobrar
    ) {
    }

    public record CitasMes(
            String mes,
            long completadas,
            long noAsistio,
            long canceladas,
            long pendientes
    ) {
    }

    public record IngresosMes(
            String mes,
            BigDecimal efectivo,
            BigDecimal tarjeta,
            BigDecimal transferencia
    ) {
    }

    public record TratamientoTop(
            String nombre,
            long cantidad,
            BigDecimal monto
    ) {
    }

    public record OdontologoResumen(
            Integer idUsuario,
            String nombre,
            String especialidad,
            long citas,
            long completadas,
            long noAsistio,
            BigDecimal produccion
    ) {
    }

    public record SucursalResumen(
            Integer idSucursal,
            String nombre,
            long citas,
            BigDecimal ingresos
    ) {
    }

    public record PresupuestosResumen(
            long emitidos,
            long aceptados,
            long rechazados,
            long pendientes,
            long vencidos,
            BigDecimal montoAceptado
    ) {
    }
}
