package com.hireiq.service;

import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.Test;

import java.net.InetSocketAddress;
import java.time.Duration;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.CopyOnWriteArrayList;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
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

    @Test
    void onlyChatJsonTurnsOnJsonMode() throws Exception {
        List<String> sent = new CopyOnWriteArrayList<>();
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/chat/completions", exchange -> {
            sent.add(new String(exchange.getRequestBody().readAllBytes()));
            byte[] reply = "{\"choices\":[{\"finish_reason\":\"stop\",\"message\":{\"content\":\"{}\"}}]}".getBytes();
            exchange.getResponseHeaders().add("Content-Type", "application/json");
            exchange.sendResponseHeaders(200, reply.length);
            exchange.getResponseBody().write(reply);
            exchange.close();
        });
        server.start();
        try {
            AiService service = new AiService("nvidia", "test-key", "m", "http://127.0.0.1:" + server.getAddress().getPort(), "none");
            service.chat("sys", "usr");
            service.chatJson("sys", "usr");
        } finally {
            server.stop(0);
        }
        assertFalse(sent.get(0).contains("response_format"));
        assertTrue(sent.get(1).contains("\"response_format\":{\"type\":\"json_object\"}"));
    }

    // What Nemotron does when it hangs: the response starts, and never ends
    @Test
    void chat_stopsWaitingWhenTheAnswerNeverEnds() throws Exception {
        CountDownLatch release = new CountDownLatch(1);
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/chat/completions", exchange -> {
            exchange.getResponseHeaders().add("Content-Type", "application/json");
            exchange.sendResponseHeaders(200, 0);
            exchange.getResponseBody().write("{\"choices\":".getBytes());
            exchange.getResponseBody().flush();
            try { release.await(10, TimeUnit.SECONDS); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            exchange.close();
        });
        server.start();
        try {
            AiService service = new AiService("nvidia", "test-key", "m", "http://127.0.0.1:" + server.getAddress().getPort(), "none");
            service.timeLimit = Duration.ofMillis(500);
            RuntimeException e = assertThrows(RuntimeException.class, () -> service.chat("sys", "usr"));
            assertEquals("AI service took too long to answer", e.getMessage());
        } finally {
            release.countDown();
            server.stop(0);
        }
    }
}
