package com.talent.talent_portal.repository;

import com.talent.talent_portal.entity.Job;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface JobRepository
        extends JpaRepository<Job, Long> {

    List<Job> findByCreatedById(Long userId);
}