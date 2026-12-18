package com.hireiq.controller;

import com.hireiq.dto.AuthResponse;
import com.hireiq.dto.LoginRequest;
import com.hireiq.dto.RegisterRequest;
import com.hireiq.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final com.hireiq.config.RateLimiter rateLimiter;

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        try {
            AuthResponse response = authService.register(request);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        // However many addresses they come from, ten guesses per account per quarter hour
        String key = "login:" + request.getEmail().trim().toLowerCase();
        if (!rateLimiter.allow(key, 10, java.time.Duration.ofMinutes(15))) {
            return ResponseEntity.status(429)
                    .header("Retry-After", String.valueOf(rateLimiter.secondsLeft(key, java.time.Duration.ofMinutes(15))))
                    .body(Map.of("error", "Too many tries for this account. Wait 15 minutes, then try again."));
        }
        try {
            AuthResponse response = authService.login(request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("error", "Invalid email or password"));
        }
    }

    @PostMapping("/google")
    public ResponseEntity<?> googleLogin(@Valid @RequestBody com.hireiq.dto.GoogleAuthRequest request) {
        try {
            AuthResponse response = authService.googleLogin(request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(400).body(Map.of("error", "Google authentication failed"));
        }
    }

    // The Google sign-in redirect brings back a one-time code; this trades it for a login
    @PostMapping("/exchange")
    public ResponseEntity<?> exchange(@RequestBody Map<String, String> body) {
        try {
            return ResponseEntity.ok(authService.exchangeCode(body.get("code")));
        } catch (RuntimeException e) {
            return ResponseEntity.status(401).body(Map.of("error", "That Google sign-in has expired. Try again."));
        }
    }
}
