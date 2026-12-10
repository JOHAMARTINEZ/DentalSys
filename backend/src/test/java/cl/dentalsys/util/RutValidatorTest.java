package cl.dentalsys.util;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullAndEmptySource;
import org.junit.jupiter.params.provider.ValueSource;

import static org.assertj.core.api.Assertions.assertThat;

class RutValidatorTest {

    @ParameterizedTest
    @ValueSource(strings = {
            "12.345.678-5",
            "12345678-5",
            "123456785",
            "7.654.321-6",
            "16.543.210-K",
            "16543210-k",
            "10.000.004-0"
    })
    void aceptaRutConDigitoVerificadorCorrecto(String rut) {
        assertThat(RutValidator.esValido(rut)).isTrue();
    }

    @ParameterizedTest
    @NullAndEmptySource
    @ValueSource(strings = {
            "12.345.678-9",
            "16.543.210-1",
            "1",
            "abc",
            "12.345.67A-5",
            "12.345.678-X"
    })
    void rechazaRutInvalido(String rut) {
        assertThat(RutValidator.esValido(rut)).isFalse();
    }

    @Test
    void normalizaQuitandoPuntosGuionYEspacios() {
        assertThat(RutValidator.normalizar(" 16.543.210-k ")).isEqualTo("16543210K");
        assertThat(RutValidator.normalizar(null)).isNull();
    }

    @Test
    void formateaConPuntosYGuion() {
        assertThat(RutValidator.formatear("123456785")).isEqualTo("12.345.678-5");
        assertThat(RutValidator.formatear("7654321-6")).isEqualTo("7.654.321-6");
        assertThat(RutValidator.formatear("16543210k")).isEqualTo("16.543.210-K");
    }
}
