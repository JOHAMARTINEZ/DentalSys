package cl.dentalsys.service;

import cl.dentalsys.dto.CambioEstadoCitaRequest;
import cl.dentalsys.dto.CitaResponse;
import cl.dentalsys.model.Cita;
import cl.dentalsys.model.EstadoCita;
import cl.dentalsys.model.Odontologo;
import cl.dentalsys.model.Rol;
import cl.dentalsys.model.Usuario;
import cl.dentalsys.repository.BloqueoAgendaRepository;
import cl.dentalsys.repository.CitaRepository;
import cl.dentalsys.repository.HorarioAtencionRepository;
import cl.dentalsys.repository.MotivoCitaRepository;
import cl.dentalsys.repository.OdontologoRepository;
import cl.dentalsys.repository.OdontologoSucursalRepository;
import cl.dentalsys.repository.PacienteRepository;
import cl.dentalsys.repository.SucursalRepository;
import cl.dentalsys.repository.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentMatchers;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CitaServiceTest {

    private static final int ID_CITA = 25;
    private static final int ID_ODONTOLOGO = 3;

    @Mock
    private CitaRepository citaRepository;
    @Mock
    private PacienteRepository pacienteRepository;
    @Mock
    private OdontologoRepository odontologoRepository;
    @Mock
    private SucursalRepository sucursalRepository;
    @Mock
    private OdontologoSucursalRepository odontologoSucursalRepository;
    @Mock
    private UsuarioRepository usuarioRepository;
    @Mock
    private MotivoCitaRepository motivoCitaRepository;
    @Mock
    private HorarioAtencionRepository horarioRepository;
    @Mock
    private BloqueoAgendaRepository bloqueoRepository;
    @Mock
    private JdbcTemplate jdbcTemplate;

    @InjectMocks
    private CitaService citaService;

    @Test
    void noSeConfirmaUnaCitaQueYaComenzo() {
        sesion("recepcion", Rol.RECEPCIONISTA, 2);
        Cita cita = cita(EstadoCita.RESERVADA, LocalDateTime.now().minusHours(1));

        assertThatThrownBy(() -> citaService.cambiarEstado(
                ID_CITA, new CambioEstadoCitaRequest("CONFIRMADA", null), "recepcion"))
                .isInstanceOfSatisfying(ResponseStatusException.class, e -> {
                    assertThat(e.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
                    assertThat(e.getReason()).contains("ya comenzó");
                });
        assertThat(cita.getEstado()).isEqualTo(EstadoCita.RESERVADA);
        verify(citaRepository, never()).save(any());
    }

    @Test
    void noSeCompletaUnaCitaQueAunNoOcurre() {
        sesion("recepcion", Rol.RECEPCIONISTA, 2);
        cita(EstadoCita.CONFIRMADA, LocalDateTime.now().plusDays(1));

        assertThatThrownBy(() -> citaService.cambiarEstado(
                ID_CITA, new CambioEstadoCitaRequest("COMPLETADA", null), "recepcion"))
                .isInstanceOfSatisfying(ResponseStatusException.class, e ->
                        assertThat(e.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST));
        verify(citaRepository, never()).save(any());
    }

    @Test
    void unaCitaCerradaNoSePuedeModificar() {
        sesion("recepcion", Rol.RECEPCIONISTA, 2);
        cita(EstadoCita.COMPLETADA, LocalDateTime.now().minusDays(2));

        assertThatThrownBy(() -> citaService.cambiarEstado(
                ID_CITA, new CambioEstadoCitaRequest("CANCELADA", "El paciente avisó"), "recepcion"))
                .isInstanceOfSatisfying(ResponseStatusException.class, e -> {
                    assertThat(e.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
                    assertThat(e.getReason()).contains("ya fue cerrada");
                });
        verify(citaRepository, never()).save(any());
    }

    @Test
    void elOdontologoNoPuedeCancelarCitas() {
        sesion("matias.fuentes", Rol.ODONTOLOGO, ID_ODONTOLOGO);
        cita(EstadoCita.RESERVADA, LocalDateTime.now().plusDays(3));

        assertThatThrownBy(() -> citaService.cambiarEstado(
                ID_CITA, new CambioEstadoCitaRequest("CANCELADA", null), "matias.fuentes"))
                .isInstanceOfSatisfying(ResponseStatusException.class, e ->
                        assertThat(e.getStatusCode()).isEqualTo(HttpStatus.FORBIDDEN));
        verify(citaRepository, never()).save(any());
    }

    @Test
    void confirmarUnaCitaFuturaGuardaElCambioYElHistorial() {
        sesion("recepcion", Rol.RECEPCIONISTA, 2);
        Cita cita = cita(EstadoCita.RESERVADA, LocalDateTime.now().plusDays(2));
        CitaResponse confirmada = respuesta("CONFIRMADA", cita.getFechaHora());
        when(jdbcTemplate.query(anyString(), ArgumentMatchers.<RowMapper<CitaResponse>>any(), eq(ID_CITA)))
                .thenReturn(List.of(confirmada));

        CitaResponse resultado = citaService.cambiarEstado(
                ID_CITA, new CambioEstadoCitaRequest("CONFIRMADA", "Confirmó por teléfono"), "recepcion");

        assertThat(resultado.estado()).isEqualTo("CONFIRMADA");
        assertThat(cita.getEstado()).isEqualTo(EstadoCita.CONFIRMADA);
        verify(citaRepository).save(cita);
        verify(jdbcTemplate).update(
                anyString(), eq(ID_CITA), eq(2), eq("RESERVADA"), eq("CONFIRMADA"), eq("Confirmó por teléfono"));
    }

    private void sesion(String username, Rol rol, int idUsuario) {
        Usuario usuario = new Usuario();
        usuario.setIdUsuario(idUsuario);
        usuario.setUsername(username);
        usuario.setRol(rol);
        usuario.setEstado(1);
        when(usuarioRepository.findByUsername(username)).thenReturn(Optional.of(usuario));
    }

    private Cita cita(EstadoCita estado, LocalDateTime fechaHora) {
        Odontologo odontologo = new Odontologo();
        odontologo.setIdUsuario(ID_ODONTOLOGO);

        Cita cita = new Cita();
        cita.setIdCita(ID_CITA);
        cita.setEstado(estado);
        cita.setFechaHora(fechaHora);
        cita.setFechaHoraFin(fechaHora.plusMinutes(30));
        cita.setOdontologo(odontologo);

        when(citaRepository.findById(ID_CITA)).thenReturn(Optional.of(cita));
        return cita;
    }

    private static CitaResponse respuesta(String estado, LocalDateTime fechaHora) {
        return new CitaResponse(
                ID_CITA, fechaHora, fechaHora.plusMinutes(30), estado, null,
                1, "Evaluación y diagnóstico", 7, "Sofía Contreras Leiva", "16.543.210-K",
                "+56 9 8123 4567", "sofia.contreras@correo.cl", ID_ODONTOLOGO, "Matías Fuentes",
                "Endodoncia", 1, "Más Dent Centro", "Av. Concha y Toro 1820, Puente Alto",
                LocalDateTime.now().minusDays(5), "Carolina Pérez", null, null
        );
    }
}
