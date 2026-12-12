package com.hireiq.config;

import java.net.URI;
import java.util.Arrays;
import java.util.stream.Collectors;

/**
 * Turns the connection URLs that hosting providers hand out (Neon: postgresql://, Railway: mysql://)
 * into the JDBC URL and separate credentials that Spring needs.
 */
public record DatabaseUrl(String jdbcUrl, String username, String password) {

    public static boolean isSupported(String rawUrl) {
        return rawUrl != null && (isPostgres(rawUrl) || rawUrl.startsWith("mysql://"));
    }

    public static DatabaseUrl parse(String rawUrl) {
        URI uri = URI.create(rawUrl.trim());
        if (uri.getHost() == null) {
            throw new IllegalArgumentException("Database URL has no host");
        }

        String path = uri.getPath() == null || uri.getPath().length() <= 1 ? "/hireiq" : uri.getPath();
        String jdbcUrl = isPostgres(rawUrl.trim())
                ? "jdbc:postgresql://" + uri.getHost() + port(uri, 5432) + path + postgresQuery(uri.getRawQuery())
                : "jdbc:mysql://" + uri.getHost() + port(uri, 3306) + path
                        + "?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC";

        String username = null;
        String password = null;
        if (uri.getUserInfo() != null) {
            String[] parts = uri.getUserInfo().split(":", 2);
            username = parts[0];
            password = parts.length > 1 ? parts[1] : null;
        }
        return new DatabaseUrl(jdbcUrl, username, password);
    }

    private static boolean isPostgres(String rawUrl) {
        return rawUrl.startsWith("postgresql://") || rawUrl.startsWith("postgres://");
    }

    private static String port(URI uri, int defaultPort) {
        return ":" + (uri.getPort() > 0 ? uri.getPort() : defaultPort);
    }

    /** Keeps the URL's parameters, minus channel_binding, which is a libpq name the JDBC driver doesn't know. */
    private static String postgresQuery(String rawQuery) {
        if (rawQuery == null || rawQuery.isBlank()) {
            return "";
        }
        String kept = Arrays.stream(rawQuery.split("&"))
                .filter(param -> !param.startsWith("channel_binding="))
                .collect(Collectors.joining("&"));
        return kept.isEmpty() ? "" : "?" + kept;
    }
}
