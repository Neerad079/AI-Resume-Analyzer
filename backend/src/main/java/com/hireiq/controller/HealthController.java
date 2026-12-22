package com.hireiq.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class HealthController {

    @GetMapping({"/api/health", "/health"})
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of(
                "status", "UP",
                "service", "HireIQ Backend",
                "version", "1.0.0"
        ));
    }

    // Called every few minutes by an outside pinger so Render's free plan doesn't sleep.
    // Keep it off the database, or Neon never gets to sleep.
    @GetMapping("/ping")
    public String ping() {
        return "ok";
    }
}
