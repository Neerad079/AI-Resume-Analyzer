package com.hireiq.service;

import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.assertTrue;

class AiServiceTest {

    @Test
    void withCurrentContext_keepsPromptAndAddsTodaysDate() {
        String prompt = "Score 100% of the resume. Use \\n for line breaks.";

        String result = AiService.withCurrentContext(prompt, LocalDate.of(2026, 12, 12));

        assertTrue(result.startsWith(prompt));
        assertTrue(result.contains("Today's date is 12 December 2026."));
    }

    @Test
    void withCurrentContext_tellsModelToAcceptUnknownVersions() {
        String result = AiService.withCurrentContext("prompt", LocalDate.of(2026, 12, 12));

        assertTrue(result.contains("Treat every version number, tool and company you don't recognise as real"));
    }
}
