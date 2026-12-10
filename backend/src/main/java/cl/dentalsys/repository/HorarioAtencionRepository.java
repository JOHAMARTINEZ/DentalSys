package cl.dentalsys.repository;

import cl.dentalsys.model.HorarioAtencion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HorarioAtencionRepository extends JpaRepository<HorarioAtencion, Integer> {

    List<HorarioAtencion> findByIdOdontologoOrderByDiaSemanaAscHoraInicioAsc(Integer idOdontologo);

    List<HorarioAtencion> findAllByOrderByIdOdontologoAscDiaSemanaAscHoraInicioAsc();

    List<HorarioAtencion> findByIdOdontologoAndDiaSemanaAndEstadoTrue(
            Integer idOdontologo,
            Integer diaSemana
    );

    boolean existsByIdOdontologoAndEstadoTrue(Integer idOdontologo);
}
