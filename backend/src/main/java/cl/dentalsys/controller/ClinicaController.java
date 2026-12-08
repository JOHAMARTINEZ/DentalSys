package cl.dentalsys.controller;

import cl.dentalsys.dto.ClinicaResponse;
import cl.dentalsys.service.ClinicaService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/clinica")
public class ClinicaController {

    private final ClinicaService clinicaService;

    public ClinicaController(ClinicaService clinicaService) {
        this.clinicaService = clinicaService;
    }

    @GetMapping
    public ResponseEntity<ClinicaResponse> informacionPublica() {
        return ResponseEntity.ok(clinicaService.informacionPublica());
    }
}
