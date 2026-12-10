package cl.dentalsys.dto;

import java.util.List;

public record UsuarioRequest(
        String rut,
        String nombres,
        String apellidos,
        String correo,
        String telefono,
        String username,
        String password,
        String rol,
        String especialidad,
        String numeroRegistroSalud,
        List<Integer> sucursales
) {
}
