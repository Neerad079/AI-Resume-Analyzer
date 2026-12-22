package com.hireiq.config;

import com.hireiq.controller.AccountController;
import com.hireiq.controller.AnalysisController;
import com.hireiq.controller.HealthController;
import com.hireiq.dto.DiagnoseResponse;
import com.hireiq.model.User;
import com.hireiq.repository.UserRepository;
import com.hireiq.service.AccountService;
import com.hireiq.service.AnalysisService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.head;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

// The real security chain: who may call what, and the limits
@WebMvcTest(controllers = {AnalysisController.class, AccountController.class, HealthController.class})
@Import({SecurityConfig.class, RateLimiter.class, JwtService.class})
@TestPropertySource(properties = {"limits.ai.per-hour=2", "limits.ai.per-day=10", "limits.ai.total-per-day=100"})
class SecurityRulesTest {

    @Autowired private MockMvc mvc;
    @Autowired private JwtService jwtService;
    @MockBean private AnalysisService analysisService;
    @MockBean private AccountService accountService;
    @MockBean private UserRepository userRepository;
    @MockBean private OAuth2SuccessHandler oAuth2SuccessHandler;

    private static final String BODY = "{\"resumeText\":\"A resume\"}";

    private MockHttpServletRequestBuilder diagnose() {
        return post("/api/analysis/diagnose").contentType(MediaType.APPLICATION_JSON).content(BODY);
    }

    private String signIn(long id, String email) {
        User user = User.builder().id(id).email(email).fullName("You").password("x")
                .credentialsChangedAt(LocalDateTime.now().minusMinutes(1)).build();
        when(userRepository.findByEmailIgnoreCase(email)).thenReturn(Optional.of(user));
        return "Bearer " + jwtService.generateToken(user);
    }

    @Test
    void aiToolsNeedALogin() throws Exception {
        mvc.perform(diagnose()).andExpect(status().isUnauthorized());
    }

    @Test
    void aiToolsStopAtTheHourlyLimit() throws Exception {
        when(analysisService.diagnoseResume(any())).thenReturn(new DiagnoseResponse());
        String token = signIn(1L, "a@example.com");
        mvc.perform(diagnose().header("Authorization", token)).andExpect(status().isOk());
        mvc.perform(diagnose().header("Authorization", token)).andExpect(status().isOk());
        mvc.perform(diagnose().header("Authorization", token)).andExpect(status().isTooManyRequests());
        // Someone else still can
        mvc.perform(diagnose().header("Authorization", signIn(2L, "b@example.com"))).andExpect(status().isOk());
    }

    @Test
    void tooLongTextIsRefused() throws Exception {
        String token = signIn(3L, "c@example.com");
        String huge = "{\"resumeText\":\"" + "a".repeat(50_001) + "\"}";
        mvc.perform(post("/api/analysis/diagnose").header("Authorization", token)
                .contentType(MediaType.APPLICATION_JSON).content(huge)).andExpect(status().isBadRequest());
    }

    @Test
    void deletingAnAccountNeedsALogin() throws Exception {
        mvc.perform(delete("/api/account")).andExpect(status().isUnauthorized());
        mvc.perform(delete("/api/account").header("Authorization", signIn(4L, "d@example.com"))).andExpect(status().isNoContent());
        verify(accountService).deleteAccount(any());
    }

    // The pinger sends no token, and some pingers use HEAD
    @Test
    void pingIsOpenAndStaysOffTheDatabase() throws Exception {
        mvc.perform(get("/ping")).andExpect(status().isOk()).andExpect(content().string("ok"));
        mvc.perform(head("/ping")).andExpect(status().isOk());
        verifyNoInteractions(userRepository);
    }

    @Test
    void healthDetailsAndOtherActuatorPagesAreClosed() throws Exception {
        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get("/actuator/env"))
                .andExpect(status().isUnauthorized());
    }
}
