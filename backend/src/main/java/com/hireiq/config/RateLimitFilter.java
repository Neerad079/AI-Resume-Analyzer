package com.hireiq.config;

import com.hireiq.model.User;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Duration;

/**
 * Keeps one person, or a script, from spending the AI budget or guessing passwords.
 * AI tools are limited per account and in total per day; sign-up per address and in total.
 * (Login is also limited per email, in AuthService.)
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class RateLimitFilter extends OncePerRequestFilter {

    private static final Duration HOUR = Duration.ofHours(1);
    private static final Duration DAY = Duration.ofDays(1);
    private static final Duration QUARTER = Duration.ofMinutes(15);

    private final RateLimiter limiter;

    @Value("${limits.ai.per-hour:20}")
    private int aiPerHour;
    @Value("${limits.ai.per-day:60}")
    private int aiPerDay;
    @Value("${limits.ai.total-per-day:1000}")
    private int aiTotalPerDay;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        if ("POST".equals(request.getMethod())) {
            String path = request.getRequestURI();
            String refusal = null;

            if (path.startsWith("/api/analysis/") || path.startsWith("/api/outreach/")) {
                refusal = checkAi(response);
            } else if (path.equals("/api/auth/register")) {
                String ip = clientIp(request);
                if (!limiter.allow("register:" + ip, 5, HOUR) || !limiter.allow("register:all", 100, HOUR)) {
                    refusal = "Too many accounts made from here in the last hour. Try again later.";
                    retryAfter(response, "register:" + ip, HOUR);
                }
            } else if (path.equals("/api/auth/login") || path.equals("/api/auth/google") || path.equals("/api/auth/exchange")) {
                String key = "auth:" + clientIp(request);
                if (!limiter.allow(key, 30, QUARTER)) {
                    refusal = "Too many tries. Wait a few minutes, then try again.";
                    retryAfter(response, key, QUARTER);
                }
            }

            if (refusal != null) {
                response.setStatus(429);
                response.setContentType("application/json");
                response.setCharacterEncoding("UTF-8");
                response.getWriter().write("{\"error\":\"" + refusal + "\"}");
                return;
            }
        }
        chain.doFilter(request, response);
    }

    private String checkAi(HttpServletResponse response) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        // Signed out: let security answer 401
        if (auth == null || !(auth.getPrincipal() instanceof User user)) return null;
        String hour = "ai-hour:" + user.getId(), day = "ai-day:" + user.getId();
        if (!limiter.allow(hour, aiPerHour, HOUR)) {
            retryAfter(response, hour, HOUR);
            return "You've used HireIQ " + aiPerHour + " times in the last hour, which is the limit for now. Try again later.";
        }
        if (!limiter.allow(day, aiPerDay, DAY)) {
            retryAfter(response, day, DAY);
            return "You've used HireIQ " + aiPerDay + " times today, which is the daily limit for now. Try again tomorrow.";
        }
        if (!limiter.allow("ai-day:all", aiTotalPerDay, DAY)) {
            log.warn("Daily AI limit for everyone ({}) reached", aiTotalPerDay);
            retryAfter(response, "ai-day:all", DAY);
            return "HireIQ is very busy today and has reached its daily limit. Try again tomorrow.";
        }
        return null;
    }

    private void retryAfter(HttpServletResponse response, String key, Duration per) {
        response.setHeader("Retry-After", String.valueOf(limiter.secondsLeft(key, per)));
    }

    // Behind Render's proxy the address the server sees is the proxy's; these carry the visitor's
    static String clientIp(HttpServletRequest request) {
        for (String header : new String[]{"CF-Connecting-IP", "True-Client-IP"}) {
            String value = request.getHeader(header);
            if (value != null && !value.isBlank()) return value.trim();
        }
        return request.getRemoteAddr();
    }
}
