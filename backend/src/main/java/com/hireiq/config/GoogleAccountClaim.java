package com.hireiq.config;

import com.hireiq.model.User;
import com.hireiq.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

/**
 * Signing up with a password doesn't prove you own the email. So the first time Google vouches
 * for an address that already has an account, the person Google vouched for takes it over: the
 * old password stops working, and so does every login issued with it. Without this, someone could
 * sign up with your email first, wait for you to "Continue with Google", and read what you save.
 */
public final class GoogleAccountClaim {

    private GoogleAccountClaim() {}

    public static User claim(User user, UserRepository users, PasswordEncoder encoder) {
        if (Boolean.TRUE.equals(user.getGoogleLinked())) return user;
        user.setPassword(encoder.encode(UUID.randomUUID().toString()));
        user.setGoogleLinked(true);
        user.setCredentialsChangedAt(LocalDateTime.now().truncatedTo(ChronoUnit.SECONDS));
        return users.save(user);
    }
}
