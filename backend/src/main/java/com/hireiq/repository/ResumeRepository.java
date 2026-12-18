package com.hireiq.repository;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.Modifying;
import com.hireiq.model.Resume;
import com.hireiq.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ResumeRepository extends JpaRepository<Resume, Long> {

    List<Resume> findByUserOrderByCreatedAtDesc(User user);

    Optional<Resume> findByIdAndUser(Long id, User user);

    Optional<Resume> findByUserAndIsDefaultTrue(User user);

    long countByUser(User user);

    @Modifying
    @Query("delete from Resume r where r.user = :user")
    void deleteAllOf(User user);
}
