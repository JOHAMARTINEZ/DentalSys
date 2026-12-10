package cl.dentalsys.service;

import cl.dentalsys.dto.DashboardResponse;
import cl.dentalsys.dto.EstadisticasResponse;
import cl.dentalsys.model.Rol;
import cl.dentalsys.model.Usuario;
import cl.dentalsys.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.sql.Date;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class DashboardService {

    private final JdbcTemplate jdbcTemplate;
    private final UsuarioRepository usuarioRepository;

    public DashboardService(
            JdbcTemplate jdbcTemplate,
            UsuarioRepository usuarioRepository) {
        this.jdbcTemplate = jdbcTemplate;
        this.usuarioRepository = usuarioRepository;
    }

    @Transactional(readOnly = true)
    public DashboardResponse resumen(String username) {

        Usuario usuario = usuarioRepository.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Usuario no encontrado"
                ));

        boolean esOdontologo = usuario.getRol() == Rol.ODONTOLOGO;
        boolean esAdmin = usuario.getRol() == Rol.ADMIN;

        LocalDateTime inicioDia = LocalDate.now().atStartOfDay();
        LocalDateTime finDia = inicioDia.plusDays(1);
        Timestamp desde = Timestamp.valueOf(inicioDia);
        Timestamp hasta = Timestamp.valueOf(finDia);
        Timestamp ahora = Timestamp.valueOf(LocalDateTime.now());

        String filtroCita = esOdontologo ? " AND c.id_odontologo = ?" : "";
        String filtroAtencion = esOdontologo ? " AND id_odontologo = ?" : "";

        long pacientesActivos = contar(
                "SELECT COUNT(*) FROM paciente WHERE estado = 1"
        );

        long citasHoy = contar(
                "SELECT COUNT(*) FROM cita c "
                        + "WHERE c.fecha_hora >= ? AND c.fecha_hora < ? "
                        + "AND c.estado <> 'CANCELADA'" + filtroCita,
                parametros(esOdontologo, usuario.getIdUsuario(), desde, hasta)
        );

        long citasPorConfirmar = contar(
                "SELECT COUNT(*) FROM cita c "
                        + "WHERE c.fecha_hora >= ? AND c.estado = 'RESERVADA'" + filtroCita,
                parametros(esOdontologo, usuario.getIdUsuario(), ahora)
        );

        long atencionesHoy = contar(
                "SELECT COUNT(*) FROM atencion "
                        + "WHERE fecha_hora >= ? AND fecha_hora < ?" + filtroAtencion,
                parametros(esOdontologo, usuario.getIdUsuario(), desde, hasta)
        );

        long presupuestosPendientes = contar(
                "SELECT COUNT(*) FROM presupuesto WHERE estado = 'PENDIENTE'" + filtroAtencion,
                parametros(esOdontologo, usuario.getIdUsuario())
        );

        long odontologosActivos = contar(
                "SELECT COUNT(*) FROM odontologo o "
                        + "JOIN usuario u ON u.id_usuario = o.id_usuario "
                        + "WHERE u.estado = 1 AND o.estado = 1"
        );

        Long usuariosActivos = esAdmin
                ? contar("SELECT COUNT(*) FROM usuario WHERE estado = 1")
                : null;

        List<DashboardResponse.CitaDelDia> citasDelDia = jdbcTemplate.query(
                "SELECT c.id_cita, c.fecha_hora, c.fecha_hora_fin, c.estado, "
                        + "CONCAT(p.nombres, ' ', p.apellidos) AS paciente, "
                        + "CONCAT(u.nombres, ' ', u.apellidos) AS odontologo, "
                        + "s.nombre AS sucursal, "
                        + "m.nombre AS tipo_atencion "
                        + "FROM cita c "
                        + "JOIN paciente p ON p.id_paciente = c.id_paciente "
                        + "JOIN usuario u ON u.id_usuario = c.id_odontologo "
                        + "JOIN sucursal s ON s.id_sucursal = c.id_sucursal "
                        + "LEFT JOIN motivo_cita m ON m.id_motivo = c.id_motivo "
                        + "WHERE c.fecha_hora >= ? AND c.fecha_hora < ? "
                        + "AND c.estado <> 'CANCELADA'" + filtroCita
                        + " ORDER BY c.fecha_hora ASC LIMIT 12",
                (rs, fila) -> new DashboardResponse.CitaDelDia(
                        rs.getInt("id_cita"),
                        rs.getTimestamp("fecha_hora").toLocalDateTime(),
                        rs.getTimestamp("fecha_hora_fin").toLocalDateTime(),
                        rs.getString("paciente"),
                        rs.getString("odontologo"),
                        rs.getString("sucursal"),
                        rs.getString("tipo_atencion"),
                        rs.getString("estado")
                ),
                parametros(esOdontologo, usuario.getIdUsuario(), desde, hasta)
        );

        return new DashboardResponse(
                pacientesActivos,
                citasHoy,
                citasPorConfirmar,
                atencionesHoy,
                presupuestosPendientes,
                odontologosActivos,
                usuariosActivos,
                citasDelDia
        );
    }

    @Transactional(readOnly = true)
    public EstadisticasResponse estadisticas(String username) {

        Usuario usuario = usuarioRepository.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Usuario no encontrado"
                ));

        if (usuario.getRol() != Rol.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Las estadísticas están disponibles solo para administración.");
        }

        YearMonth mesActual = YearMonth.now();
        YearMonth primerMes = mesActual.minusMonths(5);
        LocalDateTime ahora = LocalDateTime.now();

        Timestamp desde = Timestamp.valueOf(primerMes.atDay(1).atStartOfDay());
        Timestamp hasta = Timestamp.valueOf(mesActual.plusMonths(1).atDay(1).atStartOfDay());
        Timestamp inicioMes = Timestamp.valueOf(mesActual.atDay(1).atStartOfDay());
        Timestamp inicioMesAnterior = Timestamp.valueOf(mesActual.minusMonths(1).atDay(1).atStartOfDay());

        List<String> meses = new ArrayList<>();
        for (int i = 0; i < 6; i++) {
            meses.add(primerMes.plusMonths(i).toString());
        }

        return new EstadisticasResponse(
                ahora,
                kpis(inicioMes, inicioMesAnterior, hasta, ahora),
                citasPorMes(meses, desde, hasta),
                ingresosPorMes(meses, desde, hasta),
                tratamientosTop(desde, hasta),
                resumenOdontologos(desde, hasta),
                resumenSucursales(desde, hasta),
                resumenPresupuestos(primerMes, mesActual)
        );
    }

    private EstadisticasResponse.Kpis kpis(
            Timestamp inicioMes,
            Timestamp inicioMesAnterior,
            Timestamp hasta,
            LocalDateTime ahora) {

        long citasMes = contar(
                "SELECT COUNT(*) FROM cita WHERE estado <> 'CANCELADA' AND fecha_hora >= ? AND fecha_hora < ?",
                inicioMes, hasta);

        long citasMesAnterior = contar(
                "SELECT COUNT(*) FROM cita WHERE estado <> 'CANCELADA' AND fecha_hora >= ? AND fecha_hora < ?",
                inicioMesAnterior, inicioMes);

        BigDecimal ingresosMes = sumar(
                "SELECT COALESCE(SUM(monto), 0) FROM pago WHERE estado = 'PAGADO' AND fecha_hora >= ? AND fecha_hora < ?",
                inicioMes, hasta);

        BigDecimal ingresosMesAnterior = sumar(
                "SELECT COALESCE(SUM(monto), 0) FROM pago WHERE estado = 'PAGADO' AND fecha_hora >= ? AND fecha_hora < ?",
                inicioMesAnterior, inicioMes);

        long pagosMes = contar(
                "SELECT COUNT(*) FROM pago WHERE estado = 'PAGADO' AND fecha_hora >= ? AND fecha_hora < ?",
                inicioMes, hasta);

        long[] asistencia = new long[2];
        jdbcTemplate.query(
                "SELECT COALESCE(SUM(estado = 'COMPLETADA'), 0) AS completadas, "
                        + "COALESCE(SUM(estado = 'NO_ASISTIO'), 0) AS no_asistio "
                        + "FROM cita WHERE fecha_hora >= ? AND fecha_hora < ?",
                rs -> {
                    asistencia[0] = rs.getLong("completadas");
                    asistencia[1] = rs.getLong("no_asistio");
                },
                Timestamp.valueOf(ahora.minusDays(90)),
                Timestamp.valueOf(ahora)
        );

        long cerradas = asistencia[0] + asistencia[1];
        Double porcentajeAsistencia = cerradas == 0
                ? null
                : Math.round(asistencia[0] * 1000.0 / cerradas) / 10.0;

        long pacientesAtendidos = contar(
                "SELECT COUNT(DISTINCT f.id_paciente) FROM atencion a "
                        + "JOIN ficha_clinica f ON f.id_ficha = a.id_ficha "
                        + "WHERE a.estado = 'CERRADA' AND a.fecha_hora >= ? AND a.fecha_hora < ?",
                inicioMes, hasta);

        BigDecimal saldoPresupuestos = sumar(
                "SELECT COALESCE(SUM(saldo_pendiente), 0) FROM vw_saldo_presupuesto "
                        + "WHERE estado_presupuesto = 'ACEPTADO' AND saldo_pendiente > 0");

        BigDecimal saldoAtenciones = sumar(
                """
                SELECT COALESCE(SUM(x.total - x.pagado), 0)
                FROM (
                    SELECT COALESCE((SELECT SUM(t.cantidad * t.costo_aplicado)
                                     FROM atencion_tratamiento t WHERE t.id_atencion = a.id_atencion), 0) AS total,
                           COALESCE((SELECT SUM(pg.monto) FROM pago pg
                                     WHERE pg.id_atencion = a.id_atencion AND pg.estado = 'PAGADO'), 0) AS pagado
                    FROM atencion a
                    WHERE a.estado = 'CERRADA'
                ) x
                WHERE x.total - x.pagado > 0
                """);

        BigDecimal ticket = pagosMes == 0
                ? BigDecimal.ZERO
                : ingresosMes.divide(BigDecimal.valueOf(pagosMes), 0, RoundingMode.HALF_UP);

        return new EstadisticasResponse.Kpis(
                citasMes,
                citasMesAnterior,
                ingresosMes,
                ingresosMesAnterior,
                porcentajeAsistencia,
                ticket,
                pacientesAtendidos,
                saldoPresupuestos.add(saldoAtenciones)
        );
    }

    private List<EstadisticasResponse.CitasMes> citasPorMes(
            List<String> meses,
            Timestamp desde,
            Timestamp hasta) {

        Map<String, long[]> conteo = new LinkedHashMap<>();
        meses.forEach(mes -> conteo.put(mes, new long[4]));

        jdbcTemplate.query(
                "SELECT DATE_FORMAT(fecha_hora, '%Y-%m') AS mes, estado, COUNT(*) AS total "
                        + "FROM cita WHERE fecha_hora >= ? AND fecha_hora < ? "
                        + "GROUP BY mes, estado",
                rs -> {
                    long[] fila = conteo.get(rs.getString("mes"));
                    if (fila == null) {
                        return;
                    }
                    long total = rs.getLong("total");
                    switch (rs.getString("estado")) {
                        case "COMPLETADA" -> fila[0] += total;
                        case "NO_ASISTIO" -> fila[1] += total;
                        case "CANCELADA" -> fila[2] += total;
                        default -> fila[3] += total;
                    }
                },
                desde,
                hasta
        );

        return conteo.entrySet().stream()
                .map(e -> new EstadisticasResponse.CitasMes(
                        e.getKey(), e.getValue()[0], e.getValue()[1], e.getValue()[2], e.getValue()[3]))
                .toList();
    }

    private List<EstadisticasResponse.IngresosMes> ingresosPorMes(
            List<String> meses,
            Timestamp desde,
            Timestamp hasta) {

        Map<String, BigDecimal[]> montos = new LinkedHashMap<>();
        meses.forEach(mes -> montos.put(mes, new BigDecimal[]{BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO}));

        jdbcTemplate.query(
                "SELECT DATE_FORMAT(fecha_hora, '%Y-%m') AS mes, medio_pago, SUM(monto) AS total "
                        + "FROM pago WHERE estado = 'PAGADO' AND fecha_hora >= ? AND fecha_hora < ? "
                        + "GROUP BY mes, medio_pago",
                rs -> {
                    BigDecimal[] fila = montos.get(rs.getString("mes"));
                    if (fila == null) {
                        return;
                    }
                    int indice = switch (rs.getString("medio_pago")) {
                        case "EFECTIVO" -> 0;
                        case "TARJETA" -> 1;
                        default -> 2;
                    };
                    fila[indice] = fila[indice].add(rs.getBigDecimal("total"));
                },
                desde,
                hasta
        );

        return montos.entrySet().stream()
                .map(e -> new EstadisticasResponse.IngresosMes(
                        e.getKey(), e.getValue()[0], e.getValue()[1], e.getValue()[2]))
                .toList();
    }

    private List<EstadisticasResponse.TratamientoTop> tratamientosTop(Timestamp desde, Timestamp hasta) {
        return jdbcTemplate.query(
                """
                SELECT t.nombre, SUM(at.cantidad) AS cantidad, SUM(at.cantidad * at.costo_aplicado) AS monto
                FROM atencion_tratamiento at
                JOIN atencion a ON a.id_atencion = at.id_atencion
                JOIN tratamiento t ON t.id_tratamiento = at.id_tratamiento
                WHERE a.estado = 'CERRADA' AND a.fecha_hora >= ? AND a.fecha_hora < ?
                GROUP BY t.id_tratamiento, t.nombre
                ORDER BY cantidad DESC, monto DESC
                LIMIT 8
                """,
                (rs, fila) -> new EstadisticasResponse.TratamientoTop(
                        rs.getString("nombre"),
                        rs.getLong("cantidad"),
                        rs.getBigDecimal("monto")
                ),
                desde,
                hasta
        );
    }

    private List<EstadisticasResponse.OdontologoResumen> resumenOdontologos(Timestamp desde, Timestamp hasta) {

        Map<Integer, BigDecimal> produccion = new LinkedHashMap<>();
        jdbcTemplate.query(
                """
                SELECT a.id_odontologo, SUM(at.cantidad * at.costo_aplicado) AS total
                FROM atencion a
                JOIN atencion_tratamiento at ON at.id_atencion = a.id_atencion
                WHERE a.estado = 'CERRADA' AND a.fecha_hora >= ? AND a.fecha_hora < ?
                GROUP BY a.id_odontologo
                """,
                rs -> {
                    produccion.put(rs.getInt("id_odontologo"), rs.getBigDecimal("total"));
                },
                desde,
                hasta
        );

        return jdbcTemplate.query(
                """
                SELECT o.id_usuario, CONCAT(u.nombres, ' ', u.apellidos) AS nombre, o.especialidad,
                       COUNT(c.id_cita) AS citas,
                       COALESCE(SUM(c.estado = 'COMPLETADA'), 0) AS completadas,
                       COALESCE(SUM(c.estado = 'NO_ASISTIO'), 0) AS no_asistio
                FROM odontologo o
                JOIN usuario u ON u.id_usuario = o.id_usuario
                LEFT JOIN cita c ON c.id_odontologo = o.id_usuario
                     AND c.estado <> 'CANCELADA' AND c.fecha_hora >= ? AND c.fecha_hora < ?
                WHERE u.estado = 1
                GROUP BY o.id_usuario, u.nombres, u.apellidos, o.especialidad
                ORDER BY citas DESC, nombre
                """,
                (rs, fila) -> new EstadisticasResponse.OdontologoResumen(
                        rs.getInt("id_usuario"),
                        rs.getString("nombre"),
                        rs.getString("especialidad"),
                        rs.getLong("citas"),
                        rs.getLong("completadas"),
                        rs.getLong("no_asistio"),
                        produccion.getOrDefault(rs.getInt("id_usuario"), BigDecimal.ZERO)
                ),
                desde,
                hasta
        );
    }

    private List<EstadisticasResponse.SucursalResumen> resumenSucursales(Timestamp desde, Timestamp hasta) {

        Map<Integer, BigDecimal> ingresos = new LinkedHashMap<>();
        jdbcTemplate.query(
                """
                SELECT COALESCE(a.id_sucursal, pr.id_sucursal) AS suc, SUM(pg.monto) AS total
                FROM pago pg
                LEFT JOIN atencion a ON a.id_atencion = pg.id_atencion
                LEFT JOIN presupuesto pr ON pr.id_presupuesto = pg.id_presupuesto
                WHERE pg.estado = 'PAGADO' AND pg.fecha_hora >= ? AND pg.fecha_hora < ?
                GROUP BY suc
                """,
                rs -> {
                    ingresos.put(rs.getInt("suc"), rs.getBigDecimal("total"));
                },
                desde,
                hasta
        );

        return jdbcTemplate.query(
                """
                SELECT s.id_sucursal, s.nombre,
                       (SELECT COUNT(*) FROM cita c
                        WHERE c.id_sucursal = s.id_sucursal AND c.estado <> 'CANCELADA'
                          AND c.fecha_hora >= ? AND c.fecha_hora < ?) AS citas
                FROM sucursal s
                WHERE s.estado = 1
                ORDER BY s.id_sucursal
                """,
                (rs, fila) -> new EstadisticasResponse.SucursalResumen(
                        rs.getInt("id_sucursal"),
                        rs.getString("nombre"),
                        rs.getLong("citas"),
                        ingresos.getOrDefault(rs.getInt("id_sucursal"), BigDecimal.ZERO)
                ),
                desde,
                hasta
        );
    }

    private EstadisticasResponse.PresupuestosResumen resumenPresupuestos(YearMonth primerMes, YearMonth mesActual) {

        Map<String, Long> cantidades = new LinkedHashMap<>();
        BigDecimal[] aceptado = {BigDecimal.ZERO};

        jdbcTemplate.query(
                "SELECT estado, COUNT(*) AS total, COALESCE(SUM(monto_total), 0) AS monto "
                        + "FROM presupuesto WHERE fecha_emision >= ? AND fecha_emision < ? "
                        + "GROUP BY estado",
                rs -> {
                    cantidades.put(rs.getString("estado"), rs.getLong("total"));
                    if ("ACEPTADO".equals(rs.getString("estado"))) {
                        aceptado[0] = rs.getBigDecimal("monto");
                    }
                },
                Date.valueOf(primerMes.atDay(1)),
                Date.valueOf(mesActual.plusMonths(1).atDay(1))
        );

        long emitidos = cantidades.values().stream().mapToLong(Long::longValue).sum();

        return new EstadisticasResponse.PresupuestosResumen(
                emitidos,
                cantidades.getOrDefault("ACEPTADO", 0L),
                cantidades.getOrDefault("RECHAZADO", 0L),
                cantidades.getOrDefault("PENDIENTE", 0L),
                cantidades.getOrDefault("VENCIDO", 0L),
                aceptado[0]
        );
    }

    private BigDecimal sumar(String sql, Object... parametros) {
        BigDecimal total = jdbcTemplate.queryForObject(sql, BigDecimal.class, parametros);
        return total == null ? BigDecimal.ZERO : total;
    }

    private long contar(String sql, Object... parametros) {
        Long total = jdbcTemplate.queryForObject(sql, Long.class, parametros);
        return total == null ? 0 : total;
    }

    private Object[] parametros(
            boolean esOdontologo,
            Integer idOdontologo,
            Object... base) {

        List<Object> lista = new ArrayList<>(List.of(base));

        if (esOdontologo) {
            lista.add(idOdontologo);
        }

        return lista.toArray();
    }
}
