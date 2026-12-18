package com.hireiq.controller;

import com.hireiq.dto.ResumeRequest;
import com.hireiq.dto.ResumeResponse;
import com.hireiq.model.User;
import com.hireiq.service.ResumeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/resumes")
@RequiredArgsConstructor
@Slf4j
public class ResumeController {

    private final ResumeService resumeService;
    private final com.hireiq.service.FileParsingService fileParsingService;

    @GetMapping
    public ResponseEntity<List<ResumeResponse>> getResumes(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(resumeService.getUserResumes(user));
    }

    @PostMapping("/parse")
    public ResponseEntity<?> parseResumeFile(@RequestParam("file") org.springframework.web.multipart.MultipartFile file) {
        try {
            String text = fileParsingService.extractText(file);
            return ResponseEntity.ok(Map.of(
                    "fileName", file.getOriginalFilename() != null ? file.getOriginalFilename() : "Uploaded File",
                    "extractedText", text
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", unreadable(e)));
        }
    }

    @PostMapping("/upload")
    public ResponseEntity<?> uploadAndSaveResume(
            @AuthenticationPrincipal User user,
            @RequestParam("file") org.springframework.web.multipart.MultipartFile file,
            @RequestParam(value = "title", required = false) String title,
            @RequestParam(value = "targetRole", required = false) String targetRole,
            @RequestParam(value = "isDefault", required = false, defaultValue = "false") boolean isDefault
    ) {
        try {
            String text = fileParsingService.extractText(file);
            String resumeTitle = (title != null && !title.isBlank()) 
                    ? title 
                    : (file.getOriginalFilename() != null ? file.getOriginalFilename() : "Uploaded Resume");
            
            ResumeRequest request = new ResumeRequest();
            request.setTitle(resumeTitle);
            request.setResumeText(text);
            request.setDefault(isDefault);

            ResumeResponse saved = resumeService.createResume(user, request);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", unreadable(e)));
        }
    }

    // Our own messages are safe to show; a parser's are not, so those only go to the log
    private String unreadable(Exception e) {
        if (e instanceof IllegalArgumentException) return e.getMessage();
        log.warn("Could not read uploaded resume: {}", e.toString());
        return "Couldn't read that file. Try a PDF, a .docx or a .txt file.";
    }

    @PostMapping
    public ResponseEntity<ResumeResponse> createResume(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody ResumeRequest request
    ) {
        return ResponseEntity.ok(resumeService.createResume(user, request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ResumeResponse> updateResume(
            @AuthenticationPrincipal User user,
            @PathVariable Long id,
            @Valid @RequestBody ResumeRequest request
    ) {
        return ResponseEntity.ok(resumeService.updateResume(id, user, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteResume(
            @AuthenticationPrincipal User user,
            @PathVariable Long id
    ) {
        resumeService.deleteResume(id, user);
        return ResponseEntity.ok(Map.of("message", "Resume deleted successfully"));
    }
}
