package cl.dentalsys.dto;

public record NotificacionesRequest(
        boolean emailHabilitado,
        boolean whatsappHabilitado,
        String canalPreferido
) {
}
