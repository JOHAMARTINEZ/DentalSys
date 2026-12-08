package cl.dentalsys.dto;

import java.time.LocalDate;

public record FichaResponse(
        Integer idFicha,
        LocalDate fechaApertura,
        String antecedentesMedicos,
        String alergias,
        String observaciones,
        Integer idPaciente,
        String pacienteNombre,
        String rut,
        LocalDate fechaNacimiento,
        Integer edad,
        String telefono,
        String correo,
        String apoderadoNombre,
        boolean pacienteActivo
) {
}
