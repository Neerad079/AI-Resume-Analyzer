package com.hireiq.service;

import com.hireiq.config.GoogleAccountClaim;
import com.hireiq.config.GoogleIdTokenVerifier;
import com.hireiq.config.OAuthCodeStore;
import com.hireiq.config.JwtService;
import com.hireiq.dto.AuthResponse;
import com.hireiq.dto.GoogleAuthRequest;
import com.hireiq.dto.LoginRequest;
import com.hireiq.dto.RegisterRequest;
import com.hireiq.model.User;
import com.hireiq.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final GoogleIdTokenVerifier googleIdTokenVerifier;
    private final OAuthCodeStore oAuthCodeStore;

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        User user = User.builder()
                .fullName(request.getFullName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .build();

        userRepository.save(user);

        String token = jwtService.generateToken(user);

        return AuthResponse.builder()
                .token(token)
                .email(user.getEmail())
                .fullName(user.getFullName())
                .userId(user.getId())
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()
                )
        );

        User user = userRepository.findByEmailIgnoreCase(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        String token = jwtService.generateToken(user);

        return AuthResponse.builder()
                .token(token)
                .email(user.getEmail())
                .fullName(user.getFullName())
                .userId(user.getId())
                .build();
    }

    public AuthResponse googleLogin(GoogleAuthRequest request) {
        // Identity comes only from the verified token, never from the request's own email/name fields.
        Jwt googleToken = googleIdTokenVerifier.verify(request.getIdToken());
        String email = googleToken.getClaimAsString("email");
        String name = googleToken.getClaimAsString("name");

        if (email == null || email.isBlank()) {
            throw new RuntimeException("Invalid Google authentication payload");
        }

        if (name == null || name.isBlank()) {
            name = email.split("@")[0];
        }

        final String finalEmail = email;
        final String finalName = name;

        User user = userRepository.findByEmailIgnoreCase(finalEmail)
                .map(existing -> GoogleAccountClaim.claim(existing, userRepository, passwordEncoder))
                .orElseGet(() -> userRepository.save(User.builder()
                        .email(finalEmail)
                        .fullName(finalName)
                        .password(passwordEncoder.encode(java.util.UUID.randomUUID().toString()))
                        .googleLinked(true)
                        .build()));

        return respond(user);
    }

    /** Trades the one-time code from the Google sign-in redirect for a login. */
    public AuthResponse exchangeCode(String code) {
        User user = oAuthCodeStore.redeem(code)
                .flatMap(userRepository::findById)
                .orElseThrow(() -> new RuntimeException("Invalid or expired sign-in code"));
        return respond(user);
    }

    private AuthResponse respond(User user) {
        String token = jwtService.generateToken(user);

        return AuthResponse.builder()
                .token(token)
                .email(user.getEmail())
                .fullName(user.getFullName())
                .userId(user.getId())
                .build();
    }
}
