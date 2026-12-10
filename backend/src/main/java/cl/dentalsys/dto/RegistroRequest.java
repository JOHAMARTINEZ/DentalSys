package cl.dentalsys.dto;

import java.time.LocalDate;

public record RegistroRequest(
        String rut,
        String nombres,
        String apellidos,
        LocalDate fechaNacimiento,
        String telefono,
        String correo,
        String username,
        String password
) {
}
