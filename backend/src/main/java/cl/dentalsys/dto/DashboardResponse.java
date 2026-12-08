package cl.dentalsys.dto;

import java.time.LocalDateTime;
import java.util.List;

public record DashboardResponse(
        long pacientesActivos,
        long citasHoy,
        long citasPorConfirmar,
        long atencionesHoy,
        long presupuestosPendientes,
        long odontologosActivos,
        Long usuariosActivos,
        List<CitaDelDia> citasDelDia
) {

    public record CitaDelDia(
            Integer idCita,
            LocalDateTime fechaHora,
            LocalDateTime fechaHoraFin,
            String paciente,
            String odontologo,
            String sucursal,
            String tipoAtencion,
            String estado
    ) {
    }
}
