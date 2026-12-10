package cl.dentalsys.dto;

import java.time.LocalTime;
import java.util.List;

public record ClinicaResponse(
        List<SucursalPublica> sucursales,
        List<Profesional> equipo
) {

    public record SucursalPublica(
            Integer idSucursal,
            String nombre,
            String direccion,
            String telefono,
            List<HorarioDia> horario
    ) {
    }

    public record HorarioDia(
            int diaSemana,
            LocalTime apertura,
            LocalTime cierre
    ) {
    }

    public record Profesional(
            Integer idUsuario,
            String nombres,
            String apellidos,
            String especialidad,
            List<Atencion> atencion
    ) {
    }

    public record Atencion(
            Integer idSucursal,
            String sucursal,
            List<HorarioDia> dias
    ) {
    }
}
