package cl.dentalsys.repository;

import cl.dentalsys.model.Cita;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface CitaRepository extends JpaRepository<Cita, Integer> {

    @Query("""
            SELECT COUNT(c)
            FROM Cita c
            WHERE c.odontologo.idUsuario = :idOdontologo
              AND c.estado <> cl.dentalsys.model.EstadoCita.CANCELADA
              AND c.fechaHora < :fin
              AND c.fechaHoraFin > :inicio
              AND c.idCita <> :excluir
            """)
    long contarCrucesOdontologo(
            @Param("idOdontologo") Integer idOdontologo,
            @Param("inicio") LocalDateTime inicio,
            @Param("fin") LocalDateTime fin,
            @Param("excluir") Integer excluir
    );

    @Query("""
            SELECT COUNT(c)
            FROM Cita c
            WHERE c.paciente.idPaciente = :idPaciente
              AND c.estado <> cl.dentalsys.model.EstadoCita.CANCELADA
              AND c.fechaHora < :fin
              AND c.fechaHoraFin > :inicio
              AND c.idCita <> :excluir
            """)
    long contarCrucesPaciente(
            @Param("idPaciente") Integer idPaciente,
            @Param("inicio") LocalDateTime inicio,
            @Param("fin") LocalDateTime fin,
            @Param("excluir") Integer excluir
    );

    @Query("""
            SELECT c
            FROM Cita c
            WHERE c.odontologo.idUsuario = :idOdontologo
              AND c.estado <> cl.dentalsys.model.EstadoCita.CANCELADA
              AND c.fechaHora < :hasta
              AND c.fechaHoraFin > :desde
            """)
    List<Cita> ocupadasEnPeriodo(
            @Param("idOdontologo") Integer idOdontologo,
            @Param("desde") LocalDateTime desde,
            @Param("hasta") LocalDateTime hasta
    );
}
