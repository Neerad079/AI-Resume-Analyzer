package com.hireiq.service;

import com.hireiq.model.User;
import com.hireiq.repository.AnalysisHistoryRepository;
import com.hireiq.repository.ResumeRepository;
import com.hireiq.repository.SavedToolResultRepository;
import com.hireiq.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AccountService {

    private final SavedToolResultRepository savedToolResultRepository;
    private final AnalysisHistoryRepository analysisHistoryRepository;
    private final ResumeRepository resumeRepository;
    private final UserRepository userRepository;

    /** Deletes the account and everything saved under it, children first so no foreign key objects. */
    @Transactional
    public void deleteAccount(User user) {
        savedToolResultRepository.deleteAllOf(user);
        analysisHistoryRepository.deleteAllOf(user);
        resumeRepository.deleteAllOf(user);
        userRepository.deleteById(user.getId());
    }
}
