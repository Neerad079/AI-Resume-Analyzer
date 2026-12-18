package com.hireiq.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class InterviewPrepRequest {

    @NotBlank(message = "Resume text is required")
    @Size(max = 50000, message = "Resume text must be under 50,000 characters")
    private String resumeText;

    @NotBlank(message = "Job description is required")
    @Size(max = 30000, message = "The job post must be under 30,000 characters")
    private String jobDescription;

    /** Optional — adds culture and context signals */
    @Size(max = 200, message = "Company must be under 200 characters")
    private String targetCompany;
}
