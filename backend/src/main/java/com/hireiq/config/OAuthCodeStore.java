package com.hireiq.config;

import org.springframework.stereotype.Component;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Hands a Google sign-in back to the frontend without putting the login itself in a URL.
 * The redirect carries a random code that works once, for one minute; the frontend trades it
 * for the token with a POST. A link someone else made can't sign you into their account.
 */
@Component
public class OAuthCodeStore {

    private static final long TTL_SECONDS = 60;
    private static final SecureRandom RANDOM = new SecureRandom();

    private record Entry(Long userId, Instant expires) {}

    private final Map<String, Entry> codes = new ConcurrentHashMap<>();

    public String issue(Long userId) {
        Instant now = Instant.now();
        codes.values().removeIf(e -> e.expires().isBefore(now));
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        String code = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        codes.put(code, new Entry(userId, now.plusSeconds(TTL_SECONDS)));
        return code;
    }

    /** The user the code was issued for, if it is real and unused; the code is spent either way. */
    public Optional<Long> redeem(String code) {
        if (code == null || code.isBlank()) return Optional.empty();
        Entry entry = codes.remove(code);
        if (entry == null || entry.expires().isBefore(Instant.now())) return Optional.empty();
        return Optional.of(entry.userId());
    }
}
