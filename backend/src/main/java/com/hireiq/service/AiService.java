package com.hireiq.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;


import java.time.Duration;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.TimeoutException;

@Service
@Slf4j
public class AiService {

    private static final ZoneId ZONE = ZoneId.of("Asia/Kolkata");
    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("d MMMM yyyy", Locale.ENGLISH);

    private final WebClient webClient;
    private final String apiKey;
    private final String model;
    private final String provider;
    private final String reasoningEffort;
    private final ObjectMapper objectMapper;
    Duration timeLimit = Duration.ofSeconds(90); // normal answers take up to about 40 seconds

    public AiService(
            @Value("${ai.provider:nvidia}") String provider,
            @Value("${ai.api-key:}") String apiKey,
            @Value("${ai.model:nvidia/nemotron-3.5-super-vl-120b-a12b}") String model,
            @Value("${ai.base-url:https://integrate.api.nvidia.com/v1}") String baseUrl,
            @Value("${ai.reasoning-effort:none}") String reasoningEffort
    ) {
        this.provider = provider;
        this.apiKey = apiKey;
        this.model = model;
        this.reasoningEffort = reasoningEffort;
        this.objectMapper = new ObjectMapper();

        this.webClient = WebClient.builder()
                .baseUrl(baseUrl)
                .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .build();
    }

    /**
     * Adds facts the model can't know from its training data: today's date, and that
     * newer software versions exist. Without this it reports real dates and versions as fake.
     */
    static String withCurrentContext(String systemPrompt, LocalDate today) {
        return systemPrompt + """

                CURRENT CONTEXT:
                - Today's date is %s. Only dates after this are in the future. An end date marked "Expected" is normal for ongoing education.
                - Your training data ends before today, so newer software versions, tools and companies exist that you have not seen.
                - Treat every version number, tool and company you don't recognise as real and correct. Do not call it fake, a typo or unverified, do not ask the candidate to check it, and do not lower a score for it. Example: Spring Boot 4 was released in November 2025 and is a valid version.
                """.formatted(today.format(DATE_FORMAT));
    }

    Map<String, Object> buildRequestBody(String systemPrompt, String userMessage, LocalDate today) {
        Map<String, Object> requestBody = new LinkedHashMap<>();
        requestBody.put("model", model);
        requestBody.put("temperature", 0.2);
        requestBody.put("max_tokens", 8192);
        if (reasoningEffort != null && !reasoningEffort.isBlank()) {
            requestBody.put("reasoning_effort", reasoningEffort.trim());
        }
        requestBody.put("messages", List.of(
                Map.of("role", "system", "content", withCurrentContext(systemPrompt, today)),
                Map.of("role", "user", "content", userMessage)
        ));
        return requestBody;
    }

    /**
     * Call AI completion using OpenAI-compatible format.
     * Throws RuntimeException on any failure — no mock fallback.
     */
    public String chat(String systemPrompt, String userMessage) {
        return send(buildRequestBody(systemPrompt, userMessage, LocalDate.now(ZONE)));
    }

    /** Same as chat, but the AI service only lets the model write valid JSON. */
    public String chatJson(String systemPrompt, String userMessage) {
        Map<String, Object> requestBody = buildRequestBody(systemPrompt, userMessage, LocalDate.now(ZONE));
        requestBody.put("response_format", Map.of("type", "json_object"));
        return send(requestBody);
    }

    private String send(Map<String, Object> requestBody) {
        if (apiKey == null || apiKey.isBlank() || apiKey.contains("dummy")) {
            throw new RuntimeException("AI API key is not configured. Please set AI_API_KEY in your environment.");
        }

        log.info("Calling AI model: {} via {}", model, provider);

        try {
            String responseJson = webClient.post()
                    .uri("/chat/completions")
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + apiKey)
                    .bodyValue(requestBody)
                    .retrieve()
                    .onStatus(status -> status.isError(), clientResponse ->
                            clientResponse.bodyToMono(String.class).flatMap(body -> {
                                log.error("AI API error {}: {}", clientResponse.statusCode(), body.length() > 300 ? body.substring(0, 300) + "..." : body);
                                return reactor.core.publisher.Mono.error(
                                        new RuntimeException("AI service returned " + clientResponse.statusCode().value()));
                            })
                    )
                    .bodyToMono(String.class)
                    // Nemotron sometimes finishes an answer but never ends the response
                    .timeout(timeLimit)
                    .onErrorMap(TimeoutException.class, e -> new RuntimeException("AI service took too long to answer"))
                    .block();

            JsonNode root = objectMapper.readTree(responseJson);
            JsonNode choices = root.get("choices");
            if (choices != null && choices.isArray() && !choices.isEmpty()) {
                JsonNode choice0 = choices.get(0);
                JsonNode message = choice0.get("message");
                String content = null;

                String finishReason = (choice0 != null && choice0.has("finish_reason")) ? choice0.get("finish_reason").asText() : "unknown";

                if (message != null) {
                    JsonNode contentNode = message.get("content");
                    if (contentNode != null && !contentNode.isNull()) {
                        String txt = contentNode.asText();
                        if (txt != null && !txt.isBlank() && !"null".equalsIgnoreCase(txt.trim())) {
                            content = txt;
                        }
                    }

                    // Fallback: If content is null, check reasoning_content (models like Nemotron/DeepSeek)
                    // Only run when not truncated by token limit (finish_reason != "length")
                    if (content == null && !"length".equalsIgnoreCase(finishReason)) {
                        JsonNode reasoningNode = message.get("reasoning_content");
                        if (reasoningNode != null && !reasoningNode.isNull()) {
                            String rTxt = reasoningNode.asText();
                            if (rTxt != null && !rTxt.isBlank() && !"null".equalsIgnoreCase(rTxt.trim())) {
                                log.warn("AI content was empty; falling back to reasoning_content");
                                content = rTxt;
                            }
                        }
                    }
                }

                if (content != null) {
                    return content;
                }

                log.error("AI response had no usable content (finish_reason={}, {} chars)", finishReason, responseJson.length());
                throw new RuntimeException("AI response was empty (finish_reason: " + finishReason + "). The prompt may have exceeded token limits.");
            }

            log.error("AI service returned an unexpected response structure ({} chars)", responseJson == null ? 0 : responseJson.length());
            throw new RuntimeException("AI service returned an unexpected response structure");

        } catch (RuntimeException e) {
            log.error("AI API call failed: {}", e.getMessage());
            // Ours already say what happened; a network library's say too much, so they're wrapped
            if (e.getClass() == RuntimeException.class) throw e;
            throw new RuntimeException("AI API call failed", e);
        } catch (Exception e) {
            log.error("AI API call failed: {}", e.getMessage());
            throw new RuntimeException("AI API call failed", e);
        }
    }
}
