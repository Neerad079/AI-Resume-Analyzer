package com.hireiq.config;

import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Counts attempts per key in fixed windows, in memory. Enough for one server: limits reset on a
 * restart, and would need a shared store (Redis, the database) if HireIQ ran on several.
 */
@Component
public class RateLimiter {

    private record Window(long start, int count) {}

    private final Map<String, Window> windows = new ConcurrentHashMap<>();

    /** Counts one attempt; false once the key has had {@code limit} in the current window. */
    public boolean allow(String key, int limit, Duration per) {
        long now = System.currentTimeMillis();
        long length = per.toMillis();
        if (windows.size() > 50_000) windows.values().removeIf(w -> now - w.start() > Duration.ofDays(1).toMillis());
        Window w = windows.compute(key, (k, old) ->
                old == null || now - old.start() >= length ? new Window(now, 1) : new Window(old.start(), old.count() + 1));
        return w.count() <= limit;
    }

    /** Seconds until the key's current window ends, for Retry-After. */
    public long secondsLeft(String key, Duration per) {
        Window w = windows.get(key);
        if (w == null) return 0;
        return Math.max(1, (w.start() + per.toMillis() - System.currentTimeMillis()) / 1000);
    }
}
