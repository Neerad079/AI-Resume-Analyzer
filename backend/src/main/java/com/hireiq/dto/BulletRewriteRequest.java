package com.hireiq.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class BulletRewriteRequest {

    @NotBlank(message = "Resume text or bullet content is required")
    @Size(max = 50000, message = "Resume text must be under 50,000 characters")
    private String resumeText;

    /** Optional — if provided, rewrites target JD keywords */
    @Size(max = 30000, message = "The job post must be under 30,000 characters")
    private String jobDescription;

    /** Optional — used for verb bank and context */
    @Size(max = 200, message = "Role must be under 200 characters")
    private String candidateRole;
}
