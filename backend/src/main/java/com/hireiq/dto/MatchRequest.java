package com.hireiq.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class MatchRequest {

    @NotBlank(message = "Job description is required")
    @Size(max = 30000, message = "The job post must be under 30,000 characters")
    private String jobDescription;

    @NotBlank(message = "Resume text is required")
    @Size(max = 50000, message = "Resume text must be under 50,000 characters")
    private String resumeText;

    @Size(max = 200, message = "Job title must be under 200 characters")

    private String jobTitle;
    @Size(max = 200, message = "Company must be under 200 characters")
    private String companyName;
}
