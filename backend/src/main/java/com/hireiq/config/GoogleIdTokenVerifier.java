package com.hireiq.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimValidator;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.JwtTimestampValidator;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Set;

/** Checks that a Google ID token was signed by Google, was issued for this app, and has not expired. */
@Component
public class GoogleIdTokenVerifier {

    private static final String GOOGLE_KEYS_URL = "https://www.googleapis.com/oauth2/v3/certs";
    private static final Set<String> GOOGLE_ISSUERS = Set.of("https://accounts.google.com", "accounts.google.com");

    private final NimbusJwtDecoder decoder;

    public GoogleIdTokenVerifier(@Value("${google.client-id:}") String clientId) {
        this.decoder = NimbusJwtDecoder.withJwkSetUri(GOOGLE_KEYS_URL).build();
        this.decoder.setJwtValidator(new DelegatingOAuth2TokenValidator<>(
                new JwtTimestampValidator(),
                new JwtClaimValidator<Object>("iss", iss -> iss != null && GOOGLE_ISSUERS.contains(iss.toString())),
                new JwtClaimValidator<List<String>>("aud", aud -> aud != null && !clientId.isBlank() && aud.contains(clientId)),
                new JwtClaimValidator<Boolean>("email_verified", Boolean.TRUE::equals)
        ));
    }

    /** @throws JwtException if the token is malformed, forged, expired or meant for another app */
    public Jwt verify(String idToken) {
        return decoder.decode(idToken);
    }
}
