package com.hireiq.config;

import com.hireiq.model.User;
import com.hireiq.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class AccountTakeoverTest {

    private final PasswordEncoder encoder = new BCryptPasswordEncoder();

    @Test
    void codeWorksOnceAndOnlyForItsUser() {
        OAuthCodeStore store = new OAuthCodeStore();
        String code = store.issue(7L);
        assertThat(store.redeem("made-up")).isEmpty();
        assertThat(store.redeem(code)).contains(7L);
        assertThat(store.redeem(code)).isEmpty();
        assertThat(store.redeem(null)).isEmpty();
    }

    @Test
    void googleKillsAPasswordSomeoneElseSet() {
        UserRepository users = mock(UserRepository.class);
        when(users.save(any())).thenAnswer(i -> i.getArgument(0));
        User squatter = User.builder().email("you@gmail.com").fullName("You").password(encoder.encode("attacker-pw")).build();

        User claimed = GoogleAccountClaim.claim(squatter, users, encoder);

        assertThat(encoder.matches("attacker-pw", claimed.getPassword())).isFalse();
        assertThat(claimed.getGoogleLinked()).isTrue();
        assertThat(claimed.getCredentialsChangedAt()).isNotNull();

        // The second Google sign-in changes nothing
        String hash = claimed.getPassword();
        GoogleAccountClaim.claim(claimed, users, encoder);
        assertThat(claimed.getPassword()).isEqualTo(hash);
        verify(users, times(1)).save(any());
    }

    @Test
    void loginsFromBeforeTheClaimStopWorking() {
        JwtService jwt = new JwtService();
        ReflectionTestUtils.setField(jwt, "secretKey", "test-secret-that-is-at-least-256-bits-long-for-hs256-signing!!");
        ReflectionTestUtils.setField(jwt, "jwtExpiration", 86_400_000L);
        User user = User.builder().email("you@gmail.com").fullName("You").password("x").build();

        String old = jwt.generateToken(user);
        assertThat(jwt.isTokenValid(old, user)).isTrue();

        user.setCredentialsChangedAt(LocalDateTime.now().plusSeconds(1));
        assertThat(jwt.isTokenValid(old, user)).isFalse();
    }
}
