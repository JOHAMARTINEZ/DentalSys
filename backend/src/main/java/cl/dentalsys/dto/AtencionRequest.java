package cl.dentalsys.dto;

import java.math.BigDecimal;
import java.util.List;

public record AtencionRequest(
        Integer idCita,
        Integer idPaciente,
        Integer idSucursal,
        String diagnostico,
        String observaciones,
        String indicaciones,
        List<TratamientoAplicado> tratamientos
) {

    public record TratamientoAplicado(
            Integer idTratamiento,
            Integer cantidad,
            BigDecimal costoAplicado,
            List<PiezaDental> piezas
    ) {
    }

    public record PiezaDental(
            String pieza,
            String superficies,
            String observacion
    ) {
    }
}
