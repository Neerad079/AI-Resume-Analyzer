package com.hireiq.controller;

import com.hireiq.model.User;
import com.hireiq.service.AccountService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/account")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService accountService;

    // Your account, resumes, saved results and history, all gone
    @DeleteMapping
    public ResponseEntity<Void> deleteAccount(@AuthenticationPrincipal User user) {
        accountService.deleteAccount(user);
        return ResponseEntity.noContent().build();
    }
}
