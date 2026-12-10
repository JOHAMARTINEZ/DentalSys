package cl.dentalsys;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    private static final String ESQUEMA = "bearerAuth";

    @Bean
    public OpenAPI documentacionDentalSys() {
        return new OpenAPI()
                .info(new Info()
                        .title("DentalSys API")
                        .version("1.0.0")
                        .description("API REST del sistema de gestión odontológica de Clínica Más Dent: "
                                + "agenda, pacientes, ficha clínica, presupuestos, pagos y portal del paciente. "
                                + "Para probar los endpoints protegidos, inicia sesión en /api/auth/login "
                                + "y pega el token en el botón Authorize.")
                        .contact(new Contact()
                                .name("Equipo DentalSys · Duoc UC Capstone 2026")))
                .components(new Components()
                        .addSecuritySchemes(ESQUEMA, new SecurityScheme()
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")))
                .addSecurityItem(new SecurityRequirement().addList(ESQUEMA));
    }
}
