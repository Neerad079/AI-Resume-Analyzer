package com.hireiq.service;

import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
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

    @Test
    void buildRequestBody_includesReasoningEffortWhenConfigured() {
        AiService service = new AiService(
                "nvidia",
                "test-key",
                "nvidia/nemotron-3.5-super-vl-120b-a12b",
                "https://integrate.api.nvidia.com/v1",
                "none"
        );

        Map<String, Object> body = service.buildRequestBody("sys", "usr", LocalDate.of(2026, 12, 14));

        assertEquals("none", body.get("reasoning_effort"));
        assertEquals("nvidia/nemotron-3.5-super-vl-120b-a12b", body.get("model"));
    }

    @Test
    void buildRequestBody_omitsReasoningEffortWhenBlank() {
        AiService service = new AiService(
                "nvidia",
                "test-key",
                "nvidia/nemotron-3.5-super-vl-120b-a12b",
                "https://integrate.api.nvidia.com/v1",
                "  "
        );

        Map<String, Object> body = service.buildRequestBody("sys", "usr", LocalDate.of(2026, 12, 14));

        assertFalse(body.containsKey("reasoning_effort"));
    }
}
