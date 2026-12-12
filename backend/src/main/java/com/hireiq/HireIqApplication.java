package com.hireiq;

import com.hireiq.config.DatabaseUrl;
import io.github.cdimascio.dotenv.Dotenv;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import java.io.File;

@SpringBootApplication
public class HireIqApplication {

    private static final Logger log = LoggerFactory.getLogger(HireIqApplication.class);

    public static void main(String[] args) {
        loadDotEnv();
        configureDatabaseFromUrl();
        SpringApplication.run(HireIqApplication.class, args);
    }

    private static void configureDatabaseFromUrl() {
        String springDatasourceUrl = System.getenv("SPRING_DATASOURCE_URL");
        if (springDatasourceUrl == null || springDatasourceUrl.isBlank()) {
            springDatasourceUrl = System.getProperty("SPRING_DATASOURCE_URL");
        }
        if (springDatasourceUrl != null && !springDatasourceUrl.isBlank()) {
            return;
        }

        String rawUrl = System.getenv("MYSQL_URL");
        if (rawUrl == null || rawUrl.isBlank()) {
            rawUrl = System.getenv("DATABASE_URL");
        }

        if (!DatabaseUrl.isSupported(rawUrl)) {
            if (rawUrl != null && !rawUrl.isBlank()) {
                log.error("DATABASE_URL is ignored: it must start with postgresql:// or mysql://");
            }
            return;
        }

        try {
            DatabaseUrl database = DatabaseUrl.parse(rawUrl);
            System.setProperty("spring.datasource.url", database.jdbcUrl());
            setIfPresent("spring.datasource.username", database.username());
            setIfPresent("spring.datasource.password", database.password());
            log.info("Using the database from the provider's connection URL");
        } catch (IllegalArgumentException e) {
            // The exception message can quote the URL, password included, so it is not logged.
            log.error("DATABASE_URL could not be parsed as a database connection URL");
        }
    }

    private static void setIfPresent(String property, String value) {
        if (value != null && System.getProperty(property) == null) {
            System.setProperty(property, value);
        }
    }

    private static void loadDotEnv() {
        String[] paths = {".", "..", "backend"};
        boolean loaded = false;

        for (String path : paths) {
            File envFile = new File(path, ".env");
            if (envFile.exists()) {
                try {
                    Dotenv dotenv = Dotenv.configure().directory(path).ignoreIfMissing().load();
                    dotenv.entries().forEach(entry -> {
                        if (System.getProperty(entry.getKey()) == null) {
                            System.setProperty(entry.getKey(), entry.getValue());
                        }
                    });
                    log.info("Successfully loaded .env file from location: {}", envFile.getAbsolutePath());
                    loaded = true;
                    break;
                } catch (Exception e) {
                    log.warn("Failed to parse .env at {}: {}", envFile.getAbsolutePath(), e.getMessage());
                }
            }
        }

        if (!loaded) {
            log.info("No .env file found in working directories. Utilizing system environment variables or application.yml defaults.");
        }
    }
}
