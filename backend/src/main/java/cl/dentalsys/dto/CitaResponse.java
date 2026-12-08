package cl.dentalsys.dto;

import java.time.LocalDateTime;

public record CitaResponse(
        Integer idCita,
        LocalDateTime fechaHora,
        LocalDateTime fechaHoraFin,
        String estado,
        String comentario,
        Integer idMotivo,
        String tipoAtencion,
        Integer idPaciente,
        String pacienteNombre,
        String pacienteRut,
        String pacienteTelefono,
        String pacienteCorreo,
        Integer idOdontologo,
        String odontologoNombre,
        String especialidad,
        Integer idSucursal,
        String sucursalNombre,
        String sucursalDireccion,
        LocalDateTime fechaCreacion,
        String creadaPor,
        Integer idAtencion,
        String estadoAtencion
) {
}
