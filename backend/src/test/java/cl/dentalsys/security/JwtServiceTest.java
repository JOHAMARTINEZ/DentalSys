package cl.dentalsys.security;

import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtServiceTest {

    private static final String CLAVE = "clave-de-prueba-dentalsys-con-mas-de-32-caracteres";
    private static final String OTRA_CLAVE = "otra-clave-de-prueba-dentalsys-de-mas-de-32-caracteres";

    private final UserDetails usuario = User.withUsername("carolina.perez")
            .password("no-se-usa")
            .roles("RECEPCIONISTA")
            .build();

    @Test
    void generaUnTokenConElUsuarioComoSujeto() {
        JwtService servicio = new JwtService(CLAVE, 3_600_000);

        String token = servicio.generateToken(usuario);

        assertThat(token).isNotBlank();
        assertThat(token.split("\\.")).hasSize(3);
        assertThat(servicio.extractUsername(token)).isEqualTo("carolina.perez");
    }

    @Test
    void rechazaUnTokenFirmadoConOtraClave() {
        String token = new JwtService(OTRA_CLAVE, 3_600_000).generateToken(usuario);
        JwtService servicio = new JwtService(CLAVE, 3_600_000);

        assertThatThrownBy(() -> servicio.extractUsername(token))
                .isInstanceOf(JwtException.class);
    }

    @Test
    void rechazaUnTokenVencido() {
        JwtService servicio = new JwtService(CLAVE, -60_000);
        String token = servicio.generateToken(usuario);

        assertThatThrownBy(() -> servicio.extractUsername(token))
                .isInstanceOf(ExpiredJwtException.class);
    }

    @Test
    void rechazaUnTextoQueNoEsToken() {
        JwtService servicio = new JwtService(CLAVE, 3_600_000);

        assertThatThrownBy(() -> servicio.extractUsername("esto-no-es-un-token"))
                .isInstanceOf(JwtException.class);
    }
}
