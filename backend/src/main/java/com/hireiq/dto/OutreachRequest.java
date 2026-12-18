package com.hireiq.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class OutreachRequest {

    @NotBlank(message = "Company name is required")
    @Size(max = 200, message = "Company must be under 200 characters")
    private String companyName;

    @NotBlank(message = "Target role is required")
    @Size(max = 200, message = "Role must be under 200 characters")
    private String targetRole;

    @NotBlank(message = "Resume text is required")
    @Size(max = 50000, message = "Resume text must be under 50,000 characters")
    private String resumeText;

    @Size(max = 30000, message = "The job post must be under 30,000 characters")

    private String jobDescription;
}
