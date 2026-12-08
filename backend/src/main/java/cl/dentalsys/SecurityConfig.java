package cl.dentalsys;

import cl.dentalsys.security.JwtAuthenticationFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
public class SecurityConfig {

    private static final String[] ROLES_GESTION = {
            "ADMIN",
            "RECEPCIONISTA",
            "ODONTOLOGO"
    };

    private static final String[] RUTAS_PUBLICAS = {
            "/api/health",
            "/api/auth/login",
            "/api/auth/registro",
            "/api/clinica",
            "/api/odontologos",
            "/api/sucursales",
            "/api/motivos-cita",
            "/api/citas/disponibilidad",
            "/api/citas/proximos-dias",
            "/api/citas/reserva-publica",
            "/v3/api-docs",
            "/v3/api-docs/**",
            "/swagger-ui.html",
            "/swagger-ui/**",
            "/error"
    };

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(List.of(
                "http://localhost:5173",
                "http://localhost:5174",
                "http://localhost:5175"
        ));

        configuration.setAllowedMethods(List.of(
                "GET",
                "POST",
                "PUT",
                "PATCH",
                "DELETE",
                "OPTIONS"
        ));

        configuration.setAllowedHeaders(List.of(
                "Authorization",
                "Content-Type"
        ));

        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            JwtAuthenticationFilter jwtAuthenticationFilter) throws Exception {

        http
                .csrf(csrf -> csrf.disable())

                .cors(cors -> cors.configurationSource(corsConfigurationSource()))

                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class
                )

                .sessionManagement(session ->
                        session.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        )
                )

                .exceptionHandling(exceptions -> exceptions
                        .authenticationEntryPoint(
                                new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)
                        )
                )

                .authorizeHttpRequests(auth -> auth

                        .requestMatchers(RUTAS_PUBLICAS).permitAll()

                        .requestMatchers(
                                HttpMethod.OPTIONS,
                                "/**"
                        ).permitAll()

                        .requestMatchers(
                                "/api/citas/mis-citas",
                                "/api/citas/mis-citas/**",
                                "/api/citas/reservar",
                                "/api/presupuestos/mis-presupuestos",
                                "/api/presupuestos/mis-presupuestos/**",
                                "/api/pagos/mis-pagos",
                                "/api/pagos/mis-pagos/**",
                                "/api/portal/**"
                        ).hasRole("PACIENTE")

                        .requestMatchers(
                                "/api/pagos",
                                "/api/pagos/**"
                        ).hasAnyRole("ADMIN", "RECEPCIONISTA")

                        .requestMatchers(HttpMethod.POST, "/api/presupuestos")
                        .hasRole("ODONTOLOGO")
                        .requestMatchers(HttpMethod.PUT, "/api/presupuestos/{id}")
                        .hasRole("ODONTOLOGO")

                        .requestMatchers(
                                "/api/usuarios",
                                "/api/usuarios/**",
                                "/api/dashboard/estadisticas"
                        ).hasRole("ADMIN")

                        .requestMatchers(
                                "/api/fichas/**",
                                "/api/atenciones",
                                "/api/atenciones/**"
                        ).hasRole("ODONTOLOGO")

                        .requestMatchers(HttpMethod.POST, "/api/tratamientos")
                        .hasAnyRole("ADMIN", "ODONTOLOGO")
                        .requestMatchers(HttpMethod.PUT, "/api/tratamientos/**")
                        .hasAnyRole("ADMIN", "ODONTOLOGO")

                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/pacientes",
                                "/api/pacientes/**",
                                "/api/citas",
                                "/api/horarios",
                                "/api/horarios/**"
                        ).hasAnyRole("ADMIN", "RECEPCIONISTA")

                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/pacientes/**",
                                "/api/citas/*/reprogramar",
                                "/api/horarios/**"
                        ).hasAnyRole("ADMIN", "RECEPCIONISTA")

                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/api/horarios/**"
                        ).hasAnyRole("ADMIN", "RECEPCIONISTA")

                        .requestMatchers(
                                "/api/dashboard/**",
                                "/api/asistente/**",
                                "/api/pacientes",
                                "/api/pacientes/**",
                                "/api/citas",
                                "/api/citas/**",
                                "/api/horarios",
                                "/api/horarios/**",
                                "/api/tratamientos",
                                "/api/tratamientos/**",
                                "/api/presupuestos",
                                "/api/presupuestos/**"
                        ).hasAnyRole(ROLES_GESTION)

                        .anyRequest().authenticated()
                );

        return http.build();
    }
}
