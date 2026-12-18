package com.hireiq.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ResumeRequest {

    @NotBlank(message = "Title is required (e.g. Java Developer Resume)")
    @Size(max = 150, message = "Name must be under 150 characters")
    private String title;

    @NotBlank(message = "Resume content is required")
    @Size(max = 50000, message = "Resume text must be under 50,000 characters")
    private String resumeText;

    private boolean isDefault;
}
