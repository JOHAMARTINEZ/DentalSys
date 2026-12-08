package cl.dentalsys.dto;

import java.time.LocalDate;
import java.util.List;

public record PresupuestoRequest(
        Integer idPaciente,
        Integer idSucursal,
        LocalDate fechaVencimiento,
        List<AtencionRequest.TratamientoAplicado> tratamientos
) {
}
