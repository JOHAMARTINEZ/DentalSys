package cl.dentalsys.service;

import cl.dentalsys.dto.HorarioRequest;
import cl.dentalsys.dto.HorarioResponse;
import cl.dentalsys.model.HorarioAtencion;
import cl.dentalsys.model.Odontologo;
import cl.dentalsys.model.Sucursal;
import cl.dentalsys.repository.BloqueoAgendaRepository;
import cl.dentalsys.repository.HorarioAtencionRepository;
import cl.dentalsys.repository.OdontologoRepository;
import cl.dentalsys.repository.OdontologoSucursalRepository;
import cl.dentalsys.repository.SucursalRepository;
import cl.dentalsys.repository.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class HorarioServiceTest {

    private static final int ODONTOLOGO = 3;
    private static final int CENTRO = 1;
    private static final int TOBALABA = 2;
    private static final int LUNES = 1;

    @Mock
    private HorarioAtencionRepository horarioRepository;
    @Mock
    private BloqueoAgendaRepository bloqueoRepository;
    @Mock
    private OdontologoRepository odontologoRepository;
    @Mock
    private OdontologoSucursalRepository odontologoSucursalRepository;
    @Mock
    private SucursalRepository sucursalRepository;
    @Mock
    private UsuarioRepository usuarioRepository;
    @Mock
    private JdbcTemplate jdbcTemplate;

    @InjectMocks
    private HorarioService horarioService;

    @Test
    void rechazaUnTramoQueSeCruzaConOtraSucursalElMismoDia() {
        atiendeEn(CENTRO, TOBALABA);
        when(horarioRepository.findByIdOdontologoAndDiaSemanaAndEstadoTrue(ODONTOLOGO, LUNES))
                .thenReturn(List.of(tramo(10, CENTRO, "09:00", "13:00")));

        HorarioRequest solicitud = new HorarioRequest(
                ODONTOLOGO, TOBALABA, LUNES, LocalTime.of(12, 0), LocalTime.of(16, 0));

        assertThatThrownBy(() -> horarioService.crearHorario(solicitud))
                .isInstanceOfSatisfying(ResponseStatusException.class, e ->
                        assertThat(e.getStatusCode()).isEqualTo(HttpStatus.CONFLICT));
        verify(horarioRepository, never()).save(any());
    }

    @Test
    void permiteAtenderEnOtraSucursalSiLosTramosNoSeCruzan() {
        atiendeEn(TOBALABA);
        when(horarioRepository.findByIdOdontologoAndDiaSemanaAndEstadoTrue(ODONTOLOGO, LUNES))
                .thenReturn(List.of(tramo(10, CENTRO, "09:00", "13:00")));

        HorarioResponse respuesta = horarioService.crearHorario(new HorarioRequest(
                ODONTOLOGO, TOBALABA, LUNES, LocalTime.of(14, 0), LocalTime.of(18, 0)));

        verify(horarioRepository).save(any(HorarioAtencion.class));
        assertThat(respuesta.idSucursal()).isEqualTo(TOBALABA);
        assertThat(respuesta.horaInicio()).isEqualTo(LocalTime.of(14, 0));
        assertThat(respuesta.horaFin()).isEqualTo(LocalTime.of(18, 0));
    }

    @Test
    void rechazaHorasQueNoSonEnPuntoNiYMedia() {
        HorarioRequest solicitud = new HorarioRequest(
                ODONTOLOGO, CENTRO, LUNES, LocalTime.of(9, 15), LocalTime.of(13, 0));

        assertThatThrownBy(() -> horarioService.crearHorario(solicitud))
                .isInstanceOfSatisfying(ResponseStatusException.class, e ->
                        assertThat(e.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST));
    }

    @Test
    void rechazaUnTerminoAnteriorAlInicio() {
        HorarioRequest solicitud = new HorarioRequest(
                ODONTOLOGO, CENTRO, LUNES, LocalTime.of(14, 0), LocalTime.of(10, 0));

        assertThatThrownBy(() -> horarioService.crearHorario(solicitud))
                .isInstanceOfSatisfying(ResponseStatusException.class, e ->
                        assertThat(e.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST));
    }

    @Test
    void rechazaUnaSucursalDondeElOdontologoNoAtiende() {
        when(odontologoRepository.findById(ODONTOLOGO)).thenReturn(Optional.of(new Odontologo()));
        when(sucursalRepository.findById(TOBALABA)).thenReturn(Optional.of(new Sucursal()));
        when(odontologoSucursalRepository.existsByIdUsuarioAndIdSucursal(ODONTOLOGO, TOBALABA))
                .thenReturn(false);

        HorarioRequest solicitud = new HorarioRequest(
                ODONTOLOGO, TOBALABA, LUNES, LocalTime.of(9, 0), LocalTime.of(13, 0));

        assertThatThrownBy(() -> horarioService.crearHorario(solicitud))
                .isInstanceOfSatisfying(ResponseStatusException.class, e ->
                        assertThat(e.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST));
        verify(horarioRepository, never()).save(any());
    }

    private void atiendeEn(int... sucursales) {
        when(odontologoRepository.findById(ODONTOLOGO)).thenReturn(Optional.of(new Odontologo()));
        int destino = sucursales[sucursales.length - 1];
        when(sucursalRepository.findById(destino)).thenReturn(Optional.of(new Sucursal()));
        when(odontologoSucursalRepository.existsByIdUsuarioAndIdSucursal(ODONTOLOGO, destino))
                .thenReturn(true);
    }

    private static HorarioAtencion tramo(int id, int sucursal, String inicio, String fin) {
        HorarioAtencion horario = new HorarioAtencion();
        horario.setIdHorario(id);
        horario.setIdOdontologo(ODONTOLOGO);
        horario.setIdSucursal(sucursal);
        horario.setDiaSemana(LUNES);
        horario.setHoraInicio(LocalTime.parse(inicio));
        horario.setHoraFin(LocalTime.parse(fin));
        horario.setEstado(true);
        return horario;
    }
}
