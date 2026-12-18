package com.hireiq.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SaveToolResultRequest {

    private Long resumeId;

    @Size(max = 150, message = "Name must be under 150 characters")

    private String resumeTitle;

    @NotBlank(message = "Resume text is required")
    @Size(max = 50000, message = "Resume text must be under 50,000 characters")
    private String resumeText;

    @NotBlank(message = "Tool type is required")
    @Size(max = 50, message = "Tool type is too long")
    private String toolType;

    @Size(max = 200, message = "Job title must be under 200 characters")

    private String jobTitle;

    @Size(max = 200, message = "Company must be under 200 characters")

    private String companyName;

    @Size(max = 30000, message = "The job post must be under 30,000 characters")

    private String jobDescription;

    private Integer score;

    /**
     * Complete tool output data (can be JSON String, Map, or DTO).
     */
    private Object resultData;
}
