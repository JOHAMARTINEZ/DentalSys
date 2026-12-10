package cl.dentalsys.dto;

import java.time.LocalDate;

public record PacienteRequest(
        String rut,
        String nombres,
        String apellidos,
        LocalDate fechaNacimiento,
        String telefono,
        String correo,
        String direccion,
        String apoderadoNombre,
        String apoderadoRut,
        String apoderadoTelefono
) {
}
