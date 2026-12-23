package com.hireiq.service;

import com.hireiq.dto.OutreachRequest;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class OutreachServiceTest {

    // A broken answer used to end up in the email as it was, brackets and all
    @Test
    void asksAgainWhenTheAnswerIsBroken() {
        AiService aiService = mock(AiService.class);
        when(aiService.chat(anyString(), anyString())).thenReturn("{\"linkedinDm\",\"Hi\"}", "{\"linkedinDm\":\"Hi\",\"coldEmailBody\":\"Dear team\"}");
        OutreachRequest req = new OutreachRequest();
        req.setCompanyName("Contoso Foods");
        req.setTargetRole("Junior Data Analyst");
        req.setResumeText("Asha Menon, data analyst");

        assertEquals("Dear team", new OutreachService(aiService).generateOutreach(req).getColdEmailBody());
        verify(aiService, times(2)).chat(anyString(), anyString());
    }
}
