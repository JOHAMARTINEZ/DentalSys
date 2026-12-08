package cl.dentalsys.service;

import cl.dentalsys.dto.ClinicaResponse;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class ClinicaService {

    private final JdbcTemplate jdbcTemplate;

    public ClinicaService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Transactional(readOnly = true)
    public ClinicaResponse informacionPublica() {
        return new ClinicaResponse(sucursales(), equipo());
    }

    private List<ClinicaResponse.SucursalPublica> sucursales() {

        Map<Integer, List<ClinicaResponse.HorarioDia>> horarios = new LinkedHashMap<>();

        jdbcTemplate.query(
                """
                SELECT h.id_sucursal, h.dia_semana,
                       MIN(h.hora_inicio) AS apertura, MAX(h.hora_fin) AS cierre
                FROM horario_atencion h
                JOIN odontologo o ON o.id_usuario = h.id_usuario
                JOIN usuario u ON u.id_usuario = o.id_usuario
                JOIN sucursal s ON s.id_sucursal = h.id_sucursal
                WHERE h.estado = 1 AND o.estado = 1 AND u.estado = 1 AND s.estado = 1
                GROUP BY h.id_sucursal, h.dia_semana
                ORDER BY h.id_sucursal, h.dia_semana
                """,
                rs -> {
                    horarios.computeIfAbsent(rs.getInt("id_sucursal"), k -> new ArrayList<>())
                            .add(new ClinicaResponse.HorarioDia(
                                    rs.getInt("dia_semana"),
                                    rs.getTime("apertura").toLocalTime(),
                                    rs.getTime("cierre").toLocalTime()
                            ));
                }
        );

        return jdbcTemplate.query(
                "SELECT id_sucursal, nombre, direccion, telefono FROM sucursal "
                        + "WHERE estado = 1 ORDER BY id_sucursal",
                (rs, fila) -> new ClinicaResponse.SucursalPublica(
                        rs.getInt("id_sucursal"),
                        rs.getString("nombre"),
                        rs.getString("direccion"),
                        rs.getString("telefono"),
                        horarios.getOrDefault(rs.getInt("id_sucursal"), List.of())
                )
        );
    }

    private List<ClinicaResponse.Profesional> equipo() {

        Map<Integer, Map<Integer, ClinicaResponse.Atencion>> atencion = new LinkedHashMap<>();

        jdbcTemplate.query(
                """
                SELECT h.id_usuario, h.id_sucursal, s.nombre AS sucursal, h.dia_semana,
                       MIN(h.hora_inicio) AS inicio, MAX(h.hora_fin) AS fin
                FROM horario_atencion h
                JOIN odontologo o ON o.id_usuario = h.id_usuario
                JOIN usuario u ON u.id_usuario = o.id_usuario
                JOIN sucursal s ON s.id_sucursal = h.id_sucursal
                WHERE h.estado = 1 AND o.estado = 1 AND u.estado = 1 AND s.estado = 1
                GROUP BY h.id_usuario, h.id_sucursal, s.nombre, h.dia_semana
                ORDER BY h.id_usuario, h.id_sucursal, h.dia_semana
                """,
                rs -> {
                    int idSucursal = rs.getInt("id_sucursal");
                    String nombreSucursal = rs.getString("sucursal");
                    ClinicaResponse.Atencion registro = atencion
                            .computeIfAbsent(rs.getInt("id_usuario"), k -> new LinkedHashMap<>())
                            .computeIfAbsent(idSucursal, k -> new ClinicaResponse.Atencion(
                                    idSucursal, nombreSucursal, new ArrayList<>()));
                    registro.dias().add(new ClinicaResponse.HorarioDia(
                            rs.getInt("dia_semana"),
                            rs.getTime("inicio").toLocalTime(),
                            rs.getTime("fin").toLocalTime()
                    ));
                }
        );

        return jdbcTemplate.query(
                """
                SELECT o.id_usuario, u.nombres, u.apellidos, o.especialidad
                FROM odontologo o
                JOIN usuario u ON u.id_usuario = o.id_usuario
                WHERE o.estado = 1 AND u.estado = 1
                ORDER BY u.nombres, u.apellidos
                """,
                (rs, fila) -> {
                    int idUsuario = rs.getInt("id_usuario");
                    return new ClinicaResponse.Profesional(
                            idUsuario,
                            rs.getString("nombres"),
                            rs.getString("apellidos"),
                            rs.getString("especialidad"),
                            new ArrayList<>(atencion.getOrDefault(idUsuario, Map.of()).values())
                    );
                }
        );
    }
}
