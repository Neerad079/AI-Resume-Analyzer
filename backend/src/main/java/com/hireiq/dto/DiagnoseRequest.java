package com.hireiq.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class DiagnoseRequest {

    @NotBlank(message = "Resume text is required")
    @Size(max = 50000, message = "Resume text must be under 50,000 characters")
    private String resumeText;

    /** Optional — helps the Diagnoser target the right keyword set */
    @Size(max = 200, message = "Role must be under 200 characters")
    private String targetRole;
}
